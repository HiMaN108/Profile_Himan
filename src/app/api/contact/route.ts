import { NextResponse } from "next/server";
import nodemailer from "nodemailer";
import { escapeHtml, isEmail } from "@/lib/escapeHtml";
import { comicEmail, theme } from "@/lib/emailTemplate";

export async function POST(req: Request) {
  try {
    const { name, email, message, subject } = await req.json();

    if (!name || !email || !message) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }
    if (!isEmail(email)) {
      return NextResponse.json({ error: "Invalid email" }, { status: 400 });
    }

    // Everything the visitor typed is escaped before it goes into the HTML email.
    const safe = {
      name: escapeHtml(name),
      email: escapeHtml(email),
      subject: escapeHtml(subject || "Just saying hi"),
      message: escapeHtml(message),
    };

    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });

    const sentAt = new Date().toLocaleString("en-IN", { timeZone: "Asia/Kolkata", dateStyle: "medium", timeStyle: "short" });

    const html = comicEmail({
      kicker: "Contact form",
      title: "New message!",
      sticker: "SAY HI!",
      introHtml: `<strong>${safe.name}</strong> sent you a message from your portfolio. Hit reply to answer them directly.`,
      rows: [
        ["From", safe.name],
        ["Email", `<a href="mailto:${safe.email}" style="color:${theme.blue};text-decoration:none;">${safe.email}</a>`],
        ["Subject", safe.subject],
        ["Sent", `${escapeHtml(sentAt)} IST`],
      ],
      bubble: { label: "What they said", html: safe.message },
      buttons: [{ label: `Reply to ${safe.name} →`, href: `mailto:${safe.email}?subject=${encodeURIComponent(`Re: ${subject || "your message"}`)}` }],
      footerHtml: "Sent from the “Send a message” form on your portfolio.",
    });

    await transporter.sendMail({
      from: `"Portfolio" <${process.env.EMAIL_USER}>`,
      to: process.env.EMAIL_USER, // Send to yourself
      replyTo: email,
      subject: `💬 ${subject || "New message"} — from ${name}`,
      text: `New message from ${name} <${email}>\nSubject: ${subject || "-"}\n\n${message}`,
      html,
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Email send error:", error);
    return NextResponse.json({ error: "Failed to send message" }, { status: 500 });
  }
}
