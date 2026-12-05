import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { FaArrowLeft, FaBuilding, FaMapMarkerAlt } from "react-icons/fa";
import { sanityClient } from "@/sanity/lib/client";
import { urlFor } from "@/sanity/lib/image";
import { ALL_AREAS_QUERY } from "@/sanity/lib/queries";
import { SITE_URL } from "@/lib/site";

export const revalidate = 60;

const BRAND_NAME = "واجهة للتسويق العقاري | WAJIHA Real Estate";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "المناطق والمدن الجديدة في مصر | واجهة للتسويق العقاري",
  description:
    "تصفح جميع المناطق والمدن الجديدة في مصر: العاصمة الإدارية الجديدة، القاهرة الجديدة، الشيخ زايد، العلمين الجديدة، والساحل الشمالي بأسعار المطور الرسمية.",
  keywords: [
    "المدن الجديدة في مصر",
    "مناطق الاستثمار العقاري في مصر",
    "العاصمة الإدارية الجديدة",
    "القاهرة الجديدة",
    "الشيخ زايد",
    "العلمين الجديدة",
    "واجهة للتسويق العقاري",
  ],
  authors: [{ name: BRAND_NAME, url: SITE_URL }],
  publisher: BRAND_NAME,
  robots: { index: true, follow: true },
  alternates: { canonical: `${SITE_URL}/areas` },
};

type AreaSummary = {
  _id: string;
  name: string;
  nameEn?: string;
  slug: string;
  tagline?: string;
  coverImage?: { asset?: unknown; alt?: string };
  projectsCount: number;
};

export default async function AreasPage() {
  const areas = await sanityClient.fetch<AreaSummary[]>(
    ALL_AREAS_QUERY,
    {},
    { next: { revalidate: 60 } }
  );

  return (
    <main className="wj-ars" dir="rtl">
      <style>{css}</style>

      <section className="wj-ars-hero" aria-labelledby="wj-ars-h1">
        <div className="wj-ars-in">
          <nav className="wj-ars-bread" aria-label="مسار التنقل">
            <Link href="/" title="الصفحة الرئيسية - واجهة للتسويق العقاري">
              الرئيسية
            </Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page">المناطق</span>
          </nav>

          <p className="wj-ars-eyebrow">EGYPT NEW CITIES</p>
          <h1 id="wj-ars-h1" className="wj-ars-h1">
            استكشف <span className="wj-ars-gold">المناطق والمدن الجديدة</span>
          </h1>
          <p className="wj-ars-lead">
            اختر المدينة التي تستهدفها لتصفح أحدث المشروعات السكنية والتجارية والإدارية والطبية المتاحة بها الآن.
          </p>
        </div>
      </section>

      <section className="wj-ars-sec" aria-label="قائمة المناطق العقارية">
        <div className="wj-ars-in">
          {areas.length > 0 ? (
            <ul className="wj-ars-grid">
              {areas.map((area) => {
                const imgUrl = area.coverImage?.asset
                  ? urlFor(area.coverImage).width(900).height(600).auto("format").quality(75).url()
                  : null;

                return (
                  <li key={area._id}>
                    <Link
                      href={`/areas/${area.slug}`}
                      className="wj-ars-card"
                      title={`استكشف مشاريع ${area.name}`}
                      aria-label={`استكشف مشاريع ${area.name} - ${area.projectsCount} مشروع`}
                    >
                      {imgUrl ? (
                        <Image
                          src={imgUrl}
                          alt={area.coverImage?.alt || `صورة مدينة ${area.name}`}
                          title={`مشاريع ${area.name}`}
                          fill
                          sizes="(max-width:640px) 94vw, (max-width:1024px) 48vw, 32vw"
                          quality={60}
                          className="wj-ars-img"
                        />
                      ) : (
                        <span className="wj-ars-fallback" aria-hidden="true">
                          <FaMapMarkerAlt />
                        </span>
                      )}
                      <span className="wj-ars-shade" aria-hidden="true" />

                      <span className="wj-ars-badge">
                        <FaBuilding aria-hidden="true" />
                        <b>{area.projectsCount}</b>
                        <span>مشروع متاح</span>
                      </span>

                      <div className="wj-ars-body">
                        <div>
                          {area.tagline && <small>{area.tagline}</small>}
                          <h2>{area.name}</h2>
                        </div>
                        <span className="wj-ars-go" aria-hidden="true">
                          <FaArrowLeft />
                        </span>
                      </div>
                    </Link>
                  </li>
                );
              })}
            </ul>
          ) : (
            <div className="wj-ars-empty">
              <p>لم يتم إضافة مناطق بعد — أضف أول منطقة من لوحة التحكم (/studio) وستظهر هنا تلقائياً.</p>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}

const css = `
.wj-ars{--gold:#d4a63c;--gold-light:#f2d48a;--silver:#e8e8ee;--muted:#b4b4bd;
  min-height:100vh;background:#0b0d10;color:#fff;font-family:var(--font-cairo),system-ui,sans-serif}
.wj-ars-in{max-width:1360px;margin:0 auto;padding:0 clamp(16px,3vw,32px)}
.wj-ars-gold{background:linear-gradient(100deg,#b8892a,#f2d48a 45%,#d4a63c 70%,#f7e3a8);
  -webkit-background-clip:text;background-clip:text;color:transparent}

.wj-ars-hero{padding:clamp(112px,13vw,146px) 0 clamp(36px,5vw,56px);
  background:radial-gradient(60% 50% at 50% 0%,rgba(212,166,60,.16),transparent 70%),#0b0d10}
.wj-ars-bread{display:inline-flex;align-items:center;gap:10px;margin-bottom:20px;font-size:.86rem;color:var(--muted)}
.wj-ars-bread a{color:var(--gold-light);text-decoration:none}
.wj-ars-eyebrow{margin:0 0 10px;color:var(--gold-light);font-size:.8rem;font-weight:800;letter-spacing:.26em}
.wj-ars-h1{margin:0 0 12px;font-size:clamp(2rem,4.2vw,3.3rem);font-weight:900;line-height:1.25}
.wj-ars-lead{margin:0;max-width:60ch;color:var(--muted);font-size:1.05rem;line-height:1.9}

.wj-ars-sec{padding:12px 0 clamp(64px,8vw,100px)}
.wj-ars-grid{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:20px}
.wj-ars-card{position:relative;display:block;height:280px;border-radius:24px;overflow:hidden;text-decoration:none;color:#fff;
  border:1px solid rgba(212,166,60,.36);background:linear-gradient(145deg,#2a2210,#0b0d10);
  box-shadow:0 4px 0 rgba(90,67,19,.7),0 26px 46px -24px #000;transition:transform .25s,border-color .25s,box-shadow .25s}
.wj-ars-card:hover{transform:translateY(-4px);border-color:var(--gold-light);
  box-shadow:0 4px 0 rgba(90,67,19,.75),0 0 40px -10px rgba(212,166,60,.45),0 32px 54px -22px #000}
.wj-ars-img{object-fit:cover;transition:transform .75s cubic-bezier(.22,1,.36,1)}
.wj-ars-card:hover .wj-ars-img{transform:scale(1.08)}
.wj-ars-fallback{position:absolute;inset:0;display:grid;place-items:center;font-size:3rem;color:rgba(242,212,138,.25)}
.wj-ars-shade{position:absolute;inset:0;background:linear-gradient(180deg,rgba(5,5,6,.3) 0%,transparent 35%,rgba(5,5,6,.92) 100%)}

.wj-ars-badge{position:absolute;top:16px;inset-inline-start:16px;display:inline-flex;align-items:center;gap:8px;
  padding:7px 14px;border-radius:999px;font-size:.82rem;font-weight:700;color:var(--silver);
  border:1px solid rgba(212,166,60,.5);background:rgba(10,11,14,.68);-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px)}
.wj-ars-badge svg,.wj-ars-badge b{color:var(--gold-light)}

.wj-ars-body{position:absolute;inset-inline:0;bottom:0;display:flex;align-items:flex-end;justify-content:space-between;gap:12px;padding:20px 22px}
.wj-ars-body small{display:block;color:var(--gold-light);font-size:.8rem;font-weight:600;margin-bottom:4px}
.wj-ars-body h2{margin:0;font-size:1.35rem;font-weight:800}
.wj-ars-go{flex:none;width:44px;height:44px;border-radius:14px;display:grid;place-items:center;color:#1a1204;
  background:linear-gradient(145deg,#f7dc96,#d4a63c 60%,#b8892a);box-shadow:0 3px 0 #7a5d1b}
.wj-ars-empty{padding:48px 24px;border-radius:20px;text-align:center;color:var(--muted);
  border:1px dashed rgba(212,166,60,.4)}

@media (max-width:1024px){.wj-ars-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media (max-width:640px){.wj-ars-grid{grid-template-columns:1fr}}
`;