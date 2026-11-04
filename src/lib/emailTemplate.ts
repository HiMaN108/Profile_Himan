/**
 * Comic-paper email layout matching the portfolio theme (cream paper, black ink,
 * yellow pop, Bangers headings). Email clients ignore <style> blocks and flexbox,
 * so everything is tables + inline styles. Gmail drops web fonts and box-shadow;
 * it falls back to Impact / Arial and plain ink borders, which still reads right.
 *
 * Every string passed in as `html` must already be escaped — use escapeHtml().
 */

export const theme = {
  ink: "#141414",
  paper: "#fff8e7",
  surface: "#ffffff",
  muted: "#4d4840",
  yellow: "#ffd23f",
  red: "#d62839",
  blue: "#1d6fe0",
  green: "#0f8a55",
  tintBlue: "#bde0fe",
  tintPink: "#ffc8dd",
  tintGreen: "#caffbf",
} as const;

const display = `'Bangers', Impact, 'Arial Black', sans-serif`;
const body = `'Space Grotesk', -apple-system, 'Segoe UI', Arial, sans-serif`;
export const SITE = "https://profile-himan.vercel.app";
export const RESUME_PATH = "/images/HimanshuResume.pdf";
export const RESUME_FILENAME = "Himanshu_Maurya_Resume.pdf";

/** Nodemailer attachment for the resume, fetched from the running site (works locally and on Vercel). */
export function resumeAttachment(baseUrl: string) {
  return { filename: RESUME_FILENAME, href: `${baseUrl}${RESUME_PATH}`, contentType: "application/pdf" };
}

export type EmailButton = { label: string; href: string; tone?: "yellow" | "red" | "plain" };

export type ComicEmail = {
  /** Little tag above the title, e.g. "Panel 09 · Contact". */
  kicker: string;
  title: string;
  /** Burst sticker in the corner, e.g. "NEW!". Keep it to one or two words. */
  sticker?: string;
  stickerColor?: string;
  /** Escaped HTML paragraph under the title. */
  introHtml?: string;
  /** [label, escaped HTML value] rows shown as a fact table. */
  rows?: [string, string][];
  /** Big speech-bubble block for the visitor's message. */
  bubble?: { label: string; html: string; tint?: string };
  buttons?: EmailButton[];
  footerHtml?: string;
};

function button({ label, href, tone = "yellow" }: EmailButton): string {
  const bg = tone === "yellow" ? theme.yellow : tone === "red" ? theme.red : theme.surface;
  const fg = tone === "red" ? "#ffffff" : theme.ink;
  return `<td style="padding:0 12px 12px 0;">
    <a href="${href}" target="_blank" style="display:inline-block;background:${bg};color:${fg};border:2.5px solid ${theme.ink};border-radius:12px;box-shadow:3px 3px 0 ${theme.ink};padding:12px 22px;font-family:${body};font-size:15px;font-weight:700;text-decoration:none;">${label}</a>
  </td>`;
}

/** Full HTML document for an email. */
export function comicEmail(e: ComicEmail): string {
  const rows = (e.rows ?? [])
    .map(
      ([k, v], i) => `<tr>
        <td style="padding:10px 14px;${i ? `border-top:2px dashed ${theme.ink};` : ""}width:110px;vertical-align:top;font-family:${body};font-size:12px;font-weight:700;letter-spacing:1px;text-transform:uppercase;color:${theme.muted};">${k}</td>
        <td style="padding:10px 14px;${i ? `border-top:2px dashed ${theme.ink};` : ""}font-family:${body};font-size:15px;font-weight:600;color:${theme.ink};word-break:break-word;">${v}</td>
      </tr>`,
    )
    .join("");

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<meta name="color-scheme" content="light only" />
<link href="https://fonts.googleapis.com/css2?family=Bangers&family=Space+Grotesk:wght@400;600;700&display=swap" rel="stylesheet" />
<title>${e.title}</title>
</head>
<body style="margin:0;padding:0;background:${theme.paper};">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${theme.paper};background-image:radial-gradient(rgba(20,20,20,0.075) 1.2px, transparent 1.4px);background-size:18px 18px;">
<tr><td align="center" style="padding:32px 14px;">

  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;">
    <!-- header strip -->
    <tr><td style="padding:0 0 14px 0;">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>
        <td style="font-family:${display};font-size:26px;letter-spacing:1px;color:${theme.ink};">HIMANSHU MAURYA<span style="color:${theme.red};">.</span></td>
        <td align="right"><span style="display:inline-block;background:${theme.yellow};border:2px solid ${theme.ink};border-radius:999px;padding:3px 12px;font-family:${body};font-size:12px;font-weight:700;color:${theme.ink};">${e.kicker}</span></td>
      </tr></table>
    </td></tr>

    <!-- the comic card -->
    <tr><td style="background:${theme.surface};border:3px solid ${theme.ink};border-radius:16px;box-shadow:6px 6px 0 ${theme.ink};padding:28px 26px;">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>
        <td style="vertical-align:top;">
          <h1 style="margin:0;font-family:${display};font-weight:400;font-size:40px;line-height:1.05;letter-spacing:1px;color:${theme.ink};text-shadow:2px 2px 0 ${theme.yellow},4px 4px 0 ${theme.ink};">${e.title}</h1>
        </td>
        ${
          e.sticker
            ? `<td width="84" align="right" style="vertical-align:top;">
          <div style="width:76px;height:76px;line-height:76px;text-align:center;border-radius:50%;background:${e.stickerColor ?? theme.yellow};border:3px solid ${theme.ink};box-shadow:3px 3px 0 ${theme.ink};font-family:${display};font-size:20px;color:${theme.ink};transform:rotate(12deg);">${e.sticker}</div>
        </td>`
            : ""
        }
      </tr></table>

      ${e.introHtml ? `<p style="margin:18px 0 0;font-family:${body};font-size:16px;line-height:1.6;color:${theme.ink};">${e.introHtml}</p>` : ""}

      ${
        rows
          ? `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top:22px;background:#fff6d6;border:2.5px solid ${theme.ink};border-radius:12px;">${rows}</table>`
          : ""
      }

      ${
        e.bubble
          ? `<p style="margin:26px 0 8px;font-family:${display};font-size:22px;letter-spacing:1px;color:${theme.ink};">${e.bubble.label}</p>
      <div style="background:${e.bubble.tint ?? theme.tintBlue};border:2.5px solid ${theme.ink};border-radius:18px;padding:16px 18px;font-family:${body};font-size:15px;line-height:1.65;color:${theme.ink};white-space:pre-wrap;word-break:break-word;">${e.bubble.html}</div>
      <div style="margin-left:34px;width:0;height:0;border-left:12px solid transparent;border-right:12px solid transparent;border-top:14px solid ${theme.ink};"></div>`
          : ""
      }

      ${
        e.buttons?.length
          ? `<table role="presentation" cellpadding="0" cellspacing="0" style="margin-top:26px;"><tr>${e.buttons.map(button).join("")}</tr></table>`
          : ""
      }
    </td></tr>

    <!-- footer -->
    <tr><td style="padding:22px 4px 0;font-family:${body};font-size:12px;line-height:1.6;color:${theme.muted};text-align:center;">
      ${e.footerHtml ?? ""}
      <div style="margin-top:6px;">— Himanshu Maurya · <a href="${SITE}" style="color:${theme.blue};font-weight:700;text-decoration:none;">profile-himan.vercel.app</a> · <a href="${SITE}${RESUME_PATH}" style="color:${theme.blue};font-weight:700;text-decoration:none;">Download resume (PDF)</a></div>
    </td></tr>
  </table>

</td></tr>
</table>
</body>
</html>`;
}

/** A standalone browser page (not an email) in the same style — used after Accept / Decline clicks. */
export function comicPage({ title, sticker, html }: { title: string; sticker: string; html: string }): string {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<link href="https://fonts.googleapis.com/css2?family=Bangers&family=Space+Grotesk:wght@400;600;700&display=swap" rel="stylesheet" />
<title>${title}</title>
</head>
<body style="margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;padding:24px;box-sizing:border-box;background:${theme.paper};background-image:radial-gradient(rgba(20,20,20,0.075) 1.2px, transparent 1.4px);background-size:18px 18px;font-family:${body};color:${theme.ink};">
  <div style="position:relative;max-width:460px;width:100%;background:${theme.surface};border:3px solid ${theme.ink};border-radius:16px;box-shadow:6px 6px 0 ${theme.ink};padding:32px 28px;text-align:center;">
    <div style="position:absolute;right:-14px;top:-22px;width:74px;height:74px;line-height:74px;border-radius:50%;background:${theme.yellow};border:3px solid ${theme.ink};box-shadow:3px 3px 0 ${theme.ink};font-family:${display};font-size:20px;transform:rotate(12deg);">${sticker}</div>
    <h1 style="margin:0;font-family:${display};font-weight:400;font-size:42px;letter-spacing:1px;text-shadow:2px 2px 0 ${theme.yellow},4px 4px 0 ${theme.ink};">${title}</h1>
    <div style="margin-top:18px;font-size:16px;line-height:1.6;">${html}</div>
    <a href="/" style="display:inline-block;margin-top:26px;background:${theme.yellow};color:${theme.ink};border:2.5px solid ${theme.ink};border-radius:12px;box-shadow:3px 3px 0 ${theme.ink};padding:12px 22px;font-weight:700;text-decoration:none;">← Back to the portfolio</a>
  </div>
</body>
</html>`;
}
