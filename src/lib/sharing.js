import { formatDate, hasContent, text } from "./reports.js";

export const siteUrl = "https://yutaozhou.com/finance/";

export function storyList(report, lang) {
  // Use the original slot even when another headline is missing in one language.
  return (report.topNews || [])
    .map((item, index) => ({ item, number: index + 1 }))
    .filter(({ item }) => hasContent(item.title, lang));
}

export function sharePath(date, lang, number) {
  const params = new URLSearchParams({ date, lang });
  if (number) params.set("story", number);
  return "share/" + (number ? "story" : "brief") + "/?" + params;
}

export function readShare(search, dates) {
  const params = new URLSearchParams(search);
  const date = params.get("date");
  if (!dates.includes(date)) return {};
  const lang = params.get("lang");
  const story = params.get("story");
  return {
    date,
    lang: ["zh", "en"].includes(lang) ? lang : null,
    number: /^[1-9]\d{0,3}$/.test(story) ? Number(story) : null,
  };
}

function excerpt(value, limit) {
  const line = value.replace(/\s+/gu, " ").trim();
  const chars = Array.from(line);
  if (chars.length <= limit) return line;
  const part = chars.slice(0, limit - 1).join("");
  const sentence = part.match(/^.*(?:[。！？]|[.!?](?=\s))/u)?.[0];
  if (sentence && sentence.length > limit * 0.32) return sentence;
  return part.replace(/\s+\S{0,16}$/u, "").trimEnd() + "…";
}

export function shareCard(report, lang, number = null) {
  const { date } = report;
  const zh = lang === "zh";
  const item = number ? report.topNews[number - 1] : null;
  const name = zh ? "美股晨报" : "Market Morning Brief";
  const edition = name + " · " + formatDate(date, lang);
  const title = item ? text(item.title, lang).trim() : edition;
  const subject =
    item && hasContent(item.impact, lang) ? item.impact : report.summary;
  const description = hasContent(subject, lang)
    ? excerpt(text(subject, lang), zh ? 95 : 195)
    : edition;
  const path = sharePath(date, lang, number);
  return {
    date,
    lang,
    number,
    name,
    title,
    description,
    path,
    url: siteUrl + path,
    caption: item
      ? title
      : description === edition
        ? edition
        : edition + "\n" + excerpt(description, zh ? 70 : 125),
  };
}

export function shareDestinations({ url, caption }) {
  const query = new URLSearchParams({ url, text: caption });
  return [
    { name: "X", href: "https://twitter.com/intent/tweet?" + query },
    {
      name: "LinkedIn",
      href:
        "https://www.linkedin.com/sharing/share-offsite/?" +
        new URLSearchParams({ url }),
    },
    {
      name: "Facebook",
      href:
        "https://www.facebook.com/sharer/sharer.php?" +
        new URLSearchParams({ u: url }),
    },
  ];
}

// These destinations need a manual paste or the device share sheet.
// Never put a caption or a URL in an unsupported composer parameter.
export const appDestinations = [
  {
    name: "Instagram",
    href: "https://www.instagram.com/direct/inbox/",
    copy: "link",
  },
  { name: "TikTok", href: "https://www.tiktok.com/messages", copy: "post" },
  {
    name: "RedNote",
    href: "https://creator.xiaohongshu.com/publish/publish?target=image",
    copy: "post",
  },
];

export function shareText(card, kind) {
  return kind === "post" ? card.caption + "\n" + card.url : card.url;
}
