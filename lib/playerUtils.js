export const SPEEDS = [0.75, 1, 1.25, 1.5];
export const SPEED_STORAGE_KEY = "study_player_speed";
export const VOCAB_STORAGE_KEY = "study_player_vocab_v1";

export function formatTime(sec = 0) {
  if (!Number.isFinite(sec) || sec < 0) return "0:00";
  const total = Math.floor(sec);
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  if (h > 0) {
    return `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  }
  return `${m}:${String(s).padStart(2, "0")}`;
}

export function decodeHtmlEntities(str = "") {
  if (!str) return "";
  return str
    .replace(/&#(\d+);/g, (_, code) => String.fromCharCode(Number(code)))
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) =>
      String.fromCharCode(parseInt(hex, 16)),
    )
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&")
    .trim();
}

export function splitMovieTitle(title = "") {
  const clean = title.trim();
  if (!clean) return { first: "", second: "" };

  const colonIdx = clean.indexOf(":");
  if (colonIdx !== -1) {
    return {
      first: clean.slice(0, colonIdx + 1).trim(),
      second: clean.slice(colonIdx + 1).trim(),
    };
  }

  const words = clean.split(/\s+/);
  if (words.length <= 2) return { first: clean, second: "" };

  return {
    first: words.slice(0, 2).join(" "),
    second: words.slice(2).join(" "),
  };
}

export function isTimeBuffered(video, targetTime) {
  if (!video?.buffered) return false;
  for (let i = 0; i < video.buffered.length; i += 1) {
    const start = video.buffered.start(i);
    const end = video.buffered.end(i);
    if (targetTime >= start - 0.5 && targetTime <= end + 0.5) return true;
  }
  return false;
}

function parseVttTime(raw = "") {
  const match = raw.trim().match(/(?:(\d+):)?(\d{1,2}):(\d{2}(?:[.,]\d+)?)/);
  if (!match) return 0;
  const h = Number(match[1] || 0);
  const m = Number(match[2] || 0);
  const s = Number(String(match[3]).replace(",", ".") || 0);
  return h * 3600 + m * 60 + s;
}

// VTT subtitrlarni { start, end, text } massiviga o'giradi
export function parseVttCues(vttText = "") {
  const normalized = vttText
    .replace(/^\uFEFF/, "")
    .replace(/\r\n/g, "\n")
    .replace(/\r/g, "\n")
    .trim();
  if (!normalized) return [];

  const blocks = normalized.split(/\n\s*\n+/);
  const cues = [];

  for (const block of blocks) {
    const lines = block
      .split("\n")
      .map((l) => l.trim())
      .filter(Boolean);
    if (lines.length === 0) continue;
    if (/^(WEBVTT|NOTE|STYLE|REGION)/.test(lines[0])) continue;

    const timeLineIdx = lines.findIndex((l) => l.includes("-->"));
    if (timeLineIdx === -1) continue;

    const parts = lines[timeLineIdx].split("-->");
    if (parts.length < 2) continue;

    const start = parseVttTime(parts[0]);
    const end = parseVttTime(parts[1]);
    const text = decodeHtmlEntities(lines.slice(timeLineIdx + 1).join(" "));

    if (text && end > start) cues.push({ start, end, text });
  }

  return cues;
}

// So'zni inglizchadan o'zbekchaga tarjima qiladi (Google + MyMemory fallback)
export async function translateWordEnToUz(word) {
  try {
    const gRes = await fetch(
      `https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=uz&dt=t&q=${encodeURIComponent(word)}`,
    );
    if (gRes.ok) {
      const gData = await gRes.json();
      const joined = (gData?.[0] || [])
        .map((part) => part?.[0] || "")
        .join("")
        .trim();
      if (joined) return decodeHtmlEntities(joined);
    }
  } catch {}

  try {
    const mRes = await fetch(
      `https://api.mymemory.translated.net/get?q=${encodeURIComponent(word)}&langpair=en|uz`,
    );
    const mData = await mRes.json();
    const raw = mData?.responseData?.translatedText;
    if (raw) return decodeHtmlEntities(raw);
  } catch {}

  return "Translation unavailable";
}
