import { LAUNCH_STATE, US_STATES, servedStates } from "@/config/firm";
import type { buildConsentRecord } from "@/lib/consent";
import type { LeadRecord } from "@/lib/crm";
import { captureTags, scoreLead } from "@/lib/scoring";
import type { SubscribeInput } from "@/lib/subscribe";

/** Kinds where the visitor is asking a person to contact them. These are leads, not list sign-ups. */
export const CONTACT_KINDS: ReadonlySet<SubscribeInput["kind"]> = new Set(["callback", "question"]);

type Consent = ReturnType<typeof buildConsentRecord>;

/** Kinds where the visitor asked for a resource (guide, course, tool report). They are tagged resource:<slug> so the guide follow-up starts. */
const RESOURCE_KINDS: ReadonlySet<SubscribeInput["kind"]> = new Set(["magnet", "course", "report"]);

/** "magnet:able-account-planner" -> "able-account-planner". Other interests are kept as sent. */
function resourceSlug(interest: string): string {
  return interest.replace(/^magnet:/, "");
}

/**
 * A call-back or question from the light capture form, shaped as a lead so it lands in the intake
 * queue and alerts the firm exactly like a full intake. Without this, /book "Request a call back"
 * only reached the CRM webhook (or the log when none is set), so the firm never heard about it.
 *
 * Every other kind (lead magnets, the email course, tool reports, reminders) is shaped as a lead too,
 * with capture tool "guide". Before this, those sign-ups also went only to the CRM webhook, and with no
 * webhook set the address was dropped: on the live site every guide download was lost.
 */
export function contactLeadRecord(input: SubscribeInput, id: string, now: Date, consent: Consent, pageUrl: string): LeadRecord {
  const served = servedStates();
  const isState = (s: string | undefined): s is string => !!s && (US_STATES as readonly string[]).includes(s.toUpperCase());
  // The call-back form does not ask for a state; the visitor is booking with the launch-state network.
  const fallback = served.find(isState) ?? LAUNCH_STATE.abbr;
  const state = (isState(input.state) ? input.state.toUpperCase() : fallback) as LeadRecord["contact"]["state"];
  const result = input.details
    ? Object.fromEntries(
        Object.entries(input.details)
          .slice(0, 30)
          .map(([k, v]) => [k.slice(0, 60), typeof v === "string" ? v.slice(0, 500) : v]),
      )
    : undefined;
  const contact = CONTACT_KINDS.has(input.kind);
  const capture = {
    tool: contact ? ("callback" as const) : ("guide" as const),
    resource: contact ? input.interest : resourceSlug(input.interest),
    ...(result ? { result } : {}),
  };
  const smsConsent = input.smsConsent && Boolean(input.phone);
  const baseScore = scoreLead({ state, servedStates: served, answers: {}, goals: input.message, smsConsent, capture, priorTools: [] });
  // The "tell me when you serve my state" sign-up comes from outside the served states; its state is unknown, so do not call it hot.
  const outOfArea = input.interest === "out-of-state";
  return {
    id,
    receivedAt: now.toISOString(),
    contact: {
      firstName: input.firstName || "Website visitor",
      lastName: "",
      email: input.email,
      phone: input.phone ?? "",
      state,
      language: "English",
    },
    contactMethod: input.phone ? (smsConsent ? "text" : "phone") : "email",
    goals: input.message,
    answers: {},
    score: outOfArea
      ? { ...baseScore, tier: "not_a_fit" }
      : baseScore,
    // Contact requests keep their single tag. Resource sign-ups also get tool:/resource: tags so the guide follow-up starts.
    segments: contact
      ? [`capture:${input.kind}`]
      : [`capture:${input.kind}`, ...(RESOURCE_KINDS.has(input.kind) ? captureTags(capture) : [`tool:${capture.tool}`])],
    source: { landingPage: pageUrl || undefined },
    capture,
    priorTools: [],
    consent,
  };
}

