import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  FaArrowLeft,
  FaBuilding,
  FaCalendarAlt,
  FaCheck,
  FaCity,
  FaClock,
  FaKey,
  FaMapMarkerAlt,
  FaPercent,
  FaPhoneAlt,
  FaRulerCombined,
  FaTag,
  FaWhatsapp,
} from "react-icons/fa";
import { sanityClient } from "@/sanity/lib/client";
import { urlFor } from "@/sanity/lib/image";
import { PROJECT_BY_SLUG_QUERY } from "@/sanity/lib/queries";
import RichText, { type ContentMode, type PortableTextItem } from "@/components/RichText";
import { SITE_URL } from "@/lib/site";

export const revalidate = 60;

const BRAND_NAME = "واجهة للتسويق العقاري | WAJIHA Real Estate";
const WHATSAPP_NUMBER = "201063077976";
const PHONE_NUMBER = "+201063077976";

const CATEGORY_LABELS: Record<string, string> = {
  residential: "سكني",
  administrative: "إداري",
  medical: "طبي",
  commercial: "تجاري",
  coastal: "ساحلي / فندقي",
};

type ProjectData = {
  _id: string;
  title: string;
  titleEn?: string;
  slug: string;
  unitCategories?: string[];
  mainImage?: { asset?: unknown; alt?: string };
  gallery?: Array<{ _key?: string; asset?: unknown; alt?: string }>;
  pricing?: {
    startingPrice?: number;
    priceDisplay?: string;
    pricePerMeter?: number;
    downPayment?: string;
    installmentYears?: number;
    cashDiscount?: string;
    deliveryStatus?: string;
    lastUpdated?: string;
  };
  unitPricesTable?: Array<{
    _key?: string;
    unitType?: string;
    areaRange?: string;
    price?: string;
  }>;
  highlights?: string[];
  contentMode?: ContentMode;
  htmlContent?: string;
  body?: PortableTextItem[];
  seoTitle?: string;
  seoDescription?: string;
  area?: { name: string; slug: string } | null;
  developer?: {
    name: string;
    slug: string;
    logo?: { asset?: unknown; alt?: string };
    summary?: string;
  } | null;
};

async function getProject(slug?: string): Promise<ProjectData | null> {
  if (!slug) return null;
  return sanityClient.fetch<ProjectData | null>(
    PROJECT_BY_SLUG_QUERY,
    { slug },
    { next: { revalidate: 60 } }
  );
}

function getMainPriceText(pricing?: ProjectData["pricing"]) {
  if (!pricing) return "تواصل لمعرفة السعر";
  if (pricing.priceDisplay) return pricing.priceDisplay;
  if (typeof pricing.startingPrice === "number") {
    return `${pricing.startingPrice.toLocaleString("en-US")} ج.م`;
  }
  return "تواصل لمعرفة السعر";
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug?: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = await getProject(slug);

  if (!project) {
    return {
      title: "المشروع غير موجود | واجهة للتسويق العقاري",
      robots: { index: false, follow: false },
    };
  }

  const pageUrl = `${SITE_URL}/projects/${project.slug}`;
  const title =
    project.seoTitle ||
    `${project.title}${project.area?.name ? ` - ${project.area.name}` : ""} | الأسعار وأنظمة السداد`;
  const description =
    project.seoDescription ||
    `أسعار ومساحات وأنظمة سداد ${project.title}${
      project.developer?.name ? ` من ${project.developer.name}` : ""
    }${project.area?.name ? ` في ${project.area.name}` : ""} عبر واجهة للتسويق العقاري.`;

  return {
    metadataBase: new URL(SITE_URL),
    title,
    description,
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

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ slug?: string }>;
}) {
  const { slug } = await params;
  const project = await getProject(slug);

  if (!project) {
    notFound();
  }

  const mainImageUrl = project.mainImage?.asset
    ? urlFor(project.mainImage).width(1600).height(900).auto("format").quality(85).url()
    : null;

  const devLogoUrl = project.developer?.logo?.asset
    ? urlFor(project.developer.logo).width(320).height(240).auto("format").quality(85).url()
    : null;

  const galleryImages = (project.gallery || [])
    .filter((img) => Boolean(img.asset))
    .map((img, i) => ({
      key: img._key || String(i),
      url: urlFor(img).width(960).height(640).auto("format").quality(80).url(),
      alt: img.alt || `${project.title} - صورة ${i + 1}`,
    }));

  const mode: ContentMode = project.contentMode || "richText";
  const hasArticle =
    (mode !== "html" && Boolean(project.body && project.body.length > 0)) ||
    (mode !== "richText" && Boolean(project.htmlContent && project.htmlContent.trim().length > 0));

  const waMessage = encodeURIComponent(
    `مرحباً واجهة للتسويق العقاري، أرغب في معرفة أحدث أسعار وتفاصيل مشروع: ${project.title}`
  );
  const waHref = `https://wa.me/${WHATSAPP_NUMBER}?text=${waMessage}`;

  const pricing = project.pricing;
  const pageUrl = `${SITE_URL}/projects/${project.slug}`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "RealEstateListing",
        name: project.title,
        url: pageUrl,
        image: mainImageUrl || undefined,
        offers: pricing?.startingPrice
          ? {
              "@type": "Offer",
              price: pricing.startingPrice,
              priceCurrency: "EGP",
              availability: "https://schema.org/InStock",
            }
          : undefined,
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "الرئيسية", item: SITE_URL },
          ...(project.area
            ? [
                {
                  "@type": "ListItem",
                  position: 2,
                  name: project.area.name,
                  item: `${SITE_URL}/areas/${project.area.slug}`,
                },
              ]
            : []),
          {
            "@type": "ListItem",
            position: project.area ? 3 : 2,
            name: project.title,
            item: pageUrl,
          },
        ],
      },
    ],
  };

  return (
    <main className="wj-pr" dir="rtl">
      <style>{css}</style>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />

      {/* هيرو المشروع */}
      <section className="wj-pr-hero" aria-labelledby="wj-pr-h1">
        {mainImageUrl && (
          <Image
            src={mainImageUrl}
            alt={project.mainImage?.alt || project.title}
            title={project.title}
            fill
            preload
            sizes="100vw"
            quality={60}
            className="wj-pr-bg"
          />
        )}
        <div className="wj-pr-overlay" aria-hidden="true" />

        <div className="wj-pr-in">
          <nav className="wj-pr-bread" aria-label="مسار التنقل">
            <Link href="/">الرئيسية</Link>
            <span aria-hidden="true">/</span>
            {project.area ? (
              <>
                <Link href={`/areas/${project.area.slug}`}>{project.area.name}</Link>
                <span aria-hidden="true">/</span>
              </>
            ) : (
              <>
                <Link href="/areas">المناطق</Link>
                <span aria-hidden="true">/</span>
              </>
            )}
            <span aria-current="page">{project.title}</span>
          </nav>

          {project.unitCategories && project.unitCategories.length > 0 && (
            <div className="wj-pr-cats">
              {project.unitCategories.map((cat) => (
                <span key={cat}>{CATEGORY_LABELS[cat] || cat}</span>
              ))}
            </div>
          )}

          <h1 id="wj-pr-h1" className="wj-pr-h1">
            {project.title}
          </h1>
          {project.titleEn && <p className="wj-pr-en">{project.titleEn}</p>}

          <div className="wj-pr-hero-meta">
            {project.area && (
              <Link href={`/areas/${project.area.slug}`} className="wj-pr-meta-pill">
                <FaMapMarkerAlt aria-hidden="true" />
                <span>{project.area.name}</span>
              </Link>
            )}
            {project.developer && (
              <Link href={`/developers/${project.developer.slug}`} className="wj-pr-meta-pill">
                <FaBuilding aria-hidden="true" />
                <span>المطور: {project.developer.name}</span>
              </Link>
            )}
          </div>
        </div>
      </section>

      {/* المحتوى الرئيسي + بطاقة السعر الاحترافية المستقلة */}
      <section className="wj-pr-main">
        <div className="wj-pr-in wj-pr-layout">
          {/* العمود الأيمن: التفاصيل والمميزات وجدول الأسعار والمقال */}
          <div className="wj-pr-content">
            {/* أبرز مميزات المشروع */}
            {project.highlights && project.highlights.length > 0 && (
              <div className="wj-pr-box">
                <h2 className="wj-pr-box-title">
                  أبرز مميزات <span className="wj-pr-gold">{project.title}</span>
                </h2>
                <ul className="wj-pr-high">
                  {project.highlights.map((item, idx) => (
                    <li key={idx}>
                      <FaCheck aria-hidden="true" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* جدول أسعار الوحدات التفصيلي (إذا تم إدخاله من لوحة التحكم) */}
            {project.unitPricesTable && project.unitPricesTable.length > 0 && (
              <div className="wj-pr-box">
                <div className="wj-pr-box-head">
                  <h2 className="wj-pr-box-title">
                    جدول <span className="wj-pr-gold">مساحات وأسعار الوحدات</span>
                  </h2>
                  {pricing?.lastUpdated && (
                    <span className="wj-pr-upd">
                      <FaClock aria-hidden="true" />
                      آخر تحديث: {pricing.lastUpdated}
                    </span>
                  )}
                </div>

                <div className="wj-pr-table-wrap">
                  <table className="wj-pr-table">
                    <thead>
                      <tr>
                        <th>نوع الوحدة</th>
                        <th>المساحة</th>
                        <th>السعر المحدّث</th>
                      </tr>
                    </thead>
                    <tbody>
                      {project.unitPricesTable.map((row, idx) => (
                        <tr key={row._key || idx}>
                          <td>{row.unitType || "—"}</td>
                          <td>{row.areaRange || "—"}</td>
                          <td className="wj-pr-td-price">{row.price || "—"}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* المقال التفصيلي للمشروع (عادي أو HTML) */}
            {hasArticle && (
              <article className="wj-pr-box">
                <h2 className="wj-pr-box-title">
                  تفاصيل <span className="wj-pr-gold">{project.title}</span>
                </h2>
                <RichText value={project.body} html={project.htmlContent} mode={mode} />
              </article>
            )}

            {/* معرض صور المشروع */}
            {galleryImages.length > 0 && (
              <div className="wj-pr-box">
                <h2 className="wj-pr-box-title">
                  معرض صور <span className="wj-pr-gold">{project.title}</span>
                </h2>
                <div className="wj-pr-gal">
                  {galleryImages.map((img) => (
                    <div key={img.key} className="wj-pr-gal-item">
                      <Image
                        src={img.url}
                        alt={img.alt}
                        title={img.alt}
                        fill
                        sizes="(max-width:640px) 92vw, 420px"
                        quality={60}
                        className="wj-pr-gal-img"
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* العمود الأيسر (Sticky): سكشن السعر الاحترافي المستقل + كارت المطور بالصورة البارزة */}
          <aside className="wj-pr-side" aria-label="بطاقة السعر والمطور">
            {/* بطاقة السعر وأنظمة السداد المستقلة */}
            <div className="wj-pr-price-card">
              <div className="wj-pr-pc-top">
                <span className="wj-pr-pc-badge">
                  <FaTag aria-hidden="true" />
                  الأسعار وأنظمة السداد
                </span>
                {pricing?.lastUpdated && (
                  <small className="wj-pr-pc-date">تحديث: {pricing.lastUpdated}</small>
                )}
              </div>

              <div className="wj-pr-pc-hero">
                <small>الأسعار تبدأ من</small>
                <strong className="wj-pr-pc-num">{getMainPriceText(pricing)}</strong>
              </div>

              <div className="wj-pr-pc-stats">
                {pricing?.downPayment && (
                  <div className="wj-pr-stat">
                    <FaPercent aria-hidden="true" />
                    <div>
                      <small>المقدم</small>
                      <b>{pricing.downPayment}</b>
                    </div>
                  </div>
                )}

                {pricing?.installmentYears && (
                  <div className="wj-pr-stat">
                    <FaCalendarAlt aria-hidden="true" />
                    <div>
                      <small>فترة التقسيط</small>
                      <b>حتى {pricing.installmentYears} سنوات</b>
                    </div>
                  </div>
                )}

                {pricing?.pricePerMeter && (
                  <div className="wj-pr-stat">
                    <FaRulerCombined aria-hidden="true" />
                    <div>
                      <small>متوسط سعر المتر</small>
                      <b>{pricing.pricePerMeter.toLocaleString("en-US")} ج.م</b>
                    </div>
                  </div>
                )}

                {pricing?.cashDiscount && (
                  <div className="wj-pr-stat">
                    <FaTag aria-hidden="true" />
                    <div>
                      <small>خصم الكاش</small>
                      <b>{pricing.cashDiscount}</b>
                    </div>
                  </div>
                )}

                {pricing?.deliveryStatus && (
                  <div className="wj-pr-stat wj-pr-stat-full">
                    <FaKey aria-hidden="true" />
                    <div>
                      <small>الاستلام</small>
                      <b>{pricing.deliveryStatus}</b>
                    </div>
                  </div>
                )}
              </div>

              <div className="wj-pr-pc-actions">
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="wj-pr-btn-wa"
                >
                  <FaWhatsapp aria-hidden="true" />
                  <span>احصل على البروشور وأحدث الأسعار</span>
                </a>
                <a href={`tel:${PHONE_NUMBER}`} className="wj-pr-btn-call">
                  <FaPhoneAlt aria-hidden="true" />
                  <span>اتصال مباشر بمستشار المبيعات</span>
                </a>
              </div>

              <p className="wj-pr-pc-note">
                * الأسعار قابلة للتغيير من المطور — تواصل معنا لتأكيد السعر والتوافر الحالي مجاناً وبعمولة 0%.
              </p>
            </div>

            {/* كارت المطور العقاري بالصورة البارزة ولينك صفحته */}
            {project.developer && (
              <div className="wj-pr-dev-card">
                <span className="wj-pr-dev-label">المطور العقاري للمشروع</span>

                <Link
                  href={`/developers/${project.developer.slug}`}
                  className="wj-pr-dev-media"
                  title={`صفحة ومشاريع ${project.developer.name}`}
                >
                  {devLogoUrl ? (
                    <Image
                      src={devLogoUrl}
                      alt={project.developer.logo?.alt || project.developer.name}
                      title={project.developer.name}
                      fill
                      sizes="340px"
                      className="wj-pr-dev-img"
                    />
                  ) : (
                    <span className="wj-pr-dev-fb" aria-hidden="true">
                      <FaCity />
                    </span>
                  )}
                </Link>

                <h3 className="wj-pr-dev-name">
                  <Link href={`/developers/${project.developer.slug}`}>
                    {project.developer.name}
                  </Link>
                </h3>
                {project.developer.summary && (
                  <p className="wj-pr-dev-sum">{project.developer.summary}</p>
                )}

                <Link
                  href={`/developers/${project.developer.slug}`}
                  className="wj-pr-dev-link"
                >
                  <span>اقرأ مقال المطور وشاهد كل مشاريعه</span>
                  <FaArrowLeft aria-hidden="true" />
                </Link>
              </div>
            )}
          </aside>
        </div>
      </section>
    </main>
  );
}

const css = `
.wj-pr{--gold:#d4a63c;--gold-light:#f2d48a;--silver:#e8e8ee;--muted:#b4b4bd;
  min-height:100vh;background:#0b0d10;color:#fff;font-family:var(--font-cairo),system-ui,sans-serif}
.wj-pr-in{position:relative;z-index:2;max-width:1360px;margin:0 auto;padding:0 clamp(16px,3vw,32px);width:100%}
.wj-pr-gold{background:linear-gradient(100deg,#b8892a,#f2d48a 45%,#d4a63c 70%,#f7e3a8);
  -webkit-background-clip:text;background-clip:text;color:transparent}

/* Hero */
.wj-pr-hero{position:relative;isolation:isolate;overflow:hidden;
  min-height:clamp(380px,52vh,540px);display:flex;align-items:flex-end;
  padding:clamp(112px,13vw,148px) 0 clamp(40px,5vw,64px);
  background:#0b0d10;border-bottom:1px solid rgba(212,166,60,.28)}
.wj-pr-bg{object-fit:cover;opacity:1;z-index:0;filter:brightness(1.05) contrast(1.04)}
.wj-pr-overlay{position:absolute;inset:0;z-index:1;pointer-events:none;
  background:
    linear-gradient(270deg,rgba(11,13,16,.86) 0%,rgba(11,13,16,.52) 50%,rgba(11,13,16,.15) 100%),
    linear-gradient(180deg,rgba(11,13,16,.4) 0%,rgba(11,13,16,.12) 45%,rgba(11,13,16,.95) 100%)}

.wj-pr-bread{display:inline-flex;flex-wrap:wrap;align-items:center;gap:10px;margin-bottom:16px;font-size:.85rem;
  color:var(--silver);padding:6px 14px;border-radius:999px;background:rgba(11,13,16,.58);
  border:1px solid rgba(212,166,60,.28);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px)}
.wj-pr-bread a{color:var(--gold-light);text-decoration:none}
.wj-pr-cats{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:12px}
.wj-pr-cats span{padding:5px 13px;border-radius:999px;font-size:.8rem;font-weight:800;color:#1a1204;
  background:linear-gradient(180deg,#f7dc96,#d4a63c)}

.wj-pr-h1{margin:0 0 8px;font-size:clamp(1.9rem,4.2vw,3.3rem);font-weight:900;line-height:1.25;
  text-shadow:0 4px 24px rgba(0,0,0,.85)}
.wj-pr-en{margin:0 0 18px;color:var(--gold-light);font-size:1rem;font-weight:700;letter-spacing:.08em}

.wj-pr-hero-meta{display:flex;flex-wrap:wrap;gap:12px}
.wj-pr-meta-pill{display:inline-flex;align-items:center;gap:8px;padding:9px 16px;border-radius:12px;
  border:1px solid rgba(212,166,60,.45);background:rgba(15,13,9,.74);color:#fff;font-size:.9rem;font-weight:700;
  text-decoration:none;-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);transition:border-color .2s}
.wj-pr-meta-pill svg{color:var(--gold-light)}
.wj-pr-meta-pill:hover{border-color:var(--gold-light);color:var(--gold-light)}

/* Layout */
.wj-pr-main{padding:clamp(36px,5vw,64px) 0 clamp(64px,8vw,100px)}
.wj-pr-layout{display:grid;grid-template-columns:minmax(0,1fr) 390px;gap:28px;align-items:start}
.wj-pr-content{display:grid;grid-template-columns:minmax(0,1fr);gap:24px}
.wj-pr-side{position:sticky;top:102px;display:grid;gap:22px}

.wj-pr-box{padding:clamp(22px,3.2vw,34px);border-radius:24px;
  border:1px solid rgba(212,166,60,.28);background:linear-gradient(180deg,rgba(24,20,13,.88),rgba(11,13,16,.98))}
.wj-pr-box-head{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px;margin-bottom:18px}
.wj-pr-box-title{margin:0 0 18px;font-size:clamp(1.32rem,2.4vw,1.8rem);font-weight:800}
.wj-pr-box-head .wj-pr-box-title{margin:0}
.wj-pr-upd{display:inline-flex;align-items:center;gap:7px;padding:6px 12px;border-radius:999px;font-size:.8rem;
  color:var(--gold-light);border:1px solid rgba(212,166,60,.35);background:rgba(212,166,60,.08)}

/* المميزات */
.wj-pr-high{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
.wj-pr-high li{display:flex;align-items:center;gap:10px;padding:12px 14px;border-radius:14px;
  background:rgba(255,255,255,.03);border:1px solid rgba(212,166,60,.2);color:var(--silver);font-weight:600}
.wj-pr-high svg{flex:none;width:22px;height:22px;padding:4px;border-radius:50%;color:#1a1204;
  background:linear-gradient(145deg,#f7dc96,#d4a63c)}

/* جدول الأسعار */
.wj-pr-table-wrap{overflow-x:auto;border-radius:16px;border:1px solid rgba(212,166,60,.3)}
.wj-pr-table{width:100%;border-collapse:collapse;min-width:460px}
.wj-pr-table th{padding:14px 16px;text-align:right;font-weight:800;color:#1a1204;
  background:linear-gradient(180deg,#f7dc96,#d4a63c)}
.wj-pr-table td{padding:14px 16px;border-top:1px solid rgba(255,255,255,.08);color:var(--silver)}
.wj-pr-table tr:nth-child(even) td{background:rgba(255,255,255,.02)}
.wj-pr-td-price{color:var(--gold-light)!important;font-weight:800}

/* المعرض */
.wj-pr-gal{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px}
.wj-pr-gal-item{position:relative;height:220px;border-radius:16px;overflow:hidden;border:1px solid rgba(212,166,60,.28)}
.wj-pr-gal-img{object-fit:cover;transition:transform .5s}
.wj-pr-gal-item:hover .wj-pr-gal-img{transform:scale(1.05)}

/* بطاقة السعر المستقلة والاحترافية */
.wj-pr-price-card{padding:24px;border-radius:24px;
  border:1px solid rgba(242,212,138,.55);
  background:radial-gradient(90% 60% at 50% 0%,rgba(212,166,60,.2),transparent 70%),
    linear-gradient(180deg,rgba(36,29,14,.96),rgba(10,11,14,.99));
  box-shadow:0 5px 0 rgba(90,67,19,.8),0 28px 54px -20px #000}
.wj-pr-pc-top{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:16px}
.wj-pr-pc-badge{display:inline-flex;align-items:center;gap:7px;padding:6px 12px;border-radius:999px;
  font-size:.8rem;font-weight:800;color:var(--gold-light);border:1px solid rgba(212,166,60,.45);
  background:rgba(212,166,60,.12)}
.wj-pr-pc-date{color:var(--muted);font-size:.76rem}

.wj-pr-pc-hero{padding:18px;border-radius:18px;text-align:center;margin-bottom:16px;
  background:rgba(0,0,0,.45);border:1px solid rgba(212,166,60,.32)}
.wj-pr-pc-hero small{display:block;color:var(--muted);font-size:.84rem;margin-bottom:4px}
.wj-pr-pc-num{display:block;font-size:clamp(1.5rem,2.4vw,1.95rem);font-weight:900;
  background:linear-gradient(100deg,#b8892a,#fff1bf 48%,#d4a63c);-webkit-background-clip:text;background-clip:text;color:transparent}

.wj-pr-pc-stats{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin-bottom:18px}
.wj-pr-stat{display:flex;align-items:center;gap:10px;padding:11px 12px;border-radius:14px;
  background:rgba(255,255,255,.04);border:1px solid rgba(212,166,60,.2)}
.wj-pr-stat-full{grid-column:1 / -1}
.wj-pr-stat svg{flex:none;color:var(--gold-light);font-size:1rem}
.wj-pr-stat small{display:block;color:var(--muted);font-size:.74rem}
.wj-pr-stat b{display:block;color:#fff;font-size:.9rem;font-weight:800}

.wj-pr-pc-actions{display:grid;gap:10px}
.wj-pr-btn-wa{display:flex;align-items:center;justify-content:center;gap:10px;min-height:52px;border-radius:14px;
  border:1px solid #f2d48a;color:#1a1204;font-weight:900;font-size:.96rem;text-decoration:none;
  background:linear-gradient(180deg,#f7dc96,#d4a63c 60%,#b8892a);
  box-shadow:inset 0 1px 0 rgba(255,255,255,.55),0 4px 0 #7a5d1b;transition:transform .2s}
.wj-pr-btn-wa:hover{transform:translateY(-2px)}
.wj-pr-btn-call{display:flex;align-items:center;justify-content:center;gap:10px;min-height:48px;border-radius:14px;
  border:1px solid rgba(212,166,60,.45);background:rgba(255,255,255,.04);color:var(--gold-light);
  font-weight:800;font-size:.92rem;text-decoration:none;transition:background .2s,border-color .2s}
.wj-pr-btn-call:hover{background:rgba(212,166,60,.12);border-color:var(--gold-light)}
.wj-pr-pc-note{margin:14px 0 0;color:var(--muted);font-size:.76rem;line-height:1.7;text-align:center}

/* كارت المطور بالصورة البارزة */
.wj-pr-dev-card{padding:22px;border-radius:24px;border:1px solid rgba(212,166,60,.34);
  background:linear-gradient(180deg,rgba(26,22,14,.92),rgba(10,11,14,.98));display:grid;gap:12px}
.wj-pr-dev-label{font-size:.8rem;font-weight:800;color:var(--gold-light);letter-spacing:.06em}
.wj-pr-dev-media{position:relative;display:block;height:155px;border-radius:16px;overflow:hidden;
  border:1px solid rgba(212,166,60,.3);background:#14120c}
.wj-pr-dev-img{object-fit:cover;transition:transform .5s}
.wj-pr-dev-media:hover .wj-pr-dev-img{transform:scale(1.05)}
.wj-pr-dev-fb{position:absolute;inset:0;display:grid;place-items:center;font-size:2.6rem;color:rgba(242,212,138,.3)}
.wj-pr-dev-name{margin:0;font-size:1.2rem;font-weight:800}
.wj-pr-dev-name a{color:#fff;text-decoration:none}
.wj-pr-dev-name a:hover{color:var(--gold-light)}
.wj-pr-dev-sum{margin:0;color:var(--muted);font-size:.88rem;line-height:1.8;
  display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}
.wj-pr-dev-link{display:inline-flex;align-items:center;justify-content:center;gap:8px;padding:11px 16px;
  border-radius:12px;border:1px solid rgba(212,166,60,.45);color:var(--gold-light);font-size:.88rem;
  font-weight:800;text-decoration:none;transition:background .2s,color .2s}
.wj-pr-dev-link:hover{background:rgba(212,166,60,.15);color:#fff}

@media (max-width:1024px){
  .wj-pr-layout{grid-template-columns:minmax(0,1fr)}
  .wj-pr-side{position:static;order:-1}
}
@media (max-width:640px){
  .wj-pr-high,.wj-pr-gal{grid-template-columns:1fr}
}
`;