import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";
import { FaArrowLeft, FaBuilding, FaCalendarAlt, FaMapMarkerAlt } from "react-icons/fa";
import { urlFor } from "@/sanity/lib/image";

/* ------------------------------------------------------------------ */
/* الأنواع (نفس شكل HOME_AREAS_PROJECTS_QUERY)                          */
/* ------------------------------------------------------------------ */
export type TickerProject = {
  _id: string;
  title: string;
  slug: string;
  unitCategories?: string[];
  mainImage?: { asset?: unknown; alt?: string } | null;
  startingPrice?: number | null;
  priceDisplay?: string | null;
  deliveryStatus?: string | null;
  developer?: string | null;
};

export type TickerArea = {
  _id: string;
  name: string;
  nameEn?: string;
  slug: string;
  tagline?: string;
  projects: TickerProject[];
};

const CATEGORY_LABELS: Record<string, string> = {
  residential: "سكني",
  administrative: "إداري",
  medical: "طبي",
  commercial: "تجاري",
  coastal: "ساحلي",
};

/* أقل عدد كروت في النسخة الواحدة من الشريط عشان الحركة تبان متصلة */
const MIN_PER_LOOP = 6;

const vars = (o: Record<string, string | number>) => o as CSSProperties;

function priceText(p: TickerProject) {
  if (p.priceDisplay) return p.priceDisplay;
  if (typeof p.startingPrice === "number") return `تبدأ من ${p.startingPrice.toLocaleString("en-US")} ج.م`;
  return "اطلب الأسعار";
}

function ProjectCard({ p, areaName, hidden }: { p: TickerProject; areaName: string; hidden?: boolean }) {
  const img = p.mainImage?.asset
    ? urlFor(p.mainImage).width(640).height(420).fit("crop").auto("format").quality(70).url()
    : null;
  const cats = (p.unitCategories || []).map((c) => CATEGORY_LABELS[c]).filter(Boolean).slice(0, 2);

  return (
    <li className="wj-tk-item" aria-hidden={hidden || undefined}>
      <Link
        href={`/projects/${p.slug}`}
        className="wj-tk-card"
        title={`${p.title} - ${areaName}`}
        tabIndex={hidden ? -1 : undefined}
      >
        <span className="wj-tk-media">
          {img ? (
            <Image
              src={img}
              alt={p.mainImage?.alt || `${p.title} - ${areaName}`}
              fill
              sizes="300px"
              className="wj-tk-img"
            />
          ) : (
            <span className="wj-tk-ph" aria-hidden="true">
              <FaBuilding />
            </span>
          )}
          {cats.length > 0 && (
            <span className="wj-tk-cats">
              {cats.map((c) => (
                <span key={c}>{c}</span>
              ))}
            </span>
          )}
        </span>
        <span className="wj-tk-body">
          <strong className="wj-tk-title">{p.title}</strong>
          {p.developer && <span className="wj-tk-dev">{p.developer}</span>}
          <span className="wj-tk-meta">
            <span className="wj-tk-price">{priceText(p)}</span>
            {p.deliveryStatus && (
              <span className="wj-tk-del">
                <FaCalendarAlt aria-hidden="true" focusable="false" />
                {p.deliveryStatus}
              </span>
            )}
          </span>
        </span>
      </Link>
    </li>
  );
}

function AreaTicker({ area, index }: { area: TickerArea; index: number }) {
  const headingId = `wj-tk-h-${area.slug}`;
  const base = area.projects;
  const repeat = Math.max(1, Math.ceil(MIN_PER_LOOP / Math.max(base.length, 1)));
  const loop = Array.from({ length: repeat }, () => base).flat();

  return (
    <section className="wj-tk-sec" aria-labelledby={headingId} data-alt={index % 2 === 1 || undefined}>
      <div className="wj-tk-in">
        <header className="wj-tk-head">
          <div>
            <p className="wj-tk-eyebrow">
              <FaMapMarkerAlt aria-hidden="true" focusable="false" />
              {area.nameEn || "NEW CITY"}
            </p>
            <h2 id={headingId} className="wj-tk-h2">
              مشاريع <span className="wj-tk-gold">{area.name}</span>
            </h2>
            {area.tagline && <p className="wj-tk-tag">{area.tagline}</p>}
          </div>
          <Link
            href={`/areas/${area.slug}`}
            className="wj-tk-all"
            title={`مشاريع وكمبوندات ${area.name}`}
          >
            كل مشاريع {area.name}
            <span className="wj-tk-count">{base.length}</span>
            <FaArrowLeft aria-hidden="true" focusable="false" />
          </Link>
        </header>
      </div>

      {base.length > 0 ? (
        <div className="wj-tk-band">
          <span className="wj-tk-badge" aria-hidden="true">
            <i />
            أحدث المشاريع
          </span>
          <div className="wj-tk-viewport">
            <ul
              className="wj-tk-track"
              style={vars({ "--dur": `${Math.max(loop.length * 6, 24)}s` })}
              aria-label={`أحدث مشاريع ${area.name}`}
            >
              {loop.map((p, i) => (
                <ProjectCard key={`a-${p._id}-${i}`} p={p} areaName={area.name} hidden={i >= base.length} />
              ))}
              {loop.map((p, i) => (
                <ProjectCard key={`b-${p._id}-${i}`} p={p} areaName={area.name} hidden />
              ))}
            </ul>
          </div>
        </div>
      ) : (
        <div className="wj-tk-in">
          <div className="wj-tk-empty">
            <p>مشاريع {area.name} بتتضاف قريباً — اسأل مستشارنا عن الطروحات الجديدة.</p>
            <Link href="/contact" className="wj-tk-all" title="تواصل مع مستشار عقاري">
              تواصل معنا
              <FaArrowLeft aria-hidden="true" focusable="false" />
            </Link>
          </div>
        </div>
      )}
    </section>
  );
}

export default function CityProjectsTicker({ areas }: { areas: TickerArea[] }) {
  if (!areas.length) return null;

  /* المدن اللي فيها مشاريع الأول */
  const sorted = [...areas].sort((a, b) => b.projects.length - a.projects.length);

  return (
    <div className="wj-tk" dir="rtl">
      <style>{css}</style>
      <div className="wj-tk-in wj-tk-intro">
        <p className="wj-tk-eyebrow">EGYPT NEW CITIES</p>
        <h2 className="wj-tk-h2 wj-tk-h2-lg">
          المدن الجديدة <span className="wj-tk-gold">ومشروعاتها</span>
        </h2>
        <p className="wj-tk-tag">تصفّح أحدث المشروعات في كل مدينة، واضغط على أي مشروع لتفاصيله وأسعاره.</p>
      </div>
      {sorted.map((a, i) => (
        <AreaTicker key={a._id} area={a} index={i} />
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* الستايل — الشريط متحرك بـ CSS بس (من غير JavaScript)                */
/* ------------------------------------------------------------------ */
const css = `
.wj-tk{--gold:#d4a63c;--gold-light:#f2d48a;--muted:#b4b4bd;background:#0b0d10;color:#fff;padding:72px 0 24px;
  font-family:var(--font-cairo),system-ui,sans-serif}
.wj-tk-in{width:100%;max-width:1360px;margin:0 auto;padding:0 clamp(16px,3vw,32px)}
.wj-tk-intro{text-align:center;margin-bottom:28px}
.wj-tk-eyebrow{display:inline-flex;align-items:center;gap:8px;margin:0 0 8px;color:var(--gold-light);font-size:.78rem;
  font-weight:700;letter-spacing:.28em;text-transform:uppercase}
.wj-tk-h2{margin:0;font-size:clamp(1.45rem,2.6vw,2.1rem);font-weight:800;line-height:1.35}
.wj-tk-h2-lg{font-size:clamp(1.8rem,3.6vw,2.8rem)}
.wj-tk-gold{background:linear-gradient(100deg,#b8892a 0%,#f2d48a 45%,#d4a63c 70%,#f7e3a8 100%);
  -webkit-background-clip:text;background-clip:text;color:transparent}
.wj-tk-tag{margin:8px 0 0;color:var(--muted);font-size:.98rem;line-height:1.8}

.wj-tk-sec{padding:40px 0 44px;border-top:1px solid rgba(212,166,60,.14)}
.wj-tk-sec[data-alt]{background:linear-gradient(180deg,rgba(212,166,60,.04),transparent 70%)}
.wj-tk-head{display:flex;align-items:flex-end;justify-content:space-between;gap:16px;flex-wrap:wrap;margin-bottom:20px}
.wj-tk-all{display:inline-flex;align-items:center;gap:10px;padding:10px 18px;border-radius:12px;text-decoration:none;
  color:var(--gold-light);font-weight:700;font-size:.95rem;border:1px solid rgba(212,166,60,.45);background:rgba(212,166,60,.06);
  transition:background .2s,color .2s,transform .2s}
.wj-tk-all:hover{background:linear-gradient(135deg,#f2d48a,#d4a63c 55%,#b8892a);color:#1a1204;transform:translateY(-2px)}
.wj-tk-all:focus-visible,.wj-tk-card:focus-visible{outline:2px solid var(--gold-light);outline-offset:3px}
.wj-tk-count{display:inline-grid;place-items:center;min-width:24px;height:24px;padding:0 6px;border-radius:999px;
  background:rgba(0,0,0,.35);font-size:.78rem}

/* ---------- شريط الأخبار ---------- */
.wj-tk-band{position:relative;display:flex;align-items:stretch;border-block:1px solid rgba(212,166,60,.3);
  background:linear-gradient(180deg,rgba(24,20,10,.65),rgba(8,8,8,.7))}
.wj-tk-badge{position:relative;z-index:2;flex:none;display:flex;align-items:center;gap:10px;padding:0 22px;
  color:#1a1204;font-weight:800;font-size:.95rem;white-space:nowrap;
  background:linear-gradient(180deg,#f7dc96,#d4a63c 60%,#b8892a);box-shadow:-14px 0 24px -8px rgba(0,0,0,.8)}
.wj-tk-badge i{width:9px;height:9px;border-radius:50%;background:#b3261e;box-shadow:0 0 0 0 rgba(179,38,30,.7);
  animation:wj-tk-pulse 1.6s infinite}
@keyframes wj-tk-pulse{70%{box-shadow:0 0 0 9px rgba(179,38,30,0)}100%{box-shadow:0 0 0 0 rgba(179,38,30,0)}}
.wj-tk-viewport{position:relative;flex:1;min-width:0;overflow:hidden;padding:16px 0;
  -webkit-mask-image:linear-gradient(90deg,transparent,#000 6%,#000 94%,transparent);
  mask-image:linear-gradient(90deg,transparent,#000 6%,#000 94%,transparent)}
.wj-tk-track{list-style:none;margin:0;padding:0;display:flex;gap:16px;width:max-content;
  animation:wj-tk-run var(--dur,40s) linear infinite}
.wj-tk-band:hover .wj-tk-track,.wj-tk-track:focus-within{animation-play-state:paused}
/* RTL: المحتوى بيدخل من الشمال ويمشي يمين زي شريط الأخبار العربي */
@keyframes wj-tk-run{from{transform:translateX(0)}to{transform:translateX(calc(50% + 8px))}}
.wj-tk-item{flex:none;width:300px}

.wj-tk-card{display:flex;flex-direction:column;height:100%;border-radius:16px;overflow:hidden;text-decoration:none;color:inherit;
  border:1px solid rgba(212,166,60,.28);background:#11141a;transition:border-color .25s,transform .25s,box-shadow .25s}
.wj-tk-card:hover{border-color:var(--gold-light);transform:translateY(-3px);box-shadow:0 18px 34px -18px rgba(212,166,60,.55)}
.wj-tk-media{position:relative;display:block;aspect-ratio:16/10;background:#1a1d24;overflow:hidden}
.wj-tk-img{object-fit:cover;transition:transform .6s cubic-bezier(.22,1,.36,1)}
.wj-tk-card:hover .wj-tk-img{transform:scale(1.06)}
.wj-tk-ph{position:absolute;inset:0;display:grid;place-items:center;font-size:2.2rem;color:rgba(212,166,60,.5);
  background:radial-gradient(circle at 50% 40%,rgba(212,166,60,.16),transparent 70%)}
.wj-tk-cats{position:absolute;top:10px;inset-inline-start:10px;display:flex;gap:6px}
.wj-tk-cats span{padding:3px 10px;border-radius:999px;font-size:.72rem;font-weight:700;color:#1a1204;
  background:linear-gradient(135deg,#f2d48a,#d4a63c)}
.wj-tk-body{display:flex;flex-direction:column;gap:4px;padding:12px 14px 14px;flex:1}
.wj-tk-title{font-size:1rem;font-weight:800;line-height:1.5;display:-webkit-box;-webkit-line-clamp:1;-webkit-box-orient:vertical;overflow:hidden}
.wj-tk-dev{color:var(--muted);font-size:.82rem}
.wj-tk-meta{margin-top:auto;padding-top:6px;display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap}
.wj-tk-price{color:var(--gold-light);font-weight:800;font-size:.88rem}
.wj-tk-del{display:inline-flex;align-items:center;gap:5px;color:var(--muted);font-size:.76rem}

.wj-tk-empty{display:flex;align-items:center;justify-content:space-between;gap:14px;flex-wrap:wrap;padding:18px 20px;
  border-radius:16px;border:1px dashed rgba(212,166,60,.35);color:var(--muted)}
.wj-tk-empty p{margin:0}

@media (max-width:640px){
  .wj-tk-badge{padding:0 12px;font-size:.8rem}
  .wj-tk-item{width:250px}
}
/* اللي مقفل الحركة: الشريط يبقى سكرول عادي ومن غير النسخة المكررة */
@media (prefers-reduced-motion:reduce){
  .wj-tk-track{animation:none}
  .wj-tk-viewport{overflow-x:auto;-webkit-mask-image:none;mask-image:none}
  .wj-tk-item[aria-hidden="true"]{display:none}
  .wj-tk-badge i{animation:none}
}
`;
