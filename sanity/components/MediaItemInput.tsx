"use client";

import { useState } from "react";
import type { ObjectInputProps } from "sanity";
import { dataset, projectId } from "@/sanity/env";

type MediaItemValue = {
  mediaType?: "image" | "video";
  alt?: string;
  image?: { asset?: { _ref?: string } };
  video?: { asset?: { _ref?: string } };
};

function buildImageUrl(ref?: string): string | null {
  if (!ref) return null;
  const match = /^image-([a-zA-Z0-9]+)-(\d+x\d+)-([a-zA-Z0-9]+)$/.exec(ref);
  if (!match) return null;
  return `https://cdn.sanity.io/images/${projectId}/${dataset}/${match[1]}-${match[2]}.${match[3]}`;
}

function buildFileUrl(ref?: string): string | null {
  if (!ref) return null;
  const match = /^file-([a-zA-Z0-9]+)-([a-zA-Z0-9]+)$/.exec(ref);
  if (!match) return null;
  return `https://cdn.sanity.io/files/${projectId}/${dataset}/${match[1]}.${match[2]}`;
}

export function MediaItemInput(props: ObjectInputProps) {
  const [copied, setCopied] = useState<"url" | "html" | null>(null);
  const val = (props.value || {}) as MediaItemValue;

  const isVideo = val.mediaType === "video";
  const url = isVideo
    ? buildFileUrl(val.video?.asset?._ref)
    : buildImageUrl(val.image?.asset?._ref);

  const safeAlt = (val.alt || "واجهة للتسويق العقاري").replace(/"/g, "&quot;");
  const htmlTag = url
    ? isVideo
      ? `<video src="${url}" controls playsinline preload="metadata"></video>`
      : `<img src="${url}" alt="${safeAlt}" title="${safeAlt}" loading="lazy" />`
    : "";

  const copyText = async (text: string, type: "url" | "html") => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
    }
    setCopied(type);
    setTimeout(() => setCopied(null), 2000);
  };

  return (
    <div style={{ display: "grid", gap: "14px" }}>
      {props.renderDefault(props)}

      {url && (
        <div
          dir="rtl"
          style={{
            padding: "14px",
            borderRadius: "12px",
            background: "#0f141c",
            border: "1px solid rgba(212, 166, 60, 0.55)",
            color: "#fff",
            display: "grid",
            gap: "10px",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: "8px",
              flexWrap: "wrap",
            }}
          >
            <strong style={{ color: "#f2d48a", fontSize: "13px" }}>
              {isVideo
                ? "رابط الفيديو الجاهز للاستخدام في HTML"
                : "رابط الصورة الجاهز للاستخدام في HTML"}
            </strong>

            <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
              <button
                type="button"
                onClick={() => copyText(url, "url")}
                style={{
                  padding: "7px 14px",
                  borderRadius: "8px",
                  border: "1px solid #f2d48a",
                  background: copied === "url" ? "#10b981" : "#d4a63c",
                  color: copied === "url" ? "#fff" : "#1a1204",
                  fontWeight: 700,
                  fontSize: "12px",
                  cursor: "pointer",
                }}
              >
                {copied === "url" ? "تم نسخ الرابط ✓" : "نسخ الرابط المباشر"}
              </button>

              <button
                type="button"
                onClick={() => copyText(htmlTag, "html")}
                style={{
                  padding: "7px 14px",
                  borderRadius: "8px",
                  border: "1px solid #38bdf8",
                  background: copied === "html" ? "#10b981" : "rgba(56, 189, 248, 0.16)",
                  color: "#fff",
                  fontWeight: 700,
                  fontSize: "12px",
                  cursor: "pointer",
                }}
              >
                {copied === "html"
                  ? "تم نسخ الكود ✓"
                  : isVideo
                  ? "نسخ كود <video>"
                  : "نسخ كود <img>"}
              </button>
            </div>
          </div>

          <input
            type="text"
            readOnly
            dir="ltr"
            value={url}
            onFocus={(e) => e.currentTarget.select()}
            style={{
              width: "100%",
              padding: "9px 10px",
              borderRadius: "8px",
              border: "1px solid rgba(255,255,255,0.16)",
              background: "#07090d",
              color: "#93c5fd",
              fontSize: "12px",
              fontFamily: "monospace",
              boxSizing: "border-box",
            }}
          />

          {isVideo && (
            <video
              src={url}
              controls
              preload="metadata"
              style={{
                width: "100%",
                maxHeight: "220px",
                borderRadius: "10px",
                background: "#000",
                border: "1px solid rgba(255,255,255,0.12)",
              }}
            />
          )}
        </div>
      )}
    </div>
  );
}