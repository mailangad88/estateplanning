import { LAUNCH_STATE, US_STATES, servedStates } from "@/config/firm";
import { buildConsentRecord } from "@/lib/consent";
import type { LeadRecord } from "@/lib/crm";
import { scoreLead } from "@/lib/scoring";
import type { CalcomBooking } from "@/server/calcom";

/**
 * A consult booked straight on the Cal.com calendar by someone the site has never seen (no form, no chat).
 * Without this the booking reached only the calendar owner's inbox and never the intake queue or the leads desk.
 * It is shaped as a call-back lead (resource "calcom-booking") so it alerts the firm like any other contact request.
 */
export function bookingLeadRecord(booking: CalcomBooking, id: string, now: Date): LeadRecord | null {
  const email = booking.emails[0];
  if (!email) return null;
  const served = servedStates();
  const state = (served.find((s) => (US_STATES as readonly string[]).includes(s)) ?? LAUNCH_STATE.abbr) as LeadRecord["contact"]["state"];
  const [firstName, ...rest] = (booking.name ?? "").split(/\s+/).filter(Boolean);
  const capture = {
    tool: "callback" as const,
    resource: "calcom-booking",
    ...(booking.startTime ? { result: { consultAt: booking.startTime } } : {}),
  };
  const consent = buildConsentRecord({
    smsConsent: false,
    acknowledgedNoRelationship: false,
    pageUrl: "",
    ip: null,
    userAgent: "cal.com webhook",
    now,
  });
  return {
    id,
    receivedAt: now.toISOString(),
    contact: {
      firstName: firstName || "Calendar booking",
      lastName: rest.join(" "),
      email,
      phone: booking.phone ?? "",
      state,
      language: "English",
    },
    contactMethod: booking.phone ? "phone" : "email",
    goals: booking.notes,
    answers: {},
    score: scoreLead({ state, servedStates: served, answers: {}, goals: booking.notes, smsConsent: false, capture, priorTools: [] }),
    segments: ["capture:booking"],
    source: { landingPage: "/book" },
    capture,
    priorTools: [],
    consent,
  };
}
