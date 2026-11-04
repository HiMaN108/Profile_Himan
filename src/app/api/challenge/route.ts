import { NextResponse } from "next/server";
import nodemailer from "nodemailer";
import { escapeHtml, isEmail } from "@/lib/escapeHtml";
import { comicEmail, theme } from "@/lib/emailTemplate";

export async function POST(req: Request) {
  try {
    const { idea, email, difficulty: rawDifficulty } = await req.json();
    if (!idea || !isEmail(email)) {
      return NextResponse.json({ error: "Missing idea or invalid email" }, { status: 400 });
    }
    const difficulty = String(rawDifficulty ?? "normal").slice(0, 20);
    const safe = { idea: escapeHtml(idea), email: escapeHtml(email), difficulty: escapeHtml(difficulty.toUpperCase()) };

    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });

    const protocol = req.headers.get("x-forwarded-proto") || "http";
    const host = req.headers.get("host");
    const baseUrl = `${protocol}://${host}`;
    const q = (status: string) =>
      `${baseUrl}/api/challenge/respond?${new URLSearchParams({ status, email, ...(status === "accepted" ? { difficulty } : {}) })}`;
    const acceptUrl = q("accepted");
    const declineUrl = q("declined");

    const html = comicEmail({
      kicker: "Challenge me",
      title: "Someone challenged you!",
      sticker: "FIGHT!",
      stickerColor: theme.tintPink,
      introHtml: "A visitor sent a build challenge from your portfolio. Accept or decline below and they’ll get an email straight away.",
      rows: [
        ["From", `<a href="mailto:${safe.email}" style="color:${theme.blue};text-decoration:none;">${safe.email}</a>`],
        ["Level", `<span style="background:${theme.yellow};padding:1px 8px;border:2px solid ${theme.ink};border-radius:999px;">${safe.difficulty}</span>`],
      ],
      bubble: { label: "The challenge", html: safe.idea, tint: theme.tintGreen },
      buttons: [
        { label: "Accept challenge ✓", href: escapeHtml(acceptUrl), tone: "yellow" },
        { label: "Decline", href: escapeHtml(declineUrl), tone: "plain" },
      ],
      footerHtml: "Clicking a button emails the sender your answer.",
    });

    await transporter.sendMail({
      from: `"Portfolio" <${process.env.EMAIL_USER}>`,
      to: "him2000.maurya@gmail.com",
      replyTo: email,
      subject: `🥊 New ${difficulty.toUpperCase()} challenge from ${email}`,
      text: `New challenge from ${email}\nLevel: ${difficulty.toUpperCase()}\n\n${idea}\n\nAccept: ${acceptUrl}\nDecline: ${declineUrl}`,
      html,
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Transmission Error:", error);
    return NextResponse.json({ error: "Signal interference. Transmission failed." }, { status: 500 });
  }
}
