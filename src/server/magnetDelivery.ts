/**
 * The "here is your download" email for a free resource (lead magnet or email course).
 *
 * Why: the opt-in on /free/<slug> tells the visitor "we will also email you a link". Before this, nothing
 * sent it: the nurture step mg_1_delivery needs OUTBOUND_SEND_MODE=live (which turns on every client
 * sequence), a cron run and an attorney-approved template, and its copy had no working link.
 *
 * This sends one email, right away, to the address that asked, with the link to /free/<slug>/view. It is
 * off until MAGNET_DELIVERY_EMAIL=on, so the copy below can be approved before any visitor gets it.
 * Editing the copy? Keep it plain, keep the disclaimer and address, and never name the attorney
 * (firm.publishAttorneyName is false).
 */
import { SITE_DISCLAIMER, SITE_DISCLAIMER_ES, firm } from "@/config/firm";
import type { Magnet } from "@/lib/magnets";
import { leadAlertTransport } from "@/server/leadAlert";
import type { EmailTransport } from "@/server/notify/transports";

type Env = Record<string, string | undefined>;

/** True only when MAGNET_DELIVERY_EMAIL=on. */
export function magnetDeliveryEnabled(env: Env = process.env): boolean {
  return env.MAGNET_DELIVERY_EMAIL === "on";
}

const FORMAT_EN: Record<string, string> = {
  checklist: "checklist",
  worksheet: "worksheet",
  planner: "planner",
  guide: "guide",
  template: "template",
  kit: "kit",
  workbook: "workbook",
  "email-course": "course",
};
const FORMAT_ES: Record<string, string> = {
  checklist: "lista",
  worksheet: "hoja de trabajo",
  planner: "planificador",
  guide: "guía",
  template: "plantilla",
  kit: "kit",
  workbook: "cuaderno",
  "email-course": "curso",
};

type MagnetFields = Pick<Magnet, "slug" | "title" | "format" | "sequence" | "lang">;

function escapeHtml(s: string): string {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c] as string);
}

/** Plain text with bare URLs, turned into simple HTML with clickable links. */
function toHtml(text: string): string {
  return text
    .split("\n\n")
    .map((para) => {
      const lines = escapeHtml(para).replace(/(https?:\/\/[^\s<]+)/g, '<a href="$1">$1</a>').split("\n").join("<br>");
      return `<p style="margin:0 0 14px;font:15px/1.5 Georgia,serif;color:#1d2b2a">${lines}</p>`;
    })
    .join("\n");
}

/**
 * Subject, text and HTML of the delivery email. Exported for tests and for the copy preview in the PR.
 * `firstName` is what the visitor typed (may be empty). `unsubscribeUrl` is added when the lead was stored.
 */
export function magnetDeliveryMessage(
  magnet: MagnetFields,
  opts: { firstName?: string; baseUrl: string; unsubscribeUrl?: string },
): { subject: string; text: string; html: string } {
  const base = opts.baseUrl.replace(/\/$/, "");
  const link = `${base}/free/${magnet.slug}/view`;
  const book = `${base}/book?from=guide-email`;
  const name = (opts.firstName ?? "").trim().split(/\s+/)[0]?.slice(0, 40);
  const grief = magnet.sequence === "G";

  if (magnet.lang === "es") {
    const kind = FORMAT_ES[magnet.format] ?? "recurso";
    const subject = `Su ${kind}: ${magnet.title}`;
    const text = [
      `Hola${name ? ` ${name}` : ""}:`,
      `Aquí está el recurso que pidió en nuestro sitio web, "${magnet.title}":\n${link}`,
      "El enlace abre el documento completo en su navegador. Desde ahí puede imprimirlo o guardarlo como PDF. El enlace sigue funcionando, así que puede guardarlo.",
      ...(grief ? [] : ["Una sugerencia: dedique 20 minutos a llenar lo que pueda. Lo que todavía no puede contestar suele ser lo más útil para hablar con un abogado de planificación patrimonial."]),
      `Si quiere hablarlo, puede pedir una llamada aquí:\n${book}\no llamar al ${firm.phone}, de lunes a domingo, de 8 am a 7 pm.`,
      `El equipo de ${firm.brandName}`,
      [
        "--",
        `${firm.brandName}, ${firm.firmLegalName}, ${firm.officeAddress}`,
        `Recibe este email porque pidió este recurso en ${base.replace(/^https?:\/\//, "")}.${opts.unsubscribeUrl ? ` Para no recibir más emails: ${opts.unsubscribeUrl}` : ""}`,
        SITE_DISCLAIMER_ES,
        "Por favor no responda con números de cuenta ni otros datos privados.",
      ].join("\n"),
    ].join("\n\n");
    return { subject, text, html: toHtml(text) };
  }

  const kind = FORMAT_EN[magnet.format] ?? "resource";
  const subject = `Your ${kind}: ${magnet.title}`;
  const text = [
    `Hi ${name || "there"},`,
    `Here is the ${kind} you asked for on our website, "${magnet.title}":\n${link}`,
    `The link opens the full ${kind} in your browser. You can print it or save it as a PDF from there, and the link keeps working, so you can come back to it.`,
    ...(grief ? [] : ["One way to use it: set aside 20 minutes and fill in what you can. The parts you can't answer yet are usually the best questions to bring to an estate planning attorney."]),
    `If you'd like to talk it through, you can ask for a call here:\n${book}\nor call ${firm.phone}, Monday to Sunday, 8 am to 7 pm.`,
    `The ${firm.brandName} team`,
    [
      "--",
      `${firm.brandName}, ${firm.firmLegalName}, ${firm.officeAddress}`,
      `You're getting this email because you asked for this resource at ${base.replace(/^https?:\/\//, "")}.${opts.unsubscribeUrl ? ` To stop emails from us: ${opts.unsubscribeUrl}` : ""}`,
      SITE_DISCLAIMER,
      "Please don't reply with account numbers or other private details.",
    ].join("\n"),
  ].join("\n\n");
  return { subject, text, html: toHtml(text) };
}

/** Sends the delivery email when MAGNET_DELIVERY_EMAIL=on. Never throws: a failed email must not fail the opt-in. */
export async function sendMagnetDelivery(
  magnet: MagnetFields,
  to: string,
  opts: { firstName?: string; unsubscribeUrl?: string },
  env: Env = process.env,
  transport: EmailTransport | null = leadAlertTransport(env),
): Promise<{ sent: boolean; skipped?: string }> {
  if (!magnetDeliveryEnabled(env)) return { sent: false, skipped: "MAGNET_DELIVERY_EMAIL is not on" };
  if (!transport) return { sent: false, skipped: "no email provider configured" };
  const baseUrl = env.APP_URL ?? env.NEXT_PUBLIC_SITE_URL ?? "https://familyfutureplanning.com";
  const { subject, text, html } = magnetDeliveryMessage(magnet, { ...opts, baseUrl });
  try {
    await transport.send({ to, subject, text, html, stream: "transactional", tag: "magnet-delivery" });
    return { sent: true };
  } catch (err) {
    console.error("magnet delivery email failed", { slug: magnet.slug, error: err instanceof Error ? err.message : String(err) });
    return { sent: false, skipped: "send failed" };
  }
}
