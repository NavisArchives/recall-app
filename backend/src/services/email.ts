import nodemailer from "nodemailer";
import { env } from "../config/env.js";

/**
 * Email is a courtesy, never a gate.
 *
 * Nothing here throws: a PIN is always shown on screen whether or not the
 * message goes out, so a mail outage can never leave an admin unable to give
 * someone their code. Every function reports what happened instead, and the
 * caller decides what to tell the user.
 */

export interface EmailResult {
  success: boolean;
  reason?: string;
}

const SEND_TIMEOUT_MS = 10_000;

/**
 * Logs must not become a mailing list.
 *
 * Server logs travel further than the database does — into hosting dashboards,
 * log shippers, support screenshots. An address in a security log is personal
 * data with none of the access control the tables have, so what gets logged is
 * enough to correlate ("did the mail to a***@gmail.com go out?") and no more.
 */
function redact(address: string): string {
  /*
   * Total, on purpose.
   *
   * This is logging, and logging must never be the thing that fails a
   * request. It assumed a string, so a caller that reached it with `undefined`
   * threw inside an awaited send — and an exception thrown there does not
   * become a 500, it becomes an unhandled rejection and a request that never
   * answers at all. A screen-replacement route hung exactly that way. A
   * redactor that cannot describe its input should say so and let the send
   * fail honestly below.
   */
  if (typeof address !== "string" || !address) return "***";
  const at = address.indexOf("@");
  if (at <= 0) return "***";
  return `${address[0]}***@${address.slice(at + 1)}`;
}

const transporter =
  env.emailUser && env.emailPass
    ? nodemailer.createTransport({
        service: "gmail",
        auth: { user: env.emailUser, pass: env.emailPass },
        connectionTimeout: SEND_TIMEOUT_MS,
        greetingTimeout: SEND_TIMEOUT_MS,
        socketTimeout: SEND_TIMEOUT_MS,
      })
    : null;

/**
 * Addresses that can never receive mail, and must never be attempted.
 *
 * RFC 2606 and RFC 6761 reserve these names precisely so documentation and
 * test fixtures can use them without touching anyone real. They have no MX
 * record and never will, so every message sent to one is a guaranteed bounce
 * — and the bounce lands in the sending account's inbox.
 *
 * This is a class, not a list of known fixtures. A guard enumerating
 * "family@example.invalid, scratch-ux@example.invalid, …" would share the
 * blind spot of whoever wrote it and miss the next fixture invented; a rule
 * about unroutable domains cannot.
 */
const UNROUTABLE = /(?:^|\.)(?:invalid|test|example|localhost)$|(?:^|@)example\.(?:com|net|org)$/i;

function isUnroutable(address: string): boolean {
  const at = address.lastIndexOf("@");
  if (at < 0) return true;
  const domain = address.slice(at + 1).toLowerCase();
  return UNROUTABLE.test(domain) || /^example\.(com|net|org)$/.test(domain);
}

async function send(to: string, subject: string, text: string): Promise<EmailResult> {
  /*
   * A fixture address never reaches SMTP, in any environment. This is checked
   * FIRST, deliberately: it is the durable rule, and the environment guard
   * below would otherwise mask it — a test could not prove the address rule
   * exists if "we are in tests" answered first. Seed scripts and a dev server
   * run with NODE_ENV unset and hold the same fixture families, so the
   * environment is the weaker signal.
   *
   * Refused before the transport is touched: no connection, no bounce.
   */
  if (isUnroutable(to)) {
    const reason = "Refused: reserved domain that can never receive mail (RFC 2606).";
    console.warn(`[email] refused -> ${redact(to)}: ${subject}`);
    return { success: false, reason };
  }

  /*
   * Tests never send to anything. `npm test` exercises the invitation and
   * screen-replacement routes dozens of times per run, and with real
   * credentials in `.env` each was a real Gmail message — thousands of them,
   * every one bouncing into the owner's own inbox. The rate limiter already
   * skips in tests for the same reason; this is that idiom one layer out.
   */
  if (process.env.NODE_ENV === "test") {
    return { success: false, reason: "skipped in tests" };
  }

  if (!transporter) {
    const reason = "Email is not configured (EMAIL_USER / EMAIL_PASS).";
    console.warn(`[email] skipped -> ${redact(to)}: ${reason}`);
    return { success: false, reason };
  }

  try {
    await transporter.sendMail({ from: env.emailFrom, to, subject, text });
    console.log(`[email] sent -> ${redact(to)}: ${subject}`);
    return { success: true };
  } catch (err) {
    // Gmail rejects the account password; only an App Password works. Say so
    // plainly, since it is by far the most likely cause.
    const raw = err instanceof Error ? err.message : String(err);
    const reason = /invalid login|username and password not accepted|BadCredentials/i.test(raw)
      ? "Gmail refused the credentials. EMAIL_PASS must be a 16-character App Password, not the account password."
      : raw;

    console.error(`[email] failed -> ${redact(to)}: ${reason}`);
    return { success: false, reason };
  }
}

export function sendWelcomeEmail(
  person: { name: string; email: string | null },
  pin: string
): Promise<EmailResult> {
  if (!person.email) {
    return Promise.resolve({ success: false, reason: "No email address on file." });
  }

  /*
   * The instructions describe doors that exist (M118, after M111).
   *
   * This used to walk the reader through an "installation username and
   * access code" — a credential system M111 retired; no page asks for
   * either any more. A shelf member's PIN opens their face on the family
   * screen; their own devices need an invitation, which is a different
   * email. Teaching a retired credential here stranded exactly the person
   * this message exists to welcome.
   */
  return send(
    person.email,
    "Welcome to Recall",
    `Hi ${person.name},

You have been added to Recall, the memory archive application.

To use Recall on the family screen:
1. Tap your face on the profile chooser
2. Enter your personal PIN: ${pin}

Keep this PIN private. Do not share it with anyone.

To use Recall from your own phone or computer, ask your
administrator to send you an invitation email.

If you have any questions, contact your administrator.

The Recall Team`
  );
}

export function sendPinResetEmail(
  person: { name: string; email: string | null },
  newPin: string
): Promise<EmailResult> {
  if (!person.email) {
    return Promise.resolve({ success: false, reason: "No email address on file." });
  }

  return send(
    person.email,
    "Your Recall PIN has been reset",
    `Hi ${person.name},

Your Recall access PIN has been reset by an administrator.

Your new PIN: ${newPin}

Keep this PIN private. Do not share it with anyone.

If you did not request this change, contact your administrator immediately.

The Recall Team`
  );
}

/**
 * The invitation. The code inside it is the whole credential for *joining* —
 * so the email says little else and never names the archive's contents.
 *
 * It does not promise "no password" (M69): the family has one, and returning
 * later uses it. What is true is that joining costs a code and a PIN rather
 * than a form, and that is what it says.
 */
export function sendInviteEmail(
  invite: { name: string; email: string },
  secrets: { token: string; code: string },
  context: { subjectName: string; inviterName: string }
): Promise<EmailResult> {
  return send(
    invite.email,
    `${context.inviterName} invited you to build ${context.subjectName}'s archive`,
    `Hi ${invite.name},

${context.inviterName} is building a memory archive for ${context.subjectName} on Recall,
and would like your help filling it with photos and stories.

Open this link to join:
${env.frontendOrigin}/join?t=${secrets.token}

It works once, and expires in 14 days.

If the link will not open, you can type this code on ${env.frontendOrigin}/join
instead: ${secrets.code}
The typed code is shorter, so it expires sooner — within 2 days.

Either way you choose a PIN and you are in — no sign-up form to fill in.

The Recall Team`
  );
}

/**
 * The founding invitation (M44) — the platform owner opening the door.
 *
 * Sent before any archive exists, to somebody who has usually been spoken to
 * first, so it names nothing and nobody: no family, no subject, no other
 * member. Just what this is and the one link.
 */
/**
 * The two ends of the request-invite form (checklist 19 §B, launch sweep).
 *
 * Until now the form wrote a row and told nobody: the stranger got a "thank
 * you" page and the owner learned of the request only by opening /owner.
 * The receipt goes to the address the stranger typed — they asked, so they
 * are told it arrived and what happens next. The notice goes to the platform
 * owner's own account address. The stranger's note is untrusted text and
 * travels as plain text, quoted, never as a link.
 */
export function sendInvitationRequestReceipt(email: string): Promise<EmailResult> {
  return send(
    email,
    "Your request to Recall has arrived",
    `Thank you for writing to Recall.

Your request has arrived and a person will read it. Recall is small on
purpose and invitations go out slowly — if one is right for you, it will come
to this address, usually within a few days.

Until then, two pages say what Recall is and what it costs:
https://recall.family/postcards
https://recall.family/pricing

If you did not send this, nothing has been created and you can ignore it.

The Recall Team`
  );
}

export function sendInvitationRequestNotice(
  ownerEmail: string,
  request: { email: string; name: string | null; note: string | null }
): Promise<EmailResult> {
  const who = request.name ? `${request.name} <${request.email}>` : request.email;
  const note = request.note ? request.note.split("\n").map((l) => `> ${l}`).join("\n") : "> (no note)";
  return send(
    ownerEmail,
    `Invitation request: ${who}`,
    `Somebody asked for an invitation to Recall.

From: ${who}

${note}

Approve or decline it on the owner dashboard:
https://recall.family/owner

(This is the only place the request is recorded.)`
  );
}

export function sendFoundingInviteEmail(email: string, link: string): Promise<EmailResult> {
  return send(
    email,
    "Your invitation to Recall",
    `Recall is a memory archive for a family caring for someone with dementia.
Photographs, voices and films, on a screen in their home, opened by touching
an everyday object.

You have been invited to start one:
${link}

The link works once and expires in 30 days. It takes a few minutes, and you
choose who else can help once you are in.

If you were not expecting this, you can ignore it — nothing has been created.

The Recall Team`
  );
}

/**
 * Sent when somebody tries to sign up with an address that already belongs to
 * a family.
 *
 * The signup form itself must not say so — that would let anyone test
 * addresses and learn which families use Recall (M19). This mail tells the
 * one person entitled to know: whoever reads that inbox.
 */
export function sendAccountExistsEmail(email: string, name: string): Promise<EmailResult> {
  return send(
    email,
    "Someone tried to create a Recall archive with your address",
    `Hi ${name},

Somebody just tried to start a new Recall archive using this email address,
which already belongs to a family on Recall.

If that was you: you do not need a new archive — open ${env.frontendOrigin}
and sign in to the one you already have.

If it was not you: nothing has happened and no archive was created. You can
ignore this message.

The Recall Team`
  );
}

/**
 * The founder's proof of address. Sent before an archive exists, so it
 * names nobody and nothing — just the code and how long it lives.
 */
export function sendVerificationEmail(
  email: string,
  name: string,
  code: string
): Promise<EmailResult> {
  return send(
    email,
    "Your Recall verification code",
    `Hi ${name},

Your verification code: ${code}

Enter it on the sign-up page to confirm this address is yours.
The code expires in 15 minutes.

If you did not try to create a Recall archive, ignore this email.

The Recall Team`
  );
}

/**
 * The way back in when everything else is forgotten.
 *
 * The family email is the root of recovery: it owns the subscription, resets
 * the password and any member's PIN, and re-runs the trusted-device ceremony.
 * The link is single-use and short-lived, so a mailbox read later is worth
 * nothing.
 */
export function sendFamilyRecoveryEmail(
  email: string,
  name: string,
  token: string
): Promise<EmailResult> {
  return send(
    email,
    "Set a new Recall password",
    `Hi ${name},

Somebody asked to set a new password for your family's Recall archive.

Open this link within 30 minutes:
${env.frontendOrigin}/recover?t=${token}

Setting a new password signs everyone out, everywhere, including any device
you no longer have. Your memories are untouched.

If this was not you, ignore this email — nothing has changed, and the link
stops working on its own.

The Recall Team`
  );
}

/**
 * The trusted-device replacement ceremony's one email (M117).
 *
 * The family email gates this because minting a second trusted screen is
 * the one action the family password must not perform (M116) — whoever
 * reads this inbox speaks for the household. Opened on the NEW screen; the
 * old one is retired the moment the new one takes over.
 */
/**
 * The 14-day-out courtesy nudge (056, owner's numbers). Never the
 * mechanism — the workspace banner is — so this reads as a heads-up, not a
 * warning: nothing stops working on the date it names.
 */
export function sendScreenRenewalEmail(
  email: string,
  name: string,
  dueAt: string
): Promise<EmailResult> {
  const due = new Date(dueAt).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
  return send(
    email,
    "Renew your family's screen",
    `Hi ${name},

Her screen is due to renew by ${due}. It is a small housekeeping step, not a
warning — the screen keeps playing exactly as it does today whether or not
you act by that date.

Renew it in a moment from the workspace:
${env.frontendOrigin}/admin/devices

The Recall Team`
  );
}

export function sendScreenReplacementEmail(
  email: string,
  name: string,
  token: string
): Promise<EmailResult> {
  return send(
    email,
    "Move Recall to a new screen",
    `Hi ${name},

Somebody asked to move your family's Recall screen to a new device.

Open this link ON THE NEW SCREEN within 30 minutes:
${env.frontendOrigin}/login/replace-screen?t=${token}

The moment the new screen takes over, the old one is signed out and stops
working — your memories are untouched and nothing else changes.

If this was not you, ignore this email — your screen stays exactly as it
is, and the link stops working on its own.

The Recall Team`
  );
}

export function sendTestEmail(to: string): Promise<EmailResult> {
  return send(
    to,
    "Recall email test",
    `This is a test email from your Recall application.
Your email system is working correctly.

Sent from: ${env.emailUser}
Time: ${new Date().toISOString()}`
  );
}
