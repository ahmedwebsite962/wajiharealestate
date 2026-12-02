import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  FaArrowLeft,
  FaBuilding,
  FaCalendarAlt,
  FaCity,
  FaMapMarkerAlt,
  FaTag,
} from "react-icons/fa";
import { sanityClient } from "@/sanity/lib/client";
import { urlFor } from "@/sanity/lib/image";
import { DEVELOPER_BY_SLUG_QUERY } from "@/sanity/lib/queries";
import RichText, { type ContentMode, type PortableTextItem } from "@/components/RichText";

export const revalidate = 60;

const SITE_URL = "https://wajiharealestate.com";
const BRAND_NAME = "واجهة للتسويق العقاري | WAJIHA Real Estate";

const CATEGORY_LABELS: Record<string, string> = {
  residential: "سكني",
  administrative: "إداري",
  medical: "طبي",
  commercial: "تجاري",
  coastal: "ساحلي",
};

type DeveloperProject = {
  _id: string;
  title: string;
  titleEn?: string;
  slug: string;
  unitCategories?: string[];
  mainImage?: { asset?: unknown; alt?: string };
  pricing?: {
    startingPrice?: number;
    priceDisplay?: string;
    downPayment?: string;
    installmentYears?: number;
  };
  area?: { name: string; slug: string } | null;
};

type DeveloperData = {
  _id: string;
  name: string;
  nameEn?: string;
  slug: string;
  logo?: { asset?: unknown; alt?: string };
  foundedYear?: string;
  summary?: string;
  contentMode?: ContentMode;
  htmlContent?: string;
  article?: PortableTextItem[];
  seoTitle?: string;
  seoDescription?: string;
  projects?: DeveloperProject[];
};

async function getDeveloper(slug?: string): Promise<DeveloperData | null> {
  if (!slug) return null;
  return sanityClient.fetch<DeveloperData | null>(
    DEVELOPER_BY_SLUG_QUERY,
    { slug },
    { next: { revalidate: 60 } }
  );
}

function formatPrice(pricing?: DeveloperProject["pricing"]) {
  if (!pricing) return "تواصل لمعرفة السعر";
  if (pricing.priceDisplay) return pricing.priceDisplay;
  if (typeof pricing.startingPrice === "number") {
    return `تبدأ من ${pricing.startingPrice.toLocaleString("en-US")} ج.م`;
  }
  return "تواصل لمعرفة السعر";
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug?: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const dev = await getDeveloper(slug);

  if (!dev) {
    return {
      title: "المطور غير موجود | واجهة للتسويق العقاري",
      robots: { index: false, follow: false },
    };
  }

  const pageUrl = `${SITE_URL}/developers/${dev.slug}`;
  const title =
    dev.seoTitle ||
    `${dev.name}${dev.nameEn ? ` (${dev.nameEn})` : ""} — سابقة الأعمال وأحدث المشاريع | واجهة للتسويق العقاري`;
  const description =
    dev.seoDescription ||
    dev.summary ||
    `تعرّف على شركة ${dev.name} وسابقة أعمالها وأحدث مشاريعها وأسعارها المحدثة في مصر عبر واجهة للتسويق العقاري.`;

  return {
    metadataBase: new URL(SITE_URL),
    title,
    description,
    keywords: [
      dev.name,
      `مشاريع ${dev.name}`,
      `شركة ${dev.name} للتطوير العقاري`,
      dev.nameEn || dev.name,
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
      type: "article",
    },
  };
}

export default async function DeveloperDetailPage({
  params,
}: {
  params: Promise<{ slug?: string }>;
}) {
  const { slug } = await params;
  const dev = await getDeveloper(slug);

  if (!dev) {
    notFound();
  }

  const logoUrl = dev.logo?.asset
    ? urlFor(dev.logo).width(700).height(460).auto("format").quality(85).url()
    : null;

  const projects = dev.projects || [];
  const mode: ContentMode = dev.contentMode || "richText";
  const hasArticle =
    (mode !== "html" && Boolean(dev.article && dev.article.length > 0)) ||
    (mode !== "richText" && Boolean(dev.htmlContent && dev.htmlContent.trim().length > 0));

  const pageUrl = `${SITE_URL}/developers/${dev.slug}`;
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${pageUrl}#org`,
        name: dev.name,
        alternateName: dev.nameEn,
        url: pageUrl,
        logo: logoUrl || undefined,
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "الرئيسية", item: SITE_URL },
          { "@type": "ListItem", position: 2, name: "المطورين", item: `${SITE_URL}/developers` },
          { "@type": "ListItem", position: 3, name: dev.name, item: pageUrl },
        ],
      },
    ],
  };

  return (
    <main className="wj-dv" dir="rtl">
      <style>{css}</style>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />

      {/* هيرو المطور */}
      <section className="wj-dv-hero" aria-labelledby="wj-dv-h1">
        <div className="wj-dv-in">
          <nav className="wj-dv-bread" aria-label="مسار التنقل">
            <Link href="/">الرئيسية</Link>
            <span aria-hidden="true">/</span>
            <Link href="/developers">المطورين</Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page">{dev.name}</span>
          </nav>

          <div className="wj-dv-head">
            <div className="wj-dv-logo-box">
              {logoUrl ? (
                <Image
                  src={logoUrl}
                  alt={dev.logo?.alt || `صورة وشعار ${dev.name}`}
                  title={dev.name}
                  fill
                  priority
                  sizes="(max-width:768px) 90vw, 320px"
                  className="wj-dv-logo"
                />
              ) : (
                <span className="wj-dv-logo-fb" aria-hidden="true">
                  <FaCity />
                </span>
              )}
            </div>

            <div className="wj-dv-info">
              {dev.nameEn && <p className="wj-dv-eyebrow">{dev.nameEn}</p>}
              <h1 id="wj-dv-h1" className="wj-dv-h1">
                {dev.name}
              </h1>
              {dev.summary && <p className="wj-dv-lead">{dev.summary}</p>}

              <div className="wj-dv-pills">
                <span>
                  <FaBuilding aria-hidden="true" />
                  <strong>{projects.length}</strong> مشروع مدرج حالياً
                </span>
                {dev.foundedYear && (
                  <span>
                    <FaCalendarAlt aria-hidden="true" />
                    تأسست عام <strong>{dev.foundedYear}</strong>
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* مشاريع المطور (تُضاف تلقائياً بمجرد اختيار المطور في أي مشروع) */}
      <section className="wj-dv-sec" aria-labelledby="wj-dv-proj-title">
        <div className="wj-dv-in">
          <h2 id="wj-dv-proj-title" className="wj-dv-h2">
            مشاريع <span className="wj-dv-gold">{dev.name}</span>
          </h2>

          {projects.length > 0 ? (
            <ul className="wj-dv-grid">
              {projects.map((p) => {
                const imgUrl = p.mainImage?.asset
                  ? urlFor(p.mainImage).width(800).height(520).auto("format").quality(80).url()
                  : null;
                return (
                  <li key={p._id} className="wj-dv-li">
                    <article className="wj-dv-card">
                      <Link href={`/projects/${p.slug}`} className="wj-dv-media">
                        {imgUrl ? (
                          <Image
                            src={imgUrl}
                            alt={p.mainImage?.alt || p.title}
                            title={p.title}
                            fill
                            sizes="(max-width:640px) 94vw, (max-width:1024px) 48vw, 32vw"
                            className="wj-dv-img"
                          />
                        ) : (
                          <span className="wj-dv-fb" aria-hidden="true">
                            <FaBuilding />
                          </span>
                        )}
                        <span className="wj-dv-shade" aria-hidden="true" />

                        {p.unitCategories && p.unitCategories.length > 0 && (
                          <div className="wj-dv-cats">
                            {p.unitCategories.slice(0, 3).map((cat) => (
                              <span key={cat}>{CATEGORY_LABELS[cat] || cat}</span>
                            ))}
                          </div>
                        )}
                      </Link>

                      <div className="wj-dv-body">
                        {p.area?.slug && (
                          <Link href={`/areas/${p.area.slug}`} className="wj-dv-area">
                            <FaMapMarkerAlt aria-hidden="true" />
                            <span>{p.area.name}</span>
                          </Link>
                        )}

                        <h3>
                          <Link href={`/projects/${p.slug}`}>{p.title}</Link>
                        </h3>
                        {p.titleEn && <small className="wj-dv-pen">{p.titleEn}</small>}

                        <div className="wj-dv-pbox">
                          <span className="wj-dv-price">
                            <FaTag aria-hidden="true" />
                            {formatPrice(p.pricing)}
                          </span>
                          {(p.pricing?.downPayment || p.pricing?.installmentYears) && (
                            <small className="wj-dv-plan">
                              <FaCalendarAlt aria-hidden="true" />
                              {p.pricing?.downPayment ? `مقدم ${p.pricing.downPayment}` : ""}
                              {p.pricing?.downPayment && p.pricing?.installmentYears ? " • " : ""}
                              {p.pricing?.installmentYears
                                ? `تقسيط حتى ${p.pricing.installmentYears} سنوات`
                                : ""}
                            </small>
                          )}
                        </div>

                        <Link href={`/projects/${p.slug}`} className="wj-dv-cta">
                          <span>تفاصيل المشروع والأسعار</span>
                          <FaArrowLeft aria-hidden="true" />
                        </Link>
                      </div>
                    </article>
                  </li>
                );
              })}
            </ul>
          ) : (
            <div className="wj-dv-empty">
              <p>
                بمجرد إضافة أي مشروع واختيار <strong>{dev.name}</strong> كمطور له من لوحة التحكم، سيظهر هنا تلقائياً.
              </p>
            </div>
          )}
        </div>
      </section>

      {/* مقال المطور (المحرر العادي أو HTML أو الاثنين معاً) */}
      {hasArticle && (
        <section className="wj-dv-art-sec" aria-labelledby="wj-dv-art-title">
          <div className="wj-dv-in">
            <article className="wj-dv-article">
              <h2 id="wj-dv-art-title">
                عن شركة <span className="wj-dv-gold">{dev.name}</span> وسابقة أعمالها
              </h2>
              <RichText value={dev.article} html={dev.htmlContent} mode={mode} />
            </article>
          </div>
        </section>
      )}
    </main>
  );
}

const css = `
.wj-dv{--gold:#d4a63c;--gold-light:#f2d48a;--silver:#e8e8ee;--muted:#b4b4bd;
  min-height:100vh;background:#0b0d10;color:#fff;font-family:var(--font-cairo),system-ui,sans-serif}
.wj-dv-in{max-width:1360px;margin:0 auto;padding:0 clamp(16px,3vw,32px)}
.wj-dv-gold{background:linear-gradient(100deg,#b8892a,#f2d48a 45%,#d4a63c 70%,#f7e3a8);
  -webkit-background-clip:text;background-clip:text;color:transparent}

.wj-dv-hero{padding:clamp(112px,13vw,146px) 0 clamp(40px,5vw,64px);
  background:radial-gradient(60% 55% at 50% 0%,rgba(212,166,60,.16),transparent 70%),#0b0d10;
  border-bottom:1px solid rgba(212,166,60,.25)}
.wj-dv-bread{display:inline-flex;align-items:center;gap:10px;margin-bottom:24px;font-size:.86rem;color:var(--muted)}
.wj-dv-bread a{color:var(--gold-light);text-decoration:none}

.wj-dv-head{display:grid;grid-template-columns:280px minmax(0,1fr);gap:28px;align-items:center}
.wj-dv-logo-box{position:relative;height:200px;border-radius:22px;overflow:hidden;
  border:1px solid rgba(212,166,60,.45);background:linear-gradient(145deg,#241d10,#0c0e12);
  box-shadow:0 4px 0 rgba(90,67,19,.7),0 22px 40px -20px #000}
.wj-dv-logo{object-fit:cover}
.wj-dv-logo-fb{position:absolute;inset:0;display:grid;place-items:center;font-size:3.2rem;color:rgba(242,212,138,.35)}

.wj-dv-eyebrow{margin:0 0 8px;color:var(--gold-light);font-size:.84rem;font-weight:800;letter-spacing:.18em}
.wj-dv-h1{margin:0 0 12px;font-size:clamp(1.9rem,4vw,3.1rem);font-weight:900;line-height:1.25}
.wj-dv-lead{margin:0 0 20px;color:var(--silver);font-size:1.02rem;line-height:1.9;max-width:72ch}
.wj-dv-pills{display:flex;flex-wrap:wrap;gap:12px}
.wj-dv-pills>span{display:inline-flex;align-items:center;gap:8px;padding:9px 16px;border-radius:12px;
  border:1px solid rgba(212,166,60,.38);background:rgba(20,17,10,.78);font-size:.88rem;color:var(--silver)}
.wj-dv-pills svg,.wj-dv-pills strong{color:var(--gold-light)}

.wj-dv-sec{padding:clamp(42px,6vw,72px) 0}
.wj-dv-h2{margin:0 0 26px;font-size:clamp(1.6rem,3vw,2.4rem);font-weight:800}

.wj-dv-grid{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:22px}
.wj-dv-li{display:flex}
.wj-dv-card{display:flex;flex-direction:column;width:100%;border-radius:22px;overflow:hidden;
  border:1px solid rgba(212,166,60,.34);
  background:linear-gradient(180deg,rgba(32,27,15,.9),rgba(10,11,14,.97));
  box-shadow:0 4px 0 rgba(90,67,19,.7),0 26px 46px -24px #000;transition:transform .25s,border-color .25s}
.wj-dv-card:hover{transform:translateY(-4px);border-color:var(--gold-light)}

.wj-dv-media{position:relative;display:block;height:215px;overflow:hidden;background:#14120c}
.wj-dv-img{object-fit:cover;transition:transform .7s cubic-bezier(.22,1,.36,1)}
.wj-dv-card:hover .wj-dv-img{transform:scale(1.07)}
.wj-dv-fb{position:absolute;inset:0;display:grid;place-items:center;font-size:2.6rem;color:rgba(242,212,138,.3)}
.wj-dv-shade{position:absolute;inset:0;background:linear-gradient(180deg,rgba(5,5,6,.2),transparent 45%,rgba(10,11,14,.85))}
.wj-dv-cats{position:absolute;top:12px;inset-inline-start:12px;display:flex;flex-wrap:wrap;gap:6px;z-index:2}
.wj-dv-cats span{padding:5px 11px;border-radius:999px;font-size:.76rem;font-weight:800;color:var(--gold-light);
  border:1px solid rgba(212,166,60,.55);background:rgba(10,11,14,.76)}

.wj-dv-body{display:flex;flex-direction:column;gap:10px;padding:18px 20px 20px;flex:1}
.wj-dv-area{display:inline-flex;align-items:center;gap:7px;width:fit-content;color:var(--gold-light);
  font-size:.82rem;font-weight:700;text-decoration:none}
.wj-dv-area:hover{text-decoration:underline}
.wj-dv-body h3{margin:0;font-size:1.22rem;font-weight:800;line-height:1.4}
.wj-dv-body h3 a{color:#fff;text-decoration:none}
.wj-dv-body h3 a:hover{color:var(--gold-light)}
.wj-dv-pen{display:block;color:var(--muted);font-size:.8rem;margin-top:-4px}

.wj-dv-pbox{margin-top:4px;padding:12px 14px;border-radius:14px;
  border:1px solid rgba(212,166,60,.25);background:rgba(0,0,0,.35);display:grid;gap:6px}
.wj-dv-price{display:inline-flex;align-items:center;gap:8px;color:var(--gold-light);font-size:1.05rem;font-weight:800}
.wj-dv-plan{display:inline-flex;align-items:center;gap:7px;color:var(--silver);font-size:.8rem}
.wj-dv-plan svg{color:var(--gold)}

.wj-dv-cta{margin-top:auto;display:flex;align-items:center;justify-content:center;gap:10px;min-height:48px;
  border-radius:12px;border:1px solid #f2d48a;color:#1a1204;font-weight:800;font-size:.94rem;text-decoration:none;
  background:linear-gradient(180deg,#f7dc96,#d4a63c 60%,#b8892a);box-shadow:0 3px 0 #7a5d1b}
.wj-dv-empty{padding:42px 24px;border-radius:20px;text-align:center;color:var(--muted);
  border:1px dashed rgba(212,166,60,.4)}
.wj-dv-empty strong{color:var(--gold-light)}

.wj-dv-art-sec{padding:0 0 clamp(56px,7vw,92px)}
.wj-dv-article{padding:clamp(24px,4vw,40px);border-radius:24px;
  border:1px solid rgba(212,166,60,.28);background:linear-gradient(180deg,rgba(24,20,13,.85),rgba(11,13,16,.98))}
.wj-dv-article>h2{margin:0 0 22px;font-size:clamp(1.4rem,2.6vw,2rem);font-weight:800}

@media (max-width:1024px){.wj-dv-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media (max-width:768px){.wj-dv-head{grid-template-columns:1fr}.wj-dv-logo-box{max-width:320px}}
@media (max-width:640px){.wj-dv-grid{grid-template-columns:1fr}}
`;