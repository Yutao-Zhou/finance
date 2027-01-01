import { useEffect, useId, useRef, useState } from "react";
import {
  appDestinations,
  shareCard,
  shareDestinations,
  shareText,
} from "../lib/sharing";
import "./ShareButton.css";

const copy = {
  zh: {
    brief: "分享本期",
    story: "分享这条新闻",
    close: "关闭分享",
    link: "分享链接",
    copy: "复制链接",
    copied: "已复制",
    more: "系统分享",
    manual: "请长按或选中上方链接复制。",
    failed: "无法打开系统分享，请复制链接。",
    open: "打开分享链接",
    save: "保存图片",
    native: "分享图卡",
    loading: "正在生成分享图…",
    unavailable: "图片生成失败，仍可分享链接。",
    via: "分享到",
    qr: "图片含回站二维码",
    post: "复制文案和链接",
    postCopied: "文案和链接已复制",
    appCopied: "链接已复制",
    appManual: "请先复制下方链接",
    apps: {
      Instagram: {
        hint: "粘贴到 Instagram 私信，或在快拍中添加「链接」贴纸并粘贴网址。",
        open: "打开 Instagram 私信",
      },
      TikTok: {
        hint: "粘贴到 TikTok 私信，或保存上方图卡，在 TikTok 发布图文时粘贴文案。",
        open: "打开 TikTok 私信",
      },
      RedNote: {
        name: "小红书",
        hint: "保存上方图卡，在小红书发布图文笔记时上传图片并粘贴文案。",
        open: "打开小红书创作中心",
      },
    },
    shareLink: "系统分享链接",
  },
  en: {
    brief: "Share brief",
    story: "Share story",
    close: "Close sharing",
    link: "Share link",
    copy: "Copy link",
    copied: "Copied",
    more: "More options",
    manual: "Select the link above to copy it manually.",
    failed: "Sharing is unavailable. Copy the link instead.",
    open: "Open shared link",
    save: "Save image",
    native: "Share card",
    loading: "Creating your card…",
    unavailable: "Image unavailable. You can still share the link.",
    via: "Share via",
    qr: "Includes a QR link",
    post: "Copy text and link",
    postCopied: "Text and link copied",
    appCopied: "Link copied",
    appManual: "Copy the link below first",
    apps: {
      Instagram: {
        hint: "Paste it in an Instagram message or add a Link sticker to your Story and paste the URL.",
        open: "Open Instagram DMs",
      },
      TikTok: {
        hint: "Paste into a TikTok message, or save the card and paste the caption into a photo post.",
        open: "Open TikTok DMs",
      },
      RedNote: {
        hint: "Save the card above, upload it to a RedNote photo post and paste the caption.",
        open: "Open RedNote Creator Center",
      },
    },
    shareLink: "Share link",
  },
};

function ShareIcon({ name, size = 17 }) {
  const paths = {
    share:
      "M12 15V3m-4.5 4.5L12 3l4.5 4.5M7 10H5a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7a2 2 0 0 0-2-2h-2",
    close: "m6 6 12 12M6 18 18 6",
    copy: "M9 8h10a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2v-9a2 2 0 0 1 2-2ZM16 5V4a1 1 0 0 0-1-1H4a1 1 0 0 0-1 1v11a1 1 0 0 0 1 1",
    copied: "m5 12 4 4 10-10",
    arrow: "M6 18 18 6M6 6h12v12",
    save: "M12 3v12m-5-5 5 5 5-5M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4",
  };
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={paths[name]} />
    </svg>
  );
}

function PlatformIcon({ name }) {
  const marks = {
    X: (
      <path
        d="M3 3h5.6l12.5 18h-5.6L3 3ZM3 21l7.5-8.6M13.4 9.8 19.4 3"
        stroke="currentColor"
        fill="none"
        strokeWidth="1.45"
      />
    ),
    LinkedIn: (
      <path
        fillRule="evenodd"
        d="M4 2h16a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2ZM5 9.5h3V19H5zM6.5 4.8a1.7 1.7 0 1 0 0 3.4 1.7 1.7 0 1 0 0-3.4ZM10 9.5V19h3v-5c0-2.7 3.5-2.9 3.5 0v5h3v-5.8c0-4.8-5-4.8-6.6-2.5V9.5z"
      />
    ),
    Facebook: (
      <path d="M22 12a10 10 0 1 0-11.6 9.87V15H7.9v-3h2.5V9.7c0-2.56 1.53-4 3.88-4 1.13 0 2.32.2 2.32.2v2.52h-1.3c-1.27 0-1.66.79-1.66 1.6V12h2.84L16 15h-2.36v6.87A10 10 0 0 0 22 12Z" />
    ),
    TikTok: (
      <path d="M13 2h3.5a5.3 5.3 0 0 0 5.1 5.2v3.6a9 9 0 0 1-5.1-1.7v6.6a6.5 6.5 0 1 1-6.5-6.5l1.1.1V13a3 3 0 1 0 1.9 2.8Z" />
    ),
    RedNote: (
      <g
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <rect x="2.5" y="2.5" width="19" height="19" rx="5" />
        <path d="M6.5 8h7M6.5 12h6M6.5 16h4M14 17l1-3 3-3 1 1-3 3z" />
      </g>
    ),
    Instagram: (
      <>
        <g fill="none" stroke="currentColor" strokeWidth="2">
          <rect x="3" y="3" width="18" height="18" rx="5" />
          <circle cx="12" cy="12" r="4.2" />
        </g>
        <circle cx="17.5" cy="6.7" r="1.2" />
      </>
    ),
  };
  return (
    <svg
      width="21"
      height="21"
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
    >
      {marks[name]}
    </svg>
  );
}

function ShareDialog({ report, lang, number, onClose }) {
  const [card] = useState(() => shareCard(report, lang, number));
  const [image, setImage] = useState(null);
  const dialog = useRef(null);
  const link = useRef(null);
  const titleId = useId();
  const [status, setStatus] = useState("");
  const [app, setApp] = useState(null);
  const copiedLink = status === "copied";
  const labels = copy[card.lang];
  const { title, caption, url, path } = card;
  const post = shareText(card, "post");
  const canShare = typeof navigator.share === "function";

  useEffect(() => {
    dialog.current.showModal();
    let closed = false;
    let src;
    // Prepare the file before the user taps Share so Web Share has a fresh gesture.
    import("../lib/shareImage")
      .then(async ({ default: draw }) => {
        if (closed) return;
        const file = await draw(card);
        if (closed) return;
        src = URL.createObjectURL(file);
        const files = [file];
        const payload = { files, title: card.title, text: post };
        const canSend =
          navigator.canShare?.({ files }) && navigator.canShare(payload);
        setImage({ src, file, payload: canSend ? payload : null });
      })
      .catch(() => {
        if (!closed) setImage({ error: true });
      });
    return () => {
      closed = true;
      if (src) URL.revokeObjectURL(src);
    };
  }, [card, post]);

  async function copyText(kind, destination = null) {
    if (destination && destination === app) {
      setApp(null);
      return;
    }
    setApp(destination);
    setStatus("");
    try {
      await navigator.clipboard.writeText(shareText(card, kind));
      setStatus(kind === "post" ? "postCopied" : "copied");
    } catch {
      link.current?.focus();
      link.current?.select();
      setStatus("manual");
    }
  }

  async function share(linkOnly = false) {
    try {
      await navigator.share(
        linkOnly ? { url } : image?.payload || { title, text: caption, url },
      );
      dialog.current?.close();
    } catch (error) {
      if (error.name !== "AbortError") {
        setApp(null);
        setStatus("failed");
      }
    }
  }

  return (
    <dialog
      className="share-dialog"
      ref={dialog}
      onClose={onClose}
      aria-labelledby={titleId}
      onClick={(event) => {
        if (event.target === dialog.current) dialog.current.close();
      }}
    >
      <div className="share-content">
        <div className="share-heading">
          <h2 id={titleId}>{labels[card.number ? "story" : "brief"]}</h2>
          <button
            type="button"
            aria-label={labels.close}
            onClick={() => dialog.current.close()}
          >
            <ShareIcon name="close" size={20} />
          </button>
        </div>
        {image?.src ? (
          <a
            className="share-preview"
            href={import.meta.env.BASE_URL + path}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={labels.open + " · " + title}
          >
            <img
              width="1200"
              height="754"
              src={image.src}
              alt={title + " · " + labels.qr}
            />
          </a>
        ) : (
          <div className="share-placeholder" role="status">
            {image?.error ? labels.unavailable : labels.loading}
          </div>
        )}
        <div className="share-card-actions">
          {image?.src && (
            <a href={image.src} download={image.file.name}>
              <ShareIcon name="save" />
              {labels.save}
            </a>
          )}
          {canShare && (
            <button
              className="share-native"
              type="button"
              onClick={() => share()}
            >
              <ShareIcon name="share" />
              {image?.payload ? labels.native : labels.more}
            </button>
          )}
        </div>
        <div className="share-via">
          <span>{labels.via}</span>
          <button type="button" onClick={() => copyText("post")}>
            <ShareIcon
              name={status === "postCopied" ? "copied" : "copy"}
              size={14}
            />
            {labels[status === "postCopied" ? "postCopied" : "post"]}
          </button>
        </div>
        <div
          className="share-destinations"
          role="group"
          aria-label={labels.via}
        >
          {shareDestinations(card).map(({ name, href }) => (
            <a key={name} href={href} target="_blank" rel="noopener noreferrer">
              <PlatformIcon name={name} />
              {name}
            </a>
          ))}
          {appDestinations.map((destination) => (
            <button
              key={destination.name}
              type="button"
              title={destination.copy === "link" ? labels.copy : labels.post}
              aria-expanded={app === destination}
              onClick={() => copyText(destination.copy, destination)}
            >
              <PlatformIcon name={destination.name} />
              {labels.apps[destination.name].name || destination.name}
            </button>
          ))}
        </div>
        {app && (
          <div className="share-app">
            <p role="status">
              <strong>
                {status === "manual"
                  ? labels.appManual
                  : status === "copied"
                    ? labels.appCopied
                    : labels[status]}
              </strong>
              {labels.apps[app.name].hint}
            </p>
            <div>
              <a href={app.href} target="_blank" rel="noopener noreferrer">
                {labels.apps[app.name].open}{" "}
                <ShareIcon name="arrow" size={13} />
              </a>
              {canShare && (
                <button type="button" onClick={() => share(true)}>
                  <ShareIcon name="share" size={14} />
                  {labels.shareLink}
                </button>
              )}
            </div>
          </div>
        )}
        <div className="share-link">
          <input
            ref={link}
            readOnly
            aria-label={labels.link}
            value={url}
            onFocus={(event) => event.currentTarget.select()}
          />
          <button type="button" onClick={() => copyText("link")}>
            <ShareIcon name={copiedLink ? "copied" : "copy"} />
            {labels[copiedLink ? "copied" : "copy"]}
          </button>
        </div>
        <span
          role="status"
          className={
            ["failed", "manual"].includes(status) ? "share-message" : "sr-only"
          }
        >
          {!app && labels[status]}
        </span>
      </div>
    </dialog>
  );
}

export default function ShareButton({ report, lang, number }) {
  const [open, setOpen] = useState(false);
  const label = copy[lang][number ? "story" : "brief"];
  return (
    <>
      <button
        className={"share-button " + (number ? "share-story" : "share-brief")}
        aria-label={number ? label + " " + number : label}
        title={label}
        aria-haspopup="dialog"
        type="button"
        onClick={() => setOpen(true)}
      >
        <ShareIcon name="share" />
        {!number && label}
      </button>
      {open && (
        <ShareDialog
          report={report}
          lang={lang}
          number={number}
          onClose={() => setOpen(false)}
        />
      )}
    </>
  );
}
