import { Fragment, type ReactNode } from "react";
import Image from "next/image";
import { urlFor } from "@/sanity/lib/image";

type PortableTextSpan = {
  _key?: string;
  _type?: string;
  text?: string;
  marks?: string[];
};

type PortableTextMarkDef = {
  _key: string;
  _type: string;
  href?: string;
  blank?: boolean;
};

export type PortableTextItem = {
  _key?: string;
  _type?: string;
  style?: string;
  listItem?: "bullet" | "number";
  level?: number;
  children?: PortableTextSpan[];
  markDefs?: PortableTextMarkDef[];
  asset?: { _ref?: string; _id?: string };
  alt?: string;
  caption?: string;
};

export type ContentMode = "richText" | "html" | "both";

/* ------------------------------------------------------------------ */
/* صور Sanity جوه كود الـ HTML: بنحوّل الصورة الأصلية (2400px / ~1MB)   */
/* لنسخة متصغّرة WebP/AVIF بمقاسات مختلفة (srcset) + تحميل lazy        */
/* ------------------------------------------------------------------ */
const SANITY_IMG = /^https:\/\/cdn\.sanity\.io\/images\/[^?#]+\.(?:jpe?g|png|webp|gif)$/i;
const SANITY_WIDTHS = [480, 800, 1200];

const sanitySized = (src: string, w: number, q = 70) => `${src}?w=${w}&q=${q}&fit=max&auto=format`;

export function optimizeHtmlImages(html: string): string {
  let first = true;
  return html.replace(/<img\b[^>]*>/gi, (tag) => {
    const m = tag.match(/\ssrc\s*=\s*(["'])(.*?)\1/i);
    if (!m || !SANITY_IMG.test(m[2])) return tag;
    const src = m[2];
    let out = tag.replace(m[0], ` src="${sanitySized(src, 800, 60)}"`);
    if (!/\ssrcset\s*=/i.test(out)) {
      const set = SANITY_WIDTHS.map((w) => `${sanitySized(src, w)} ${w}w`).join(", ");
      out = out.replace(/^<img\b/i, `<img srcset="${set}" sizes="(max-width: 900px) 94vw, 860px"`);
    }
    /* أول صورة ممكن تكون ظاهرة في أول الشاشة، الباقي lazy */
    if (!first && !/\sloading\s*=/i.test(out)) out = out.replace(/^<img\b/i, '<img loading="lazy"');
    if (!/\sdecoding\s*=/i.test(out)) out = out.replace(/^<img\b/i, '<img decoding="async"');
    first = false;
    return out;
  });
}

function renderSpan(
  span: PortableTextSpan,
  markDefs: PortableTextMarkDef[] = [],
  idx: number
): ReactNode {
  const raw = span.text ?? "";
  const lines = raw.split("\n");
  let node: ReactNode =
    lines.length > 1
      ? lines.map((line, i) => (
          <Fragment key={i}>
            {line}
            {i < lines.length - 1 && <br />}
          </Fragment>
        ))
      : raw;

  const marks = span.marks ?? [];
  for (const mark of marks) {
    if (mark === "strong") node = <strong>{node}</strong>;
    else if (mark === "em") node = <em>{node}</em>;
    else if (mark === "underline") node = <u>{node}</u>;
    else if (mark === "strike-through") node = <s>{node}</s>;
    else if (mark === "code") node = <code>{node}</code>;
    else {
      const def = markDefs.find((d) => d._key === mark);
      if (def && def._type === "link" && def.href) {
        const isExternal = /^https?:\/\//i.test(def.href);
        node = (
          <a
            href={def.href}
            target={isExternal || def.blank ? "_blank" : undefined}
            rel={isExternal || def.blank ? "noopener noreferrer" : undefined}
            title={raw.trim() || def.href}
          >
            {node}
          </a>
        );
      }
    }
  }

  return <Fragment key={span._key || idx}>{node}</Fragment>;
}

function renderChildren(block: PortableTextItem): ReactNode {
  if (!Array.isArray(block.children)) return null;
  return block.children.map((span, i) => renderSpan(span, block.markDefs, i));
}

function hasText(block: PortableTextItem): boolean {
  if (!Array.isArray(block.children)) return false;
  return block.children.some((c) => (c.text || "").trim().length > 0);
}

export default function RichText({
  value,
  html,
  mode = "richText",
}: {
  value?: PortableTextItem[] | null;
  html?: string | null;
  mode?: ContentMode;
}) {
  const showRich = mode !== "html" && Array.isArray(value) && value.length > 0;
  const showHtml = mode !== "richText" && Boolean(html && html.trim().length > 0);

  if (!showRich && !showHtml) return null;

  const elements: ReactNode[] = [];
  if (showRich && value) {
    let i = 0;
    while (i < value.length) {
      const item = value[i];

      if (item._type === "block" && (item.listItem === "bullet" || item.listItem === "number")) {
        const listType = item.listItem;
        const listItems: PortableTextItem[] = [];

        while (
          i < value.length &&
          value[i]._type === "block" &&
          value[i].listItem === listType
        ) {
          if (hasText(value[i])) listItems.push(value[i]);
          i++;
        }

        if (listItems.length > 0) {
          const listKey = `list-${listItems[0]._key || i}`;
          const ListTag = listType === "number" ? "ol" : "ul";
          elements.push(
            <ListTag key={listKey} className={listType === "number" ? "wj-rt-ol" : "wj-rt-ul"}>
              {listItems.map((li, idx) => (
                <li key={li._key || idx} data-level={li.level && li.level > 1 ? li.level : undefined}>
                  <span>{renderChildren(li)}</span>
                </li>
              ))}
            </ListTag>
          );
        }
        continue;
      }

      if (item._type === "image" && item.asset) {
        const imgUrl = urlFor(item).width(1200).auto("format").quality(80).url();
        const altText = item.alt || item.caption || "صورة توضيحية للمشروع";
        elements.push(
          <figure key={item._key || i} className="wj-rt-fig">
            <div className="wj-rt-img-wrap">
              <Image
                src={imgUrl}
                alt={altText}
                title={altText}
                width={1200}
                height={700}
                sizes="(max-width:768px) 94vw, 900px"
                className="wj-rt-img"
              />
            </div>
            {item.caption && <figcaption>{item.caption}</figcaption>}
          </figure>
        );
        i++;
        continue;
      }

      if (item._type === "block" && hasText(item)) {
        const key = item._key || String(i);
        const content = renderChildren(item);

        switch (item.style) {
          case "h1":
          case "h2":
            elements.push(<h2 key={key} className="wj-rt-h2">{content}</h2>);
            break;
          case "h3":
            elements.push(<h3 key={key} className="wj-rt-h3">{content}</h3>);
            break;
          case "h4":
          case "h5":
          case "h6":
            elements.push(<h4 key={key} className="wj-rt-h4">{content}</h4>);
            break;
          case "blockquote":
            elements.push(<blockquote key={key} className="wj-rt-quote">{content}</blockquote>);
            break;
          default:
            elements.push(<p key={key} className="wj-rt-p">{content}</p>);
        }
      }

      i++;
    }
  }

  return (
    <div className="wj-rt" dir="rtl">
      <style>{css}</style>
      {showRich && elements}
      {showHtml && html && (
        <div
          className="wj-rt-html"
          dangerouslySetInnerHTML={{ __html: optimizeHtmlImages(html) }}
        />
      )}
    </div>
  );
}

const css = `
.wj-rt{color:#dcdce4;font-size:1.02rem;line-height:2;font-family:var(--font-cairo),system-ui,sans-serif}
/* قوالب المقالات (prj-*) فيها grids بتتمدد مع أعرض نص وتطلّع الصفحة برّه شاشة الموبايل */
.wj-rt-html{overflow-wrap:break-word}
.wj-rt-html :is(.prj-art,.prj-hero,.prj-toc,.prj-sec,.prj-panel,.prj-prose,.prj-faqs,.prj-pc-list,.prj-loc-list,.prj-callout,.prj-box-pros,.prj-box-notes)>*{min-width:0}
.wj-rt-p,.wj-rt-html p{margin:0 0 16px}
.wj-rt-p:last-child,.wj-rt-html p:last-child{margin-bottom:0}

/* العناوين */
.wj-rt-h2,.wj-rt-html h2{position:relative;margin:30px 0 14px;padding-inline-start:14px;
  font-size:clamp(1.32rem,2.3vw,1.7rem);font-weight:800;line-height:1.4;color:#f2d48a}
.wj-rt-h2::before,.wj-rt-html h2::before{content:"";position:absolute;inset-inline-start:0;top:.25em;bottom:.25em;width:4px;border-radius:4px;
  background:linear-gradient(180deg,#f7dc96,#b8892a)}
.wj-rt-h3,.wj-rt-html h3{margin:24px 0 12px;font-size:clamp(1.16rem,1.9vw,1.42rem);font-weight:800;line-height:1.45;color:#f2d48a}
.wj-rt-h4,.wj-rt-html h4{margin:20px 0 10px;font-size:1.1rem;font-weight:800;line-height:1.5;color:#fff}

/* النصوص والروابط */
.wj-rt strong,.wj-rt-html b{color:#fff;font-weight:800}
.wj-rt em{color:#f2d48a;font-style:italic}
.wj-rt u{text-decoration-color:rgba(242,212,138,.65);text-underline-offset:4px}
.wj-rt code{padding:2px 8px;border-radius:6px;font-size:.9em;color:#f2d48a;
  background:rgba(212,166,60,.14);border:1px solid rgba(212,166,60,.3)}
.wj-rt a{color:#f2d48a;font-weight:700;text-decoration:underline;text-underline-offset:4px;
  text-decoration-color:rgba(242,212,138,.5);transition:color .2s}
.wj-rt a:hover{color:#fff}

/* القوائم المنقطة */
.wj-rt-ul,.wj-rt-html ul{list-style:none;margin:0 0 20px;padding:0;display:grid;gap:11px}
.wj-rt-ul>li,.wj-rt-html ul>li{position:relative;padding-inline-start:22px;color:#e4e4ec;line-height:1.9}
.wj-rt-ul>li::before,.wj-rt-html ul>li::before{content:"";position:absolute;inset-inline-start:0;top:.72em;width:8px;height:8px;border-radius:50%;
  background:linear-gradient(145deg,#f7dc96,#d4a63c);box-shadow:0 0 10px rgba(212,166,60,.65)}
.wj-rt-ul>li[data-level="2"],.wj-rt-ol>li[data-level="2"]{margin-inline-start:24px}
.wj-rt-ul>li[data-level="3"],.wj-rt-ol>li[data-level="3"]{margin-inline-start:48px}

/* القوائم المرقمة */
.wj-rt-ol,.wj-rt-html ol{list-style:none;counter-reset:wj-ol;margin:0 0 20px;padding:0;display:grid;gap:12px}
.wj-rt-ol>li,.wj-rt-html ol>li{position:relative;counter-increment:wj-ol;padding-inline-start:38px;color:#e4e4ec;line-height:1.9}
.wj-rt-ol>li::before,.wj-rt-html ol>li::before{content:counter(wj-ol);position:absolute;inset-inline-start:0;top:.22em;
  width:26px;height:26px;border-radius:8px;display:grid;place-items:center;
  font-size:.82rem;font-weight:900;color:#1a1204;
  background:linear-gradient(145deg,#f7dc96,#d4a63c);box-shadow:0 2px 0 #7a5d1b}

/* الاقتباس */
.wj-rt-quote,.wj-rt-html blockquote{margin:20px 0;padding:16px 20px;border-radius:14px;
  border-inline-start:4px solid #d4a63c;background:rgba(212,166,60,.08);
  color:#f2d48a;font-weight:600;line-height:1.9}

/* الصور والفيديوهات والجداول داخل كود HTML */
.wj-rt-fig{margin:24px 0}
.wj-rt-img-wrap{overflow:hidden;border-radius:18px;border:1px solid rgba(212,166,60,.3)}
.wj-rt-img,.wj-rt-html img{display:block;max-width:100%;height:auto;border-radius:18px;
  border:1px solid rgba(212,166,60,.3);margin:20px 0}
.wj-rt-img-wrap .wj-rt-img{margin:0;border:0;width:100%;object-fit:cover}
.wj-rt-fig figcaption{margin-top:8px;text-align:center;font-size:.84rem;color:#a8a8b3}

.wj-rt-html video,.wj-rt-html iframe{display:block;width:100%;max-height:540px;margin:22px 0;
  border-radius:18px;border:1px solid rgba(212,166,60,.38);background:#000}
.wj-rt-html hr{border:0;height:1px;margin:28px 0;background:linear-gradient(90deg,transparent,rgba(212,166,60,.45),transparent)}

.wj-rt-html table{width:100%;border-collapse:collapse;margin:22px 0;border-radius:14px;overflow:hidden;
  border:1px solid rgba(212,166,60,.32);background:rgba(10,12,16,.7)}
.wj-rt-html th{padding:12px 16px;text-align:right;font-weight:800;color:#1a1204;
  background:linear-gradient(180deg,#f7dc96,#d4a63c)}
.wj-rt-html td{padding:12px 16px;border-top:1px solid rgba(255,255,255,.08);color:#e4e4ec}
.wj-rt-html tr:nth-child(even) td{background:rgba(255,255,255,.02)}

/* إبقاء الصور صافية 100% ونقل الشريط التعريفي تحتها في مقالات المشاريع */
.wj-rt .wj-rt-html .m9c-frame,
.wj-rt .wj-rt-html .emc-frame-3d{
  display:flex !important;
  flex-direction:column !important;
  align-self:start !important;
  margin:0 !important;
}
.wj-rt .wj-rt-html .m9c-frame img,
.wj-rt .wj-rt-html .emc-frame-3d img{
  margin:0 !important;
  border:0 !important;
  border-radius:0 !important;
}
.wj-rt .wj-rt-html .m9c-cap,
.wj-rt .wj-rt-html .emc-frame-cap{
  position:relative !important;
  z-index:2 !important;
  inset:auto !important;
  border:0 !important;
  border-top:1px solid rgba(212,166,60,.28) !important;
  border-radius:0 !important;
  background:#0d1118 !important;
  -webkit-backdrop-filter:none !important;
  backdrop-filter:none !important;
  padding:11px 15px !important;
  display:flex !important;
  flex-direction:column !important;
  align-items:flex-start !important;
  gap:3px !important;
  line-height:1.5 !important;
}
.wj-rt .wj-rt-html .m9c-cap strong,
.wj-rt .wj-rt-html .emc-frame-cap strong{
  font-size:.86rem !important;
  line-height:1.45 !important;
  color:#f7de94 !important;
}
.wj-rt .wj-rt-html .m9c-cap span,
.wj-rt .wj-rt-html .emc-frame-cap span{
  font-size:.77rem !important;
  line-height:1.45 !important;
  color:#aeb6c7 !important;
}
`;