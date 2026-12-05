import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { FaArrowLeft, FaBuilding, FaMapMarkerAlt } from "react-icons/fa";
import { sanityClient } from "@/sanity/lib/client";
import { urlFor } from "@/sanity/lib/image";
import { AREA_BY_SLUG_QUERY } from "@/sanity/lib/queries";
import AreaProjectsGrid, { type AreaProjectCard } from "@/components/AreaProjectsGrid";
import RichText, { type ContentMode, type PortableTextItem } from "@/components/RichText";
import { SITE_URL } from "@/lib/site";

export const revalidate = 60;

const BRAND_NAME = "واجهة للتسويق العقاري | WAJIHA Real Estate";

type AreaData = {
  _id: string;
  name: string;
  nameEn?: string;
  slug: string;
  tagline?: string;
  coverImage?: { asset?: unknown; alt?: string };
  contentMode?: ContentMode;
  htmlContent?: string;
  description?: PortableTextItem[];
  seoTitle?: string;
  seoDescription?: string;
  projects?: Array<{
    _id: string;
    title: string;
    titleEn?: string;
    slug: string;
    unitCategories?: string[];
    mainImage?: { asset?: unknown; alt?: string };
    pricing?: AreaProjectCard["pricing"];
    developer?: { name: string; slug: string } | null;
  }>;
};

async function getArea(slug: string): Promise<AreaData | null> {
  return sanityClient.fetch<AreaData | null>(
    AREA_BY_SLUG_QUERY,
    { slug },
    { next: { revalidate: 60 } }
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const area = await getArea(slug);

  if (!area) {
    return {
      title: "المنطقة غير موجودة | واجهة للتسويق العقاري",
      robots: { index: false, follow: false },
    };
  }

  const pageUrl = `${SITE_URL}/areas/${area.slug}`;
  const title =
    area.seoTitle ||
    `مشاريع وكمبوندات ${area.name}${area.nameEn ? ` (${area.nameEn})` : ""} | واجهة للتسويق العقاري`;
  const description =
    area.seoDescription ||
    `استكشف أحدث المشاريع السكنية والتجارية والإدارية والطبية في ${area.name} بأسعار المطور الرسمية وعمولة 0% على المشتري عبر واجهة للتسويق العقاري.`;

  return {
    metadataBase: new URL(SITE_URL),
    title,
    description,
    keywords: [
      `مشاريع ${area.name}`,
      `كمبوندات ${area.name}`,
      `أسعار شقق وفيلات ${area.name}`,
      area.nameEn || area.name,
      "واجهة للتسويق العقاري",
    ],
    authors: [{ name: BRAND_NAME, url: SITE_URL }],
    publisher: BRAND_NAME,
    robots: { index: true, follow: true },
    alternates: { canonical: pageUrl },
    openGraph: {
      title,
      description,
      url: pageUrl,
      siteName: BRAND_NAME,
      locale: "ar_EG",
      type: "website",
    },
  };
}

export default async function AreaDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const area = await getArea(slug);

  if (!area) {
    notFound();
  }

  const coverUrl = area.coverImage?.asset
    ? urlFor(area.coverImage).width(1920).height(900).auto("format").quality(85).url()
    : null;

  const projects: AreaProjectCard[] = (area.projects || []).map((p) => ({
    _id: p._id,
    title: p.title,
    titleEn: p.titleEn,
    slug: p.slug,
    unitCategories: p.unitCategories,
    imageUrl: p.mainImage?.asset
      ? urlFor(p.mainImage).width(800).height(520).auto("format").quality(80).url()
      : null,
    imageAlt: p.mainImage?.alt || `صورة ${p.title} في ${area.name}`,
    pricing: p.pricing,
    developer: p.developer,
  }));

  const mode: ContentMode = area.contentMode || "richText";
  const hasArticle =
    (mode !== "html" && Boolean(area.description && area.description.length > 0)) ||
    (mode !== "richText" && Boolean(area.htmlContent && area.htmlContent.trim().length > 0));

  const pageUrl = `${SITE_URL}/areas/${area.slug}`;
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": `${pageUrl}#webpage`,
        url: pageUrl,
        name: `مشاريع ${area.name} | واجهة للتسويق العقاري`,
        inLanguage: "ar",
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "الرئيسية", item: SITE_URL },
          { "@type": "ListItem", position: 2, name: "المناطق", item: `${SITE_URL}/areas` },
          { "@type": "ListItem", position: 3, name: area.name, item: pageUrl },
        ],
      },
      {
        "@type": "ItemList",
        name: `قائمة مشاريع ${area.name}`,
        itemListElement: projects.map((p, i) => ({
          "@type": "ListItem",
          position: i + 1,
          name: p.title,
          url: `${SITE_URL}/projects/${p.slug}`,
        })),
      },
    ],
  };

  return (
    <main className="wj-ar" dir="rtl">
      <style>{css}</style>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />

      {/* هيرو المنطقة */}
      <section className="wj-ar-hero" aria-labelledby="wj-ar-h1">
        {coverUrl && (
          <Image
            src={coverUrl}
            alt={area.coverImage?.alt || `صورة مدينة ${area.name}`}
            title={`مشاريع ${area.name}`}
            fill
            preload
            sizes="100vw"
            quality={60}
            className="wj-ar-bg"
          />
        )}
        <div className="wj-ar-overlay" aria-hidden="true" />

        <div className="wj-ar-in">
          <nav className="wj-ar-bread" aria-label="مسار التنقل">
            <Link href="/" title="الصفحة الرئيسية - واجهة للتسويق العقاري">
              الرئيسية
            </Link>
            <span aria-hidden="true">/</span>
            <Link href="/areas" title="تصفح جميع المناطق والمدن الجديدة">
              المناطق
            </Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page">{area.name}</span>
          </nav>

          <div className="wj-ar-hero-content">
            <p className="wj-ar-eyebrow">
              <FaMapMarkerAlt aria-hidden="true" />
              <span>{area.nameEn || "EGYPT NEW CITIES"}</span>
            </p>
            <h1 id="wj-ar-h1" className="wj-ar-h1">
              مشاريع وكمبوندات <span className="wj-ar-gold">{area.name}</span>
            </h1>
            {area.tagline && <p className="wj-ar-lead">{area.tagline}</p>}

            <div className="wj-ar-meta">
              <span>
                <FaBuilding aria-hidden="true" />
                <strong>{projects.length}</strong> مشروع متاح حالياً
              </span>
              <Link
                href="/areas"
                className="wj-ar-back"
                title="تصفح باقي المناطق والمدن الجديدة"
              >
                <span>تصفح كل المناطق</span>
                <FaArrowLeft aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* كروت مشاريع المنطقة */}
      <section className="wj-ar-sec" aria-labelledby="wj-ar-list-title">
        <div className="wj-ar-in">
          <h2 id="wj-ar-list-title" className="wj-ar-h2">
            أحدث المشروعات في <span className="wj-ar-gold">{area.name}</span>
          </h2>
          <AreaProjectsGrid areaName={area.name} projects={projects} />
        </div>
      </section>

      {/* المقال التعريفي للمنطقة (عادي أو HTML أو الاثنين) */}
      {hasArticle && (
        <section className="wj-ar-article-sec" aria-labelledby="wj-ar-about-title">
          <div className="wj-ar-in">
            <article className="wj-ar-article">
              <h2 id="wj-ar-about-title">
                دليل الاستثمار والسكن في <span className="wj-ar-gold">{area.name}</span>
              </h2>
              <RichText
                value={area.description}
                html={area.htmlContent}
                mode={mode}
              />
            </article>
          </div>
        </section>
      )}
    </main>
  );
}

const css = `
.wj-ar{--gold:#d4a63c;--gold-light:#f2d48a;--silver:#e8e8ee;--muted:#b4b4bd;
  min-height:100vh;background:#0b0d10;color:#fff;font-family:var(--font-cairo),system-ui,sans-serif}
.wj-ar-in{position:relative;z-index:2;max-width:1360px;margin:0 auto;padding:0 clamp(16px,3vw,32px);width:100%}
.wj-ar-gold{background:linear-gradient(100deg,#b8892a,#f2d48a 45%,#d4a63c 70%,#f7e3a8);
  -webkit-background-clip:text;background-clip:text;color:transparent}

.wj-ar-hero{position:relative;isolation:isolate;overflow:hidden;
  min-height:clamp(380px,52vh,540px);display:flex;align-items:flex-end;
  padding:clamp(112px,13vw,148px) 0 clamp(44px,5.5vw,68px);
  background:radial-gradient(60% 55% at 50% 0%,rgba(212,166,60,.18),transparent 70%),#0b0d10;
  border-bottom:1px solid rgba(212,166,60,.28)}
.wj-ar-bg{object-fit:cover;object-position:center;opacity:1;z-index:0;
  filter:brightness(1.06) contrast(1.04) saturate(1.08)}
.wj-ar-overlay{position:absolute;inset:0;z-index:1;pointer-events:none;
  background:
    linear-gradient(270deg,rgba(11,13,16,.84) 0%,rgba(11,13,16,.52) 48%,rgba(11,13,16,.12) 100%),
    linear-gradient(180deg,rgba(11,13,16,.42) 0%,rgba(11,13,16,.08) 45%,rgba(11,13,16,.94) 100%)}

.wj-ar-bread{display:inline-flex;align-items:center;gap:10px;margin-bottom:18px;font-size:.86rem;color:var(--silver);
  padding:6px 14px;border-radius:999px;background:rgba(11,13,16,.52);border:1px solid rgba(212,166,60,.28);
  -webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px)}
.wj-ar-bread a{color:var(--gold-light);text-decoration:none}
.wj-ar-bread a:hover{text-decoration:underline}

.wj-ar-hero-content{max-width:780px}
.wj-ar-eyebrow{display:inline-flex;align-items:center;gap:8px;margin:0 0 12px;
  color:var(--gold-light);font-size:.82rem;font-weight:800;letter-spacing:.18em;
  text-shadow:0 2px 10px rgba(0,0,0,.85)}
.wj-ar-h1{margin:0 0 14px;font-size:clamp(2rem,4.4vw,3.4rem);font-weight:900;line-height:1.25;
  text-shadow:0 4px 24px rgba(0,0,0,.85)}
.wj-ar-lead{margin:0 0 24px;color:#f1f1f5;font-size:clamp(1rem,1.35vw,1.15rem);line-height:1.85;
  text-shadow:0 2px 14px rgba(0,0,0,.9)}

.wj-ar-meta{display:flex;flex-wrap:wrap;align-items:center;gap:14px}
.wj-ar-meta>span{display:inline-flex;align-items:center;gap:8px;padding:10px 18px;border-radius:14px;
  border:1px solid rgba(212,166,60,.5);background:rgba(15,13,9,.72);font-size:.9rem;color:#fff;
  -webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px)}
.wj-ar-meta>span svg,.wj-ar-meta>span strong{color:var(--gold-light)}
.wj-ar-back{display:inline-flex;align-items:center;gap:8px;padding:10px 18px;border-radius:14px;
  border:1px solid rgba(255,255,255,.28);background:rgba(11,13,16,.62);color:#fff;
  -webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);
  font-size:.88rem;font-weight:700;text-decoration:none;transition:border-color .2s,color .2s,background .2s}
.wj-ar-back:hover{border-color:var(--gold-light);color:var(--gold-light);background:rgba(15,13,9,.82)}

.wj-ar-sec{padding:clamp(42px,6vw,76px) 0}
.wj-ar-h2{margin:0 0 24px;font-size:clamp(1.6rem,3vw,2.4rem);font-weight:800}

.wj-ar-article-sec{padding:0 0 clamp(56px,7vw,92px)}
.wj-ar-article{padding:clamp(24px,4vw,40px);border-radius:24px;
  border:1px solid rgba(212,166,60,.28);background:linear-gradient(180deg,rgba(24,20,13,.85),rgba(11,13,16,.98))}
.wj-ar-article>h2{margin:0 0 22px;font-size:clamp(1.4rem,2.6vw,2rem);font-weight:800}

@media (max-width:640px){
  .wj-ar-overlay{background:linear-gradient(180deg,rgba(11,13,16,.38) 0%,rgba(11,13,16,.68) 55%,rgba(11,13,16,.96) 100%)}
}
`;