import { useEffect, useMemo, useState } from "react";
import announcements from "../data/announcements";
import { current, getFeed, publicFeed, published, sortFeed } from "./site-notice-feed";

const readKey = "clawbot:announcements:read";
const dismissedKey = "clawbot:announcements:dismissed";

function readIds(key) {
  try {
    const parsed = JSON.parse(localStorage.getItem(key));
    return Array.isArray(parsed)
      ? parsed.filter(id => typeof id === "string").slice(-500)
      : [];
  } catch {
    return [];
  }
}

function saveIds(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value.slice(-500)));
  } catch {
    /* The controls still work when storage is unavailable. */
  }
}

export default function useAnnouncements() {
  const [read, setRead] = useState(() => readIds(readKey));
  const [dismissed, setDismissed] = useState(() => readIds(dismissedKey));
  const [open, setOpen] = useState(false);
  const [initialId, setInitialId] = useState(null);
  const [shared, setShared] = useState([]);
  const [now, setNow] = useState(Date.now);
  const items = useMemo(
    () => sortFeed([...announcements, ...shared]).filter(item => published(item, now)),
    [shared, now],
  );
  const featured = items.find(
    item => item.banner && current(item, now) && !dismissed.includes(item.id),
  );
  const isUnread = item => item.notify !== false && current(item, now) && !read.includes(item.id);
  const unreadCount = items.filter(isUnread).length;

  useEffect(() => {
    let mounted = true;
    getFeed(publicFeed, "finance", true).then(items => {
      if (mounted) setShared(items);
    }).catch(() => {
      /* Keep the built-in announcement center available if the shared feed is down. */
    });
    const timer = window.setInterval(() => {
      if (!document.hidden) setNow(Date.now());
    }, 60_000);
    return () => {
      mounted = false;
      window.clearInterval(timer);
    };
  }, []);
  useEffect(() => saveIds(readKey, read), [read]);
  useEffect(() => saveIds(dismissedKey, dismissed), [dismissed]);
  useEffect(() => {
    const sync = event => {
      if (event.key === readKey || event.key === null) setRead(readIds(readKey));
      if (event.key === dismissedKey || event.key === null) setDismissed(readIds(dismissedKey));
    };
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);

  function markRead(id) {
    if (items.some(item => item.id === id)) {
      setRead(previous => previous.includes(id) ? previous : [...previous, id]);
    }
  }

  function openUpdates(id = items[0]?.id) {
    setInitialId(id);
    markRead(id);
    setOpen(true);
  }
  return {
    items,
    featured,
    open,
    initialId,
    unreadCount,
    isUnread,
    openUpdates,
    markRead,
    closeUpdates: () => setOpen(false),
    markAllRead: () => setRead(previous => [...new Set([...previous, ...items.map(item => item.id)])]),
    dismiss: id => setDismissed(previous => previous.includes(id) ? previous : [...previous, id]),
  };
}
