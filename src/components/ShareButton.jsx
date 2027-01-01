import { useEffect, useId, useRef, useState } from "react";
import { shareCard, shareDestinations } from "../lib/sharing";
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
    via: "分享链接到",
    qr: "图片含回站二维码",
    post: "复制文案和链接",
    postCopied: "文案和链接已复制",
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
    via: "Share link via",
    qr: "Includes a QR link",
    post: "Copy text and link",
    postCopied: "Text and link copied",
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

function ShareDialog({ report, lang, number, onClose }) {
  const [card] = useState(() => shareCard(report, lang, number));
  const [image, setImage] = useState(null);
  const dialog = useRef(null);
  const link = useRef(null);
  const titleId = useId();
  const [status, setStatus] = useState("");
  const labels = copy[card.lang];
  const { title, caption, url, path } = card;
  const post = caption + "\n" + url;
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

  async function copyText(withCaption) {
    try {
      await navigator.clipboard.writeText(withCaption ? post : url);
      setStatus(withCaption ? "postCopied" : "copied");
    } catch {
      link.current?.focus();
      link.current?.select();
      setStatus("manual");
    }
  }

  async function share() {
    setStatus("");
    try {
      await navigator.share(image?.payload || { title, text: caption, url });
      dialog.current?.close();
    } catch (error) {
      if (error.name !== "AbortError") setStatus("failed");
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
            <button className="share-native" type="button" onClick={share}>
              <ShareIcon name="share" />
              {image?.payload ? labels.native : labels.more}
            </button>
          )}
        </div>
        <div className="share-via">
          <span>{labels.via}</span>
          <button type="button" onClick={() => copyText(true)}>
            <ShareIcon
              name={status === "postCopied" ? "copied" : "copy"}
              size={14}
            />
            {labels[status === "postCopied" ? "postCopied" : "post"]}
          </button>
        </div>
        <div className="share-destinations">
          {shareDestinations(card).map(({ name, href }) => (
            <a key={name} href={href} target="_blank" rel="noopener noreferrer">
              {name}
              <ShareIcon name="arrow" size={14} />
            </a>
          ))}
        </div>
        <div className="share-link">
          <input
            ref={link}
            readOnly
            aria-label={labels.link}
            value={url}
            onFocus={(event) => event.currentTarget.select()}
          />
          <button type="button" onClick={() => copyText(false)}>
            <ShareIcon name={status === "copied" ? "copied" : "copy"} />
            {labels[status === "copied" ? "copied" : "copy"]}
          </button>
        </div>
        <span
          role="status"
          className={
            ["failed", "manual"].includes(status) ? "share-message" : "sr-only"
          }
        >
          {labels[status]}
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
