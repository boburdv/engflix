import { NextResponse } from "next/server";

function escapeHtml(str = "") {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export async function POST(req) {
  try {
    const body = await req.json();
    const {
      type = "request",
      name = "",
      title = "",
      year = "",
      quality = "",
      contact = "",
      note = "",
      message: userMessage = "",
    } = body;

    const botToken = process.env.TELEGRAM_BOT_TOKEN;
    const chatId = process.env.TELEGRAM_CHAT_ID;

    if (!botToken || !chatId) {
      return NextResponse.json(
        { error: "Telegram configuration is missing on the server." },
        { status: 500 },
      );
    }

    let text = "";

    if (type === "contact") {
      if (!name.trim() || !contact.trim() || !userMessage.trim()) {
        return NextResponse.json(
          { error: "Please fill in your name, contact, and message." },
          { status: 400 },
        );
      }

      text = [
        "📩 <b>New Contact Message — Engflix</b>",
        "",
        `👤 <b>Name:</b> ${escapeHtml(name.trim())}`,
        `📞 <b>Contact:</b> ${escapeHtml(contact.trim())}`,
        `\n💬 <b>Message:</b>\n<i>${escapeHtml(userMessage.trim())}</i>`,
      ].join("\n");
    } else {
      if (!title.trim()) {
        return NextResponse.json(
          { error: "Please enter a movie title." },
          { status: 400 },
        );
      }

      text = [
        "🎬 <b>New Movie Request — Engflix</b>",
        "",
        `📌 <b>Title:</b> <code>${escapeHtml(title.trim())}</code>`,
        year.trim() ? `📅 <b>Year:</b> ${escapeHtml(year.trim())}` : null,
        quality.trim()
          ? `🎧 <b>Audio / Language:</b> ${escapeHtml(quality.trim())}`
          : null,
        contact.trim()
          ? `👤 <b>Contact:</b> ${escapeHtml(contact.trim())}`
          : null,
        note.trim()
          ? `\n📝 <b>Note:</b>\n<i>${escapeHtml(note.trim())}</i>`
          : null,
      ]
        .filter((line) => line !== null)
        .join("\n");
    }

    const tgRes = await fetch(
      `https://api.telegram.org/bot${botToken}/sendMessage`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat_id: chatId,
          text,
          parse_mode: "HTML",
        }),
      },
    );

    const tgData = await tgRes.json();

    if (!tgRes.ok || !tgData.ok) {
      return NextResponse.json(
        { error: "Failed to send message to Telegram." },
        { status: 502 },
      );
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json(
      { error: "Invalid request or server error." },
      { status: 500 },
    );
  }
}
