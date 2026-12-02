import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { FaArrowLeft, FaBuilding, FaCity } from "react-icons/fa";
import { sanityClient } from "@/sanity/lib/client";
import { urlFor } from "@/sanity/lib/image";
import { ALL_DEVELOPERS_QUERY } from "@/sanity/lib/queries";

export const revalidate = 60;

const SITE_URL = "https://wajiharealestate.com";
const BRAND_NAME = "واجهة للتسويق العقاري | WAJIHA Real Estate";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "المطورون العقاريون في مصر | واجهة للتسويق العقاري",
  description:
    "تعرّف على أكبر شركات التطوير العقاري في مصر وسابقة أعمالهم وأحدث مشروعاتهم السكنية والتجارية والإدارية عبر واجهة للتسويق العقاري.",
  keywords: [
    "شركات التطوير العقاري في مصر",
    "المطورين العقاريين",
    "أفضل مطور عقاري في مصر",
    "واجهة للتسويق العقاري",
  ],
  authors: [{ name: BRAND_NAME, url: SITE_URL }],
  publisher: BRAND_NAME,
  robots: { index: true, follow: true },
  alternates: { canonical: `${SITE_URL}/developers` },
};

type DeveloperSummary = {
  _id: string;
  name: string;
  nameEn?: string;
  slug: string;
  logo?: { asset?: unknown; alt?: string };
  summary?: string;
  projectsCount: number;
};

export default async function DevelopersPage() {
  const developers = await sanityClient.fetch<DeveloperSummary[]>(
    ALL_DEVELOPERS_QUERY,
    {},
    { next: { revalidate: 60 } }
  );

  return (
    <main className="wj-dvs" dir="rtl">
      <style>{css}</style>

      <section className="wj-dvs-hero" aria-labelledby="wj-dvs-h1">
        <div className="wj-dvs-in">
          <nav className="wj-dvs-bread" aria-label="مسار التنقل">
            <Link href="/" title="الصفحة الرئيسية - واجهة للتسويق العقاري">
              الرئيسية
            </Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page">المطورين</span>
          </nav>

          <p className="wj-dvs-eyebrow">TOP REAL ESTATE DEVELOPERS</p>
          <h1 id="wj-dvs-h1" className="wj-dvs-h1">
            دليل <span className="wj-dvs-gold">المطورين العقاريين</span> في مصر
          </h1>
          <p className="wj-dvs-lead">
            استعرض نبذة كاملة وسابقة أعمال كل مطور عقاري وتصفح أحدث مشروعاته وأسعارها المحدثة في مكان واحد.
          </p>
        </div>
      </section>

      <section className="wj-dvs-sec" aria-label="قائمة المطورين العقاريين">
        <div className="wj-dvs-in">
          {developers.length > 0 ? (
            <ul className="wj-dvs-grid">
              {developers.map((dev) => {
                const logoUrl = dev.logo?.asset
                  ? urlFor(dev.logo).width(600).height(400).auto("format").quality(85).url()
                  : null;

                return (
                  <li key={dev._id} className="wj-dvs-li">
                    <article className="wj-dvs-card">
                      <Link
                        href={`/developers/${dev.slug}`}
                        className="wj-dvs-media"
                        title={`ملف ومشاريع ${dev.name}`}
                      >
                        {logoUrl ? (
                          <Image
                            src={logoUrl}
                            alt={dev.logo?.alt || `شعار ${dev.name}`}
                            title={dev.name}
                            fill
                            sizes="(max-width:640px) 92vw, (max-width:1024px) 46vw, 30vw"
                            className="wj-dvs-img"
                          />
                        ) : (
                          <span className="wj-dvs-fallback" aria-hidden="true">
                            <FaCity />
                          </span>
                        )}
                        <span className="wj-dvs-badge">
                          <FaBuilding aria-hidden="true" />
                          <b>{dev.projectsCount}</b>
                          <span>مشروع</span>
                        </span>
                      </Link>

                      <div className="wj-dvs-body">
                        <h2>
                          <Link href={`/developers/${dev.slug}`}>{dev.name}</Link>
                        </h2>
                        {dev.nameEn && <small className="wj-dvs-en">{dev.nameEn}</small>}
                        {dev.summary && <p className="wj-dvs-sum">{dev.summary}</p>}

                        <Link
                          href={`/developers/${dev.slug}`}
                          className="wj-dvs-cta"
                          title={`عرض مقال ومشاريع ${dev.name}`}
                        >
                          <span>عرض ملف المطور ومشاريعه</span>
                          <FaArrowLeft aria-hidden="true" />
                        </Link>
                      </div>
                    </article>
                  </li>
                );
              })}
            </ul>
          ) : (
            <div className="wj-dvs-empty">
              <p>لم يتم نشر مطورين بعد — أضف أول مطور من لوحة التحكم (/studio) واضغط Publish وسيظهر هنا تلقائياً.</p>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}

const css = `
.wj-dvs{--gold:#d4a63c;--gold-light:#f2d48a;--silver:#e8e8ee;--muted:#b4b4bd;
  min-height:100vh;background:#0b0d10;color:#fff;font-family:var(--font-cairo),system-ui,sans-serif}
.wj-dvs-in{max-width:1360px;margin:0 auto;padding:0 clamp(16px,3vw,32px)}
.wj-dvs-gold{background:linear-gradient(100deg,#b8892a,#f2d48a 45%,#d4a63c 70%,#f7e3a8);
  -webkit-background-clip:text;background-clip:text;color:transparent}

.wj-dvs-hero{padding:clamp(112px,13vw,146px) 0 clamp(36px,5vw,56px);
  background:radial-gradient(60% 50% at 50% 0%,rgba(212,166,60,.16),transparent 70%),#0b0d10}
.wj-dvs-bread{display:inline-flex;align-items:center;gap:10px;margin-bottom:20px;font-size:.86rem;color:var(--muted)}
.wj-dvs-bread a{color:var(--gold-light);text-decoration:none}
.wj-dvs-eyebrow{margin:0 0 10px;color:var(--gold-light);font-size:.8rem;font-weight:800;letter-spacing:.26em}
.wj-dvs-h1{margin:0 0 12px;font-size:clamp(2rem,4.2vw,3.3rem);font-weight:900;line-height:1.25}
.wj-dvs-lead{margin:0;max-width:60ch;color:var(--muted);font-size:1.05rem;line-height:1.9}

.wj-dvs-sec{padding:12px 0 clamp(64px,8vw,100px)}
.wj-dvs-grid{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:22px}
.wj-dvs-li{display:flex}
.wj-dvs-card{display:flex;flex-direction:column;width:100%;border-radius:22px;overflow:hidden;
  border:1px solid rgba(212,166,60,.36);
  background:linear-gradient(180deg,rgba(32,27,15,.9),rgba(10,11,14,.97));
  box-shadow:0 4px 0 rgba(90,67,19,.7),0 26px 46px -24px #000;transition:transform .25s,border-color .25s,box-shadow .25s}
.wj-dvs-card:hover{transform:translateY(-4px);border-color:var(--gold-light);
  box-shadow:0 4px 0 rgba(90,67,19,.75),0 0 40px -10px rgba(212,166,60,.45),0 32px 54px -22px #000}

.wj-dvs-media{position:relative;display:block;height:200px;overflow:hidden;
  background:radial-gradient(80% 70% at 30% 20%,rgba(212,166,60,.22),transparent 70%),#14120c;
  border-bottom:1px solid rgba(212,166,60,.22)}
.wj-dvs-img{object-fit:cover;transition:transform .7s cubic-bezier(.22,1,.36,1)}
.wj-dvs-card:hover .wj-dvs-img{transform:scale(1.06)}
.wj-dvs-fallback{position:absolute;inset:0;display:grid;place-items:center;font-size:3rem;color:rgba(242,212,138,.3)}

.wj-dvs-badge{position:absolute;top:14px;inset-inline-start:14px;display:inline-flex;align-items:center;gap:7px;
  padding:6px 13px;border-radius:999px;font-size:.8rem;font-weight:800;color:var(--silver);
  border:1px solid rgba(212,166,60,.55);background:rgba(10,11,14,.75);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px)}
.wj-dvs-badge svg,.wj-dvs-badge b{color:var(--gold-light)}

.wj-dvs-body{display:flex;flex-direction:column;gap:10px;padding:20px;flex:1}
.wj-dvs-body h2{margin:0;font-size:1.28rem;font-weight:800;line-height:1.35}
.wj-dvs-body h2 a{color:#fff;text-decoration:none}
.wj-dvs-body h2 a:hover{color:var(--gold-light)}
.wj-dvs-en{display:block;color:var(--gold-light);font-size:.82rem;font-weight:700;margin-top:-4px}
.wj-dvs-sum{margin:4px 0 8px;color:var(--muted);font-size:.92rem;line-height:1.8;
  display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}

.wj-dvs-cta{margin-top:auto;display:flex;align-items:center;justify-content:center;gap:10px;min-height:48px;
  border-radius:12px;border:1px solid #f2d48a;color:#1a1204;font-weight:800;font-size:.94rem;text-decoration:none;
  background:linear-gradient(180deg,#f7dc96,#d4a63c 60%,#b8892a);
  box-shadow:inset 0 1px 0 rgba(255,255,255,.55),0 3px 0 #7a5d1b;transition:transform .2s}
.wj-dvs-cta:hover{transform:translateY(-2px)}

.wj-dvs-empty{padding:48px 24px;border-radius:20px;text-align:center;color:var(--muted);
  border:1px dashed rgba(212,166,60,.4)}

@media (max-width:1024px){.wj-dvs-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media (max-width:640px){.wj-dvs-grid{grid-template-columns:1fr}}
`;