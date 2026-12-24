import { createHash } from "node:crypto";
import { NextResponse } from "next/server";
import { rateLimited, rejectCrossSite, trustedAddress } from "@/lib/http";
import { normalizeEmail } from "@/lib/subscriber-types";
import { addSubscriber } from "@/lib/subscribers";

export const dynamic = "force-dynamic";

async function readJson(request: Request, max = 2000) {
  const declared = Number(request.headers.get("content-length") ?? "");
  if (Number.isFinite(declared) && declared > max) return null;
  if (!request.body) return null;
  const reader = request.body.getReader();
  const parts: Uint8Array[] = [];
  let size = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > max) {
      await reader.cancel().catch(() => undefined);
      return null;
    }
    parts.push(value);
  }
  const text = new TextDecoder().decode(Buffer.concat(parts));
  try {
    return JSON.parse(text) as unknown;
  } catch {
    return null;
  }
}

async function sendWelcomeEmail(to: string) {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) return;

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: "No Shuffle <hello@noshuffle.net>",
      to,
      subject: "Welcome to No Shuffle",
      text: [
        "Thanks for subscribing to No Shuffle.",
        "",
        "You're on the list for new reviews, playlists, and occasional roundups. No spam, and you can unsubscribe anytime by replying.",
        "",
        "Latest picks and On Rotation: https://noshuffle.net/song-of-the-day",
        "",
        "Melissa",
        "No Shuffle",
      ].join("\n"),
      html: `
        <div style="font-family: Georgia, serif; color: #0f1412; line-height: 1.6; max-width: 560px; margin: 0 auto; padding: 24px 16px;">
          <p style="font-family: ui-monospace, Menlo, monospace; font-size: 11px; letter-spacing: 0.14em; text-transform: uppercase; color: #047857; margin: 0 0 12px;">
            No Shuffle
          </p>
          <h1 style="font-size: 24px; line-height: 1.2; margin: 0 0 16px;">
            Thanks for subscribing.
          </h1>
          <p style="margin: 0 0 14px;">
            You&rsquo;re on the list for new reviews, playlists, and occasional roundups. No spam, and you can unsubscribe anytime by replying to this email.
          </p>
          <p style="margin: 0 0 22px;">
            In the meantime, you can check out what&rsquo;s currently on rotation:
          </p>
          <p style="margin: 0 0 28px;">
            <a
              href="https://noshuffle.net/song-of-the-day"
              style="display: inline-block; background: #047857; color: #f7f9f8; text-decoration: none; font-family: ui-monospace, Menlo, monospace; font-size: 12px; letter-spacing: 0.08em; text-transform: uppercase; padding: 10px 16px;"
            >
              Song of the Day &rarr;
            </a>
          </p>
          <p style="font-size: 14px; color: #4b5954; margin: 0; border-top: 1px solid #d5ddd8; padding-top: 14px;">
            Melissa &middot; <a href="https://noshuffle.net" style="color: #047857;">noshuffle.net</a>
          </p>
        </div>
      `,
    }),
  });

  if (!response.ok) {
    const details = await response.text().catch(() => "");
    console.error("Resend welcome email failed:", response.status, details);
  }
}

export async function POST(request: Request) {
  if (rejectCrossSite(request)) {
    return NextResponse.json({ error: "That signup came from outside the zine." }, { status: 403 });
  }
  if (rateLimited(`subscribe:${trustedAddress(request)}`, 5) || rateLimited("global:subscribe", 20)) {
    return NextResponse.json({ error: "Too many signups from here. Try again in a minute." }, { status: 429 });
  }
  const payload = (await readJson(request)) as { email?: unknown } | null;
  const email = normalizeEmail(payload?.email);
  if (!email) return NextResponse.json({ error: "That doesn’t look like an email." }, { status: 400 });
  const emailKey = createHash("sha256").update(email).digest("hex").slice(0, 24);
  if (rateLimited(`subscribe-email:${emailKey}`, 3)) {
    return NextResponse.json({ error: "Too many signups for that address. Try again in a minute." }, { status: 429 });
  }
  try {
    const status = await addSubscriber(email);
    if (status === "full") return NextResponse.json({ error: "The list is full right now." }, { status: 503 });

    const statusValue = String(status);
    if (statusValue !== "exists" && statusValue !== "duplicate") {
      try {
        await sendWelcomeEmail(email);
      } catch (err) {
        console.error("Welcome email error:", err);
      }
    }

    return NextResponse.json({ ok: true, status });
  } catch {
    return NextResponse.json({ error: "Couldn’t save that just now." }, { status: 500 });
  }
}
