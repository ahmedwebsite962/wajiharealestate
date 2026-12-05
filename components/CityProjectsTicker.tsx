import Link from "next/link";
import type { CSSProperties } from "react";
import { FaArrowLeft, FaBuilding, FaMapMarkerAlt } from "react-icons/fa";
import { urlFor } from "@/sanity/lib/image";
import "./city-ticker.css";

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
const MIN_PER_LOOP = 5;

const vars = (o: Record<string, string | number>) => o as CSSProperties;

function priceText(p: TickerProject) {
  if (p.priceDisplay) return p.priceDisplay;
  if (typeof p.startingPrice === "number") return `تبدأ من ${p.startingPrice.toLocaleString("en-US")} ج.م`;
  return "اطلب الأسعار";
}

function ProjectCard({ p, areaName, hidden }: { p: TickerProject; areaName: string; hidden?: boolean }) {
  /* صور الشريط بتتظبط من Sanity CDN مباشرة (3 مقاسات بس) بدل next/image،
     عشان الـ srcset بتاعه كان بيكبّر الـ HTML جداً مع تكرار الكروت */
  const src = (w: number) =>
    urlFor(p.mainImage!).width(w).height(Math.round(w * 0.625)).fit("crop").auto("format").quality(65).url();
  const hasImg = !!p.mainImage?.asset;
  const cats = (p.unitCategories || []).map((c) => CATEGORY_LABELS[c]).filter(Boolean).slice(0, 1);

  return (
    <li className="wj-tk-item" aria-hidden={hidden || undefined}>
      <Link
        href={`/projects/${p.slug}`}
        className="wj-tk-card"
        title={`${p.title} - ${areaName}`}
        tabIndex={hidden ? -1 : undefined}
      >
        <span className="wj-tk-media">
          {hasImg ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={src(480)}
              srcSet={`${src(320)} 320w, ${src(480)} 480w, ${src(640)} 640w`}
              sizes="(max-width: 640px) 250px, 300px"
              width={480}
              height={300}
              loading="lazy"
              decoding="async"
              /* النسخ المكررة للشريط جوه aria-hidden فقارئ الشاشة بيتجاهلها،
                 بس لازم alt برضه عشان أدوات السيو بتعتبر alt الفاضي خطأ */
              alt={p.mainImage?.alt || `${p.title} - ${areaName}`}
              className="wj-tk-img"
            />
          ) : (
            <span className="wj-tk-ph" aria-hidden="true">
              <FaBuilding />
            </span>
          )}
          {cats[0] && <span className="wj-tk-cat">{cats[0]}</span>}
        </span>
        <span className="wj-tk-body">
          <strong className="wj-tk-title">{p.title}</strong>
          {p.developer && <span className="wj-tk-dev">{p.developer}</span>}
          <span className="wj-tk-meta">
            <span className="wj-tk-price">{priceText(p)}</span>
            {p.deliveryStatus && <span className="wj-tk-del">{p.deliveryStatus}</span>}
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
