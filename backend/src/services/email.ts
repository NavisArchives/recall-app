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

async function send(to: string, subject: string, text: string): Promise<EmailResult> {
  if (!transporter) {
    const reason = "Email is not configured (EMAIL_USER / EMAIL_PASS).";
    console.warn(`[email] skipped -> ${to}: ${reason}`);
    return { success: false, reason };
  }

  try {
    await transporter.sendMail({ from: env.emailFrom, to, subject, text });
    console.log(`[email] sent -> ${to}: ${subject}`);
    return { success: true };
  } catch (err) {
    // Gmail rejects the account password; only an App Password works. Say so
    // plainly, since it is by far the most likely cause.
    const raw = err instanceof Error ? err.message : String(err);
    const reason = /invalid login|username and password not accepted|BadCredentials/i.test(raw)
      ? "Gmail refused the credentials. EMAIL_PASS must be a 16-character App Password, not the account password."
      : raw;

    console.error(`[email] failed -> ${to}: ${reason}`);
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

  return send(
    person.email,
    "Welcome to Recall",
    `Hi ${person.name},

You have been added to Recall, the memory archive application.

To sign in:
1. Open the Recall application
2. Enter the installation username and access code
   (ask your administrator for these)
3. Select your profile: ${person.name}
4. Enter your personal PIN: ${pin}

Keep this PIN private. Do not share it with anyone.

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
