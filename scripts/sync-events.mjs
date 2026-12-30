#!/usr/bin/env node
/**
 * Fetches upcoming events from EA Canberra and PauseAI Australia (Canberra tag)
 * on Luma and writes a clean, static events.json for eacbr.au.
 *
 * Zero dependencies (Node 20+ built-in fetch).
 */

import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUTPUT_PATH = path.resolve(__dirname, "..", "events.json");

const CALENDARS = {
  eacbr: {
    apiId: "cal-GEkdsaXIyrTg3vf",
    pageUrl: "https://luma.com/eacbr",
  },
  pauseai: {
    apiId: "cal-gnpo62PdSdau7KQ",
    pageUrl: "https://luma.com/pauseaiaustralia",
    requiredTag: "canberra",
    requiredTagId: "tag-TIIBbX49F32IouP",
  },
};

const USER_AGENT = "eacbr-events-sync/1.0 (+https://eacbr.au/)";

async function fetchCalendarEntries(cal) {
  // Primary: Luma's public paginated calendar items JSON endpoint
  try {
    const entries = [];
    let cursor = null;
    for (let page = 0; page < 5; page++) {
      const url = new URL("https://api2.luma.com/calendar/get-items");
      url.searchParams.set("calendar_api_id", cal.apiId);
      url.searchParams.set("period", "future");
      url.searchParams.set("pagination_limit", "50");
      if (cursor) url.searchParams.set("pagination_cursor", cursor);

      const res = await fetch(url, {
        headers: { "User-Agent": USER_AGENT, Accept: "application/json" },
      });
      if (!res.ok) throw new Error(`HTTP ${res.status} from ${url}`);
      const json = await res.json();
      if (!Array.isArray(json.entries)) {
        throw new Error("Unexpected Luma API shape (missing entries array)");
      }
      entries.push(...json.entries);
      if (!json.has_more || !json.next_cursor) break;
      cursor = json.next_cursor;
    }
    return entries;
  } catch (apiErr) {
    console.warn(`Luma API failed for ${cal.apiId}, falling back to HTML:`, apiErr.message);
  }

  // Fallback: __NEXT_DATA__ embedded in the public calendar page
  const res = await fetch(cal.pageUrl, {
    headers: { "User-Agent": USER_AGENT, Accept: "text/html" },
  });
  if (!res.ok) throw new Error(`HTTP ${res.status} from ${cal.pageUrl}`);
  const html = await res.text();
  const match = html.match(/<script[^>]*id="__NEXT_DATA__"[^>]*>([\s\S]*?)<\/script>/);
  if (!match) throw new Error(`Missing __NEXT_DATA__ on ${cal.pageUrl}`);
  const nextData = JSON.parse(match[1]);
  const items = nextData?.props?.pageProps?.initialData?.data?.featured_items;
  if (!Array.isArray(items)) {
    throw new Error(`Unexpected __NEXT_DATA__ shape on ${cal.pageUrl}`);
  }
  return items;
}

function normalizeUrl(rawUrl) {
  if (!rawUrl || typeof rawUrl !== "string") return null;
  const trimmed = rawUrl.trim();
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  if (/^[a-zA-Z0-9._-]+$/.test(trimmed)) return `https://luma.com/${trimmed}`;
  return null;
}

function formatLocation(ev) {
  if (ev.location_type === "online") return "Online";
  const geo = ev.geo_address_info;
  if (!geo) return "";
  if (ev.geo_address_visibility === "register") {
    return geo.city ? `${geo.city} (address after RSVP)` : "Canberra (address after RSVP)";
  }
  const addr = (geo.address || "").trim();
  const city = (geo.city || "").trim();
  if (addr && city && !addr.toLowerCase().includes(city.toLowerCase())) {
    return `${addr}, ${city}`;
  }
  return addr || (geo.short_address || geo.city_state || city || "").trim();
}

function isCanberraPauseAIEvent(item) {
  if (item.status && item.status !== "approved") return false;
  const ev = item.event;
  if (!ev || ev.visibility === "private") return false;

  const tags = Array.isArray(item.tags) ? item.tags : [];
  const hasCanberraTag = tags.some(
    (t) =>
      (t?.name && t.name.trim().toLowerCase() === CALENDARS.pauseai.requiredTag) ||
      t?.api_id === CALENDARS.pauseai.requiredTagId
  );
  if (!hasCanberraTag) return false;

  // Exclude events clearly in another Australian state/city (guards against accidental tags)
  const geo = ev.geo_address_info;
  if (geo) {
    const regionShort = (geo.region_short || "").trim().toUpperCase();
    const fullAddr = (geo.full_address || "").trim();
    if (regionShort && regionShort !== "ACT") return false;
    if (!regionShort && /\b(NSW|VIC|QLD|WA|SA|TAS|NT)\b/.test(fullAddr) && !/\bACT\b/.test(fullAddr)) {
      return false;
    }
  }

  const title = ev.name || "";
  const mentionsOtherCity = /\b(Melbourne|Sydney|Brisbane|Perth|Adelaide|Hobart|Darwin)\b/i.test(title);
  if (mentionsOtherCity && !/\bCanberra\b/i.test(title)) return false;

  return true;
}

function toEventRecord(item, kind) {
  const ev = item.event;
  if (!ev || !ev.name || !ev.start_at) return null;
  if (item.status && item.status !== "approved") return null;
  if (ev.visibility === "private") return null;

  const url = normalizeUrl(ev.url);
  if (!url) return null;

  const record = {
    id: ev.api_id || item.api_id || url,
    title: ev.name.trim(),
    startAt: ev.start_at,
    endAt: ev.end_at || null,
    timezone: ev.timezone || "Australia/Sydney",
    location: formatLocation(ev),
    url,
    platform: item.platform === "external" ? "external" : "luma",
  };

  if (kind === "community") {
    record.source = /ai safety canberra/i.test(record.title)
      ? "AI Safety Canberra"
      : "PauseAI Australia";
  }

  return record;
}

function isUpcoming(ev, nowMs) {
  const endMs = ev.endAt
    ? Date.parse(ev.endAt)
    : Date.parse(ev.startAt) + 2 * 60 * 60 * 1000;
  return Number.isFinite(endMs) && endMs > nowMs;
}

function sortByStart(a, b) {
  const diff = Date.parse(a.startAt) - Date.parse(b.startAt);
  return diff !== 0 ? diff : a.title.localeCompare(b.title);
}

async function main() {
  const nowMs = Date.now();
  const [eacbrRaw, pauseaiRaw] = await Promise.all([
    fetchCalendarEntries(CALENDARS.eacbr),
    fetchCalendarEntries(CALENDARS.pauseai),
  ]);

  const eacbr = eacbrRaw
    .map((item) => toEventRecord(item, "eacbr"))
    .filter((ev) => ev && isUpcoming(ev, nowMs))
    .sort(sortByStart);

  const seenIds = new Set(eacbr.map((e) => e.id));
  const seenUrls = new Set(eacbr.map((e) => e.url.toLowerCase()));

  const community = pauseaiRaw
    .filter(isCanberraPauseAIEvent)
    .map((item) => toEventRecord(item, "community"))
    .filter((ev) => {
      if (!ev || !isUpcoming(ev, nowMs)) return false;
      if (seenIds.has(ev.id) || seenUrls.has(ev.url.toLowerCase())) return false;
      seenIds.add(ev.id);
      seenUrls.add(ev.url.toLowerCase());
      return true;
    })
    .sort(sortByStart);

  const payload = { eacbr, community };
  const nextJson = JSON.stringify(payload, null, 2) + "\n";

  let prevJson = null;
  try {
    prevJson = await fs.readFile(OUTPUT_PATH, "utf8");
  } catch {
    // First run
  }

  if (prevJson === nextJson) {
    console.log(`No changes (${eacbr.length} EA Canberra, ${community.length} community events).`);
    return;
  }

  await fs.writeFile(OUTPUT_PATH, nextJson, "utf8");
  console.log(`Wrote events.json (${eacbr.length} EA Canberra, ${community.length} community events).`);
}

main().catch((err) => {
  console.error("Event sync failed:", err);
  process.exit(1);
});
