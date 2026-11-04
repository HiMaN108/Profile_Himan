import nodemailer from "nodemailer";
import { escapeHtml, isEmail } from "@/lib/escapeHtml";
import { comicEmail, comicPage, resumeAttachment, RESUME_PATH, SITE, theme } from "@/lib/emailTemplate";

const html = (body: string, status = 200) =>
  new Response(body, { status, headers: { "Content-Type": "text/html; charset=utf-8" } });

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const email = searchParams.get("email");
  const status = searchParams.get("status");
  const difficulty = searchParams.get("difficulty");

  if (!email || !status) {
    return new Response("Missing parameters", { status: 400 });
  }
  if (!isEmail(email) || (status !== "accepted" && status !== "declined")) {
    return new Response("Invalid parameters", { status: 400 });
  }
  const safeEmail = escapeHtml(email);
  const safeDifficulty = escapeHtml((difficulty ?? "").slice(0, 20).toUpperCase());
  const isAccepted = status === "accepted";
  const baseUrl = new URL(req.url).origin;

  try {
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });

    const emailHtml = isAccepted
      ? comicEmail({
          kicker: "Your challenge",
          title: "Challenge accepted!",
          sticker: "GAME ON!",
          introHtml: `Thanks for the challenge! I’ve read your ${
            safeDifficulty ? `<strong>${safeDifficulty}</strong>-level ` : ""
          }brief and I’m taking it on. I’ll get back to you soon with a plan or a first prototype.`,
          bubble: {
            label: "What happens next",
            html: "I’ll reply to this email with questions or a first version. If you have more details, just hit reply and send them over.",
            tint: theme.tintGreen,
          },
          buttons: [
            { label: "See my work →", href: `${SITE}/#projects` },
            { label: "Download my resume", href: `${SITE}${RESUME_PATH}`, tone: "plain" },
          ],
          footerHtml: "My resume is attached to this email as a PDF.",
        })
      : comicEmail({
          kicker: "Your challenge",
          title: "Thanks for the challenge",
          sticker: "SOON!",
          stickerColor: theme.tintBlue,
          introHtml:
            "I really appreciate you sending it over. I can’t take this one on right now because my schedule is full, but I’d love to hear from you again.",
          buttons: [
            { label: "Send another idea →", href: `${SITE}/#contact` },
            { label: "Download my resume", href: `${SITE}${RESUME_PATH}`, tone: "plain" },
          ],
          footerHtml: "My resume is attached to this email as a PDF.",
        });

    await transporter.sendMail({
      from: `"Himanshu Maurya" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: isAccepted ? "Challenge accepted! — Himanshu Maurya" : "About your challenge — Himanshu Maurya",
      text: isAccepted
        ? `Thanks for the challenge! I've read your ${difficulty ?? ""} brief and I'm taking it on. I'll get back to you soon with a plan or a first prototype.\n\n— Himanshu Maurya`
        : `Thanks for the challenge! I can't take this one on right now because my schedule is full, but I'd love to hear from you again.\n\n— Himanshu Maurya`,
      html: emailHtml,
      attachments: [resumeAttachment(baseUrl)],
    });

    return html(
      comicPage({
        title: "Reply sent!",
        sticker: isAccepted ? "YES!" : "DONE",
        html: `You <strong>${isAccepted ? "accepted" : "declined"}</strong> the challenge from<br /><span style="display:inline-block;margin-top:8px;background:${theme.yellow};border:2px solid ${theme.ink};border-radius:999px;padding:3px 12px;font-weight:700;">${safeEmail}</span><br /><br />They’ve been emailed your answer.`,
      }),
    );
  } catch (error) {
    console.error("Response Error:", error);
    return html(
      comicPage({
        title: "Uh-oh!",
        sticker: "OOPS",
        html: "The reply email didn’t go through. Check the Gmail app password, then try the button again.",
      }),
      500,
    );
  }
}
