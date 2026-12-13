import { createHmac } from "node:crypto";
import { describe, expect, it } from "vitest";
import { parseCalcomPayload, pickLead, verifyCalcomSignature } from "@/server/calcom";

const sign = (raw: string, secret: string) => createHmac("sha256", secret).update(raw).digest("hex");
const body = (triggerEvent: string, payload: object) => JSON.stringify({ triggerEvent, payload });

describe("calcom signature", () => {
  const raw = body("BOOKING_CREATED", {});
  it("accepts a valid signature", () => expect(verifyCalcomSignature(raw, sign(raw, "s3"), "s3")).toBe(true));
  it("rejects a bad signature", () => {
    expect(verifyCalcomSignature(raw, sign(raw, "other"), "s3")).toBe(false);
    expect(verifyCalcomSignature(raw, "zz", "s3")).toBe(false);
    expect(verifyCalcomSignature(raw, null, "s3")).toBe(false);
  });
  it("rejects when the secret is unset", () => {
    expect(verifyCalcomSignature(raw, sign(raw, ""), undefined)).toBe(false);
    expect(verifyCalcomSignature(raw, sign(raw, ""), "")).toBe(false);
  });
});

describe("calcom payload", () => {
  it("parses a created booking and matches by email", () => {
    const b = parseCalcomPayload(body("BOOKING_CREATED", { attendees: [{ email: "Pat@Example.com" }] }));
    expect(b).toEqual({ event: "BOOKING_CREATED", leadRef: undefined, emails: ["pat@example.com"] });
    const leads = [
      { id: "old", personId: "p1", createdAt: "2026-01-01" },
      { id: "new", personId: "p1", createdAt: "2026-02-01" },
      { id: "gone", personId: "p1", createdAt: "2026-03-01", exit: { reason: "x" } },
    ];
    expect(pickLead(leads)?.id).toBe("new");
  });
  it("reads metadata.leadRef", () => {
    expect(parseCalcomPayload(body("BOOKING_RESCHEDULED", { metadata: { leadRef: "L1" } }))?.leadRef).toBe("L1");
  });
  it("finds no lead for an unknown attendee", () => {
    expect(pickLead([])).toBeUndefined();
  });
  it("parses cancelled and ignores other events or bad json", () => {
    expect(parseCalcomPayload(body("BOOKING_CANCELLED", {}))?.event).toBe("BOOKING_CANCELLED");
    expect(parseCalcomPayload(body("PING", {}))).toBeNull();
    expect(parseCalcomPayload("nope")).toBeNull();
  });
});

describe("calcom booking with no lead", () => {
  it("reads name, phone, start time and notes", () => {
    const b = parseCalcomPayload(
      body("BOOKING_CREATED", {
        startTime: "2026-12-20T15:00:00Z",
        attendees: [{ email: "Sam@Example.com", name: "Sam Lee Park" }],
        responses: { attendeePhoneNumber: { value: "+16305550100" }, notes: { value: "Need a trust" } },
      }),
    );
    expect(b).toMatchObject({ name: "Sam Lee Park", phone: "+16305550100", startTime: "2026-12-20T15:00:00Z", notes: "Need a trust" });
  });
  it("builds a call-back lead from the booking", async () => {
    const { bookingLeadRecord } = await import("@/server/bookingLead");
    const b = parseCalcomPayload(body("BOOKING_CREATED", { attendees: [{ email: "sam@example.com", name: "Sam Lee Park", phoneNumber: "6305550100" }] }))!;
    const lead = bookingLeadRecord(b, "id1", new Date("2026-12-13T00:00:00Z"))!;
    expect(lead.contact).toMatchObject({ firstName: "Sam", lastName: "Lee Park", email: "sam@example.com", phone: "6305550100", state: "IL" });
    expect(lead.capture).toMatchObject({ tool: "callback", resource: "calcom-booking" });
    expect(lead.contactMethod).toBe("phone");
  });
  it("needs an email", async () => {
    const { bookingLeadRecord } = await import("@/server/bookingLead");
    expect(bookingLeadRecord({ event: "BOOKING_CREATED", emails: [] }, "x", new Date())).toBeNull();
  });
});
