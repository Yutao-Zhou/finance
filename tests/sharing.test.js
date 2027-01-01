import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { text } from "../src/lib/reports.js";
import {
  appDestinations,
  readShare,
  shareCard,
  shareDestinations,
  shareText,
  storyList,
} from "../src/lib/sharing.js";

const directory = new URL("../data/", import.meta.url);
const reports = readdirSync(directory)
  .filter((file) => /^\d{4}-\d{2}-\d{2}\.json$/.test(file))
  .map((file) =>
    JSON.parse(
      readFileSync(new URL(file, directory), "utf8").replace(/^\uFEFF/, ""),
    ),
  );
const dates = reports.map((report) => report.date);

test("each published edition and headline has a distinct bilingual round-trip link", (t) => {
  const seen = new Set();
  for (const report of reports) {
    for (const lang of ["zh", "en"]) {
      for (const { number, item } of [
        { number: null },
        ...storyList(report, lang),
      ]) {
        const card = shareCard(report, lang, number);
        const url = new URL(card.url);
        assert.equal(url.origin, "https://yutaozhou.com");
        assert.equal(
          url.pathname,
          number ? "/finance/share/story/" : "/finance/share/brief/",
        );
        assert.deepEqual(readShare(url.search, dates), {
          date: report.date,
          lang,
          number,
        });
        if (item) assert.equal(card.title, text(item.title, lang).trim());
        assert.ok(card.caption.trim());
        assert.ok(!seen.has(url.href), url.href);
        seen.add(url.href);
        for (const destination of appDestinations) {
          const value = shareText(card, destination.copy);
          assert.equal(
            value,
            destination.name === "Instagram"
              ? card.url
              : card.caption + "\n" + card.url,
          );
        }
        for (const destination of shareDestinations(card)) {
          const params = new URL(destination.href).searchParams;
          assert.equal(
            params.get(destination.name === "Facebook" ? "u" : "url"),
            card.url,
          );
          if (params.has("text"))
            assert.equal(params.get("text"), card.caption);
        }
      }
    }
  }
  assert.ok(seen.size > dates.length * 2);
  t.diagnostic(`${reports.length} editions, ${seen.size} unique links`);
});

test("social composers receive an intact URL including the full query string", () => {
  const card = {
    url: "https://yutaozhou.com/finance/share/story/?date=2026-12-30&lang=zh&story=2",
    caption: "今日盘前 S&P 500 +0.5% #2",
  };
  const targets = Object.fromEntries(
    shareDestinations(card).map(({ name, href }) => [name, new URL(href)]),
  );
  assert.equal(
    targets.Facebook.origin + targets.Facebook.pathname,
    "https://www.facebook.com/sharer/sharer.php",
  );
  assert.equal(targets.Facebook.searchParams.get("u"), card.url);
  assert.equal(targets.LinkedIn.searchParams.get("url"), card.url);
  assert.equal(targets.X.searchParams.get("url"), card.url);
  assert.equal(targets.X.searchParams.get("text"), card.caption);
  assert.deepEqual(Object.keys(targets).sort(), ["Facebook", "LinkedIn", "X"]);
  assert.deepEqual(
    appDestinations.map(({ name, href }) => [name, new URL(href).hostname]),
    [
      ["Instagram", "www.instagram.com"],
      ["TikTok", "www.tiktok.com"],
      ["RedNote", "creator.xiaohongshu.com"],
    ],
  );
});

test("a missing translation never shifts the original story number", () => {
  const report = {
    date: dates[0],
    topNews: [
      { title: { zh: "[待更新]", en: "First" } },
      { title: "S&P 500 +1% / #2", url: "https://example.com/source" },
    ],
  };
  const stories = storyList(report, "zh");
  assert.deepEqual(
    stories.map((story) => story.number),
    [2],
  );
  const card = shareCard(report, "zh", stories[0].number);
  assert.equal(card.title, "S&P 500 +1% / #2");
  assert.ok(card.url.endsWith("&story=2"));
  assert.equal(
    new URL(shareDestinations(card)[0].href).searchParams.get("text"),
    card.title,
  );
});

test("an unknown edition cannot target a story in the latest brief", () => {
  assert.deepEqual(readShare("?date=invalid&lang=en&story=1", dates), {});
  for (const story of ["0", "-1", "1.5", "2x", "sectors"]) {
    assert.deepEqual(
      readShare(`?date=${dates[0]}&lang=fr&story=${story}`, dates),
      { date: dates[0], lang: null, number: null },
    );
  }
});
