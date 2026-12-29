import { describe, expect, it, vi } from "vitest";
import { magnetDeliveryMessage, sendMagnetDelivery } from "@/server/magnetDelivery";
import { firm } from "@/config/firm";
import type { EmailMessage, EmailTransport } from "@/server/notify/transports";

const planner = { slug: "able-account-planner", title: "ABLE Account Planning Worksheet", format: "planner" as const, sequence: "B" as const, lang: "en" };
const base = "https://familyfutureplanning.com";

function fakeTransport() {
  const sent: EmailMessage[] = [];
  const t: EmailTransport = { send: vi.fn(async (m: EmailMessage) => { sent.push(m); return { id: "x" } as never; }) } as unknown as EmailTransport;
  return { t, sent };
}

describe("free resource delivery email", () => {
  it("links to the resource, the call page, and carries address and disclaimer", () => {
    const { subject, text, html } = magnetDeliveryMessage(planner, { firstName: "Jane Q", baseUrl: base, unsubscribeUrl: `${base}/unsubscribe?t=abc` });
    expect(subject).toBe("Your planner: ABLE Account Planning Worksheet");
    expect(text).toContain("Hi Jane,");
    expect(text).toContain(`${base}/free/able-account-planner/view`);
    expect(text).toContain(`${base}/book?from=guide-email`);
    expect(text).toContain(firm.officeAddress);
    expect(text).toContain("does not create an attorney-client relationship");
    expect(text).toContain(`${base}/unsubscribe?t=abc`);
    expect(html).toContain(`<a href="${base}/free/able-account-planner/view">`);
  });

  it("never names the attorney", () => {
    const { subject, text } = magnetDeliveryMessage(planner, { baseUrl: base });
    expect(`${subject}\n${text}`).not.toContain(firm.attorneyName);
    expect(text).toContain("Hi there,");
  });

  it("drops the homework tip for grief resources", () => {
    const { text } = magnetDeliveryMessage({ ...planner, sequence: "G" }, { baseUrl: base });
    expect(text).not.toContain("set aside 20 minutes");
  });

  it("writes Spanish resources in Spanish", () => {
    const { subject, text } = magnetDeliveryMessage({ ...planner, lang: "es", format: "guide" as const }, { firstName: "Ana", baseUrl: base });
    expect(subject.startsWith("Su guía")).toBe(true);
    expect(text).toContain("Hola Ana:");
  });

  it("escapes HTML in titles", () => {
    const { html } = magnetDeliveryMessage({ ...planner, title: "<b>x</b>" }, { baseUrl: base });
    expect(html).not.toContain("<b>x</b>");
  });

  it("sends nothing unless MAGNET_DELIVERY_EMAIL=on", async () => {
    const { t, sent } = fakeTransport();
    expect((await sendMagnetDelivery(planner, "a@example.com", {}, {}, t)).sent).toBe(false);
    expect(sent).toHaveLength(0);
    expect((await sendMagnetDelivery(planner, "a@example.com", {}, { MAGNET_DELIVERY_EMAIL: "on" }, t)).sent).toBe(true);
    expect(sent[0]).toMatchObject({ to: "a@example.com", stream: "transactional", tag: "magnet-delivery" });
  });

  it("never throws when the send fails", async () => {
    const t = { send: async () => { throw new Error("boom"); } } as unknown as EmailTransport;
    vi.spyOn(console, "error").mockImplementation(() => {});
    expect(await sendMagnetDelivery(planner, "a@example.com", {}, { MAGNET_DELIVERY_EMAIL: "on" }, t)).toEqual({ sent: false, skipped: "send failed" });
  });
});
