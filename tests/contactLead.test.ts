import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { buildConsentRecord } from "@/lib/consent";
import { subscribeSchema } from "@/lib/subscribe";
import { CONTACT_KINDS, contactLeadRecord } from "@/server/contactLead";
import { leadAlertMessage } from "@/server/leadAlert";

const now = new Date("2026-11-26T20:37:00.000Z");
const consent = buildConsentRecord({ smsConsent: false, acknowledgedNoRelationship: false, pageUrl: "", ip: null, userAgent: null, now });

describe("call-back requests become leads", () => {
  beforeEach(() => vi.stubEnv("SERVED_STATES", "IL"));
  afterEach(() => vi.unstubAllEnvs());

  it("treats call-backs and questions as contact requests, not list sign-ups", () => {
    expect(CONTACT_KINDS.has("callback")).toBe(true);
    expect(CONTACT_KINDS.has("question")).toBe(true);
    expect(CONTACT_KINDS.has("magnet")).toBe(false);
    expect(CONTACT_KINDS.has("newsletter")).toBe(false);
  });

  it("builds a phone lead from the /book call-back form", () => {
    const input = subscribeSchema.parse({ kind: "callback", interest: "book", email: "jane@example.com", firstName: "Jane", phone: "(312) 555-0100", details: { bestTime: "Morning" } });
    const lead = contactLeadRecord(input, "id-1", now, consent, "https://familyfutureplanning.com/book");
    expect(lead.contactMethod).toBe("phone");
    expect(lead.contact.phone).toBe("3125550100");
    expect(lead.contact.state).toBe("IL");
    expect(lead.capture).toMatchObject({ tool: "callback", resource: "book", result: { bestTime: "Morning" } });
    expect(lead.score.tier).not.toBe("not_a_fit");
  });

  it("alert for a call-back carries no personal details", () => {
    const input = subscribeSchema.parse({ kind: "callback", interest: "book", email: "jane@example.com", firstName: "Jane", phone: "3125550100" });
    const lead = contactLeadRecord(input, "id-2", now, consent, "https://familyfutureplanning.com/book");
    const { subject, text } = leadAlertMessage(lead, "https://familyfutureplanning.com");
    expect(subject).toContain("wants a call");
    for (const s of [subject, text]) {
      expect(s).not.toContain("Jane");
      expect(s).not.toContain("jane@example.com");
      expect(s).not.toContain("3125550100");
    }
  });

  it("falls back to email when no phone is given", () => {
    const input = subscribeSchema.parse({ kind: "question", interest: "contact", email: "q@example.com", message: "Do I need a trust?" });
    const lead = contactLeadRecord(input, "id-3", now, consent, "");
    expect(lead.contactMethod).toBe("email");
    expect(lead.contact.firstName).toBe("Website visitor");
  });

  it("never stores the XX placeholder as a state", () => {
    vi.stubEnv("SERVED_STATES", "XX");
    const input = subscribeSchema.parse({ kind: "callback", interest: "book", email: "a@example.com", phone: "3125550100" });
    expect(contactLeadRecord(input, "id-4", now, consent, "").contact.state).toBe("IL");
  });
});

describe("guide, course and report sign-ups become leads", () => {
  beforeEach(() => vi.stubEnv("SERVED_STATES", "IL"));
  afterEach(() => vi.unstubAllEnvs());

  it("stores a lead magnet sign-up as a guide lead tagged with its resource", () => {
    const input = subscribeSchema.parse({ kind: "magnet", interest: "magnet:able-account-planner", email: "m@example.com", details: { format: "planner" } });
    const lead = contactLeadRecord(input, "id-5", now, consent, "https://familyfutureplanning.com/free/able-account-planner");
    expect(lead.capture).toMatchObject({ tool: "guide", resource: "able-account-planner" });
    expect(lead.segments).toEqual(expect.arrayContaining(["capture:magnet", "tool:guide", "resource:able-account-planner"]));
    expect(lead.contactMethod).toBe("email");
    expect(lead.contact.state).toBe("IL");
  });

  it("tags tool reports with their resource and keeps the phone", () => {
    const input = subscribeSchema.parse({ kind: "report", interest: "tool:executor-workload", email: "r@example.com", phone: "3125550100" });
    const lead = contactLeadRecord(input, "id-6", now, consent, "");
    expect(lead.segments).toContain("resource:tool:executor-workload");
    expect(lead.contactMethod).toBe("phone");
  });

  it("does not tag a newsletter sign-up as a guide download", () => {
    const input = subscribeSchema.parse({ kind: "newsletter", interest: "tool:plan-review-reminder", email: "n@example.com" });
    const lead = contactLeadRecord(input, "id-7", now, consent, "");
    expect(lead.segments.some((s) => s.startsWith("resource:"))).toBe(false);
    expect(lead.capture.tool).toBe("guide");
  });

  it("marks the out-of-state notify list as out of area", () => {
    const input = subscribeSchema.parse({ kind: "newsletter", interest: "out-of-state", email: "o@example.com" });
    expect(contactLeadRecord(input, "id-8", now, consent, "").score.tier).toBe("not_a_fit");
  });

  it("alert for a guide lead says an email and carries no personal details", () => {
    const input = subscribeSchema.parse({ kind: "magnet", interest: "magnet:able-account-planner", email: "jane@example.com", firstName: "Jane" });
    const { subject, text } = leadAlertMessage(contactLeadRecord(input, "id-9", now, consent, ""), "https://familyfutureplanning.com");
    expect(subject).toContain("wants an email");
    for (const s of [subject, text]) {
      expect(s).not.toContain("Jane");
      expect(s).not.toContain("jane@example.com");
    }
  });
});
