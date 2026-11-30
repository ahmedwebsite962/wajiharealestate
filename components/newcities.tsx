"use client";

import { useEffect, useRef } from "react";
import type { CSSProperties, PointerEvent as ReactPointerEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { animate, motion, useInView, useReducedMotion } from "framer-motion";
import type { Variants } from "framer-motion";
import { FaArrowLeft, FaBuilding, FaMapMarkerAlt } from "react-icons/fa";

/* ------------------------------------------------------------------ */
/* البيانات                                                            */
/* ------------------------------------------------------------------ */
export type City = {
  slug: string; // بيروح لـ /areas/<slug>
  name: string;
  tagline: string;
  projects: number; // عدد المشاريع المتاحة
  image: string; // مسار الصورة داخل public
};

/* ⚠️ الأرقام تجريبية. في الشغل الحقيقي ابعت cities من الداتابيز:
   <NewCities cities={citiesFromDb} /> */
const DEFAULT_CITIES: City[] = [
  { slug: "new-administrative-capital", name: "العاصمة الإدارية الجديدة", tagline: "قلب مصر الإداري والاستثماري", projects: 48, image: "/New Administrative Capital at Sunset.png" },
  { slug: "new-cairo", name: "القاهرة الجديدة", tagline: "امتداد عمراني راقٍ ومتكامل", projects: 62, image: "/Sunlit Cairo Residential Boulevard.png" },
  { slug: "new-alamein", name: "العلمين الجديدة", tagline: "وجهة الساحل الشمالي الأولى", projects: 27, image: "/Alamein New City Sunset Beachscape.png" },
  { slug: "sheikh-zayed", name: "الشيخ زايد", tagline: "هدوء وفخامة غرب القاهرة", projects: 35, image: "/Sunlit Luxury Villa Boulevard.png" },
  { slug: "ain-sokhna", name: "العين السخنة", tagline: "شاليهات على البحر الأحمر", projects: 19, image: "/Sunset Luxury Resort Bay.png" },
];

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://your-domain.com";

const vars = (o: Record<string, string | number>) => o as CSSProperties;

/* ------------------------------------------------------------------ */
/* عدّاد                                                               */
/* ------------------------------------------------------------------ */
function Counter({ to }: { to: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const reduce = useReducedMotion();

  useEffect(() => {
    if (!inView || !ref.current) return;
    const el = ref.current;
    if (reduce) {
      el.textContent = to.toLocaleString("en-US");
      return;
    }
    const controls = animate(0, to, {
      duration: 1.8,
      ease: "easeOut",
      onUpdate: (v) => {
        el.textContent = Math.round(v).toLocaleString("en-US");
      },
    });
    return () => controls.stop();
  }, [inView, to, reduce]);

  return <span ref={ref}>0</span>;
}

/* ------------------------------------------------------------------ */
/* ميلان 3D                                                            */
/* ------------------------------------------------------------------ */
function tiltMove(e: ReactPointerEvent<HTMLElement>) {
  if (e.pointerType !== "mouse") return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const el = e.currentTarget;
  const r = el.getBoundingClientRect();
  const x = (e.clientX - r.left) / r.width;
  const y = (e.clientY - r.top) / r.height;
  el.style.setProperty("--ry", `${((x - 0.5) * 9).toFixed(2)}deg`);
  el.style.setProperty("--rx", `${((0.5 - y) * 9).toFixed(2)}deg`);
  el.style.setProperty("--gx", `${(x * 100).toFixed(0)}%`);
  el.style.setProperty("--gy", `${(y * 100).toFixed(0)}%`);
}
function tiltReset(e: ReactPointerEvent<HTMLElement>) {
  ["--rx", "--ry", "--gx", "--gy"].forEach((p) => e.currentTarget.style.removeProperty(p));
}

/* ------------------------------------------------------------------ */
/* حركة الدخول                                                         */
/* ------------------------------------------------------------------ */
const list: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.1 } },
};
const cell: Variants = {
  hidden: { opacity: 0, y: 36, scale: 0.97 },
  show: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] } },
};

/* ------------------------------------------------------------------ */
/* السكشن                                                              */
/* ------------------------------------------------------------------ */
export default function NewCities({ cities = DEFAULT_CITIES }: { cities?: City[] }) {
  const reduce = useReducedMotion();
  const total = cities.reduce((s, c) => s + c.projects, 0);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "استكشف المدن الجديدة",
    itemListElement: cities.map((c, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: c.name,
      url: `${SITE_URL}/areas/${c.slug}`,
    })),
  };

  return (
    <section className="wj-cx" dir="rtl" aria-labelledby="wj-cx-title">
      <style>{css}</style>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />

      <div className="wj-cx-in">
        {/* العنوان */}
        <header className="wj-cx-head">
          <div>
            <p className="wj-cx-eyebrow">
              <span aria-hidden="true" />
              NEW CITIES
            </p>
            <h2 id="wj-cx-title" className="wj-cx-title">
              استكشف <span className="wj-cx-gold">المدن الجديدة</span>
            </h2>
            <p className="wj-cx-lead">
              اختر مدينتك واطّلع على المشروعات المتاحة فيها من أكبر المطورين العقاريين في مصر.
            </p>
          </div>

          <div className="wj-cx-side">
            <div className="wj-cx-total" aria-label={`${total} مشروع في ${cities.length} مدن`}>
              <b>
                <Counter to={total} />+
              </b>
              <span>
                مشروع متاح في <strong>{cities.length}</strong> مدن
              </span>
            </div>
            <Link href="/areas" className="wj-cx-more" title="عرض كل المدن والمناطق">
              عرض كل المدن
              <FaArrowLeft aria-hidden="true" focusable="false" />
            </Link>
          </div>
        </header>

        {/* الشبكة */}
        <motion.ul
          className="wj-cx-grid"
          variants={list}
          initial={reduce ? "show" : "hidden"}
          whileInView="show"
          viewport={{ once: true, amount: 0.12 }}
        >
          {cities.map((c, i) => (
            <motion.li key={c.slug} variants={cell} className="wj-cx-li" data-big={i === 0}>
              <Link
                href={`/areas/${c.slug}`}
                className="wj-cx-card"
                title={`استكشف مشروعات ${c.name}`}
                aria-label={`${c.name} - ${c.projects} مشروع متاح`}
                style={vars({ "--n": i })}
                onPointerMove={tiltMove}
                onPointerLeave={tiltReset}
              >
                <Image
                  src={c.image}
                  alt={`صورة مدينة ${c.name}`}
                  title={`مشروعات ${c.name}`}
                  fill
                  quality={65}
                  sizes={
                    i === 0
                      ? "(max-width:640px) 92vw, (max-width:1024px) 94vw, 50vw"
                      : "(max-width:640px) 92vw, (max-width:1024px) 46vw, 25vw"
                  }
                  className="wj-cx-img"
                  onError={(e) => {
                    e.currentTarget.style.display = "none";
                  }}
                />
                <span className="wj-cx-shade" aria-hidden="true" />
                <span className="wj-cx-glare" aria-hidden="true" />

                <span className="wj-cx-badge">
                  <FaBuilding aria-hidden="true" focusable="false" />
                  {c.projects > 0 ? (
                    <>
                      <b>
                        <Counter to={c.projects} />
                      </b>
                      مشروع متاح
                    </>
                  ) : (
                    "قريباً"
                  )}
                </span>

                <span className="wj-cx-body">
                  <span className="wj-cx-text">
                    <small>
                      <FaMapMarkerAlt aria-hidden="true" focusable="false" />
                      {c.tagline}
                    </small>
                    <h3>{c.name}</h3>
                  </span>
                  <span className="wj-cx-go" aria-hidden="true">
                    <FaArrowLeft focusable="false" />
                  </span>
                </span>
              </Link>
            </motion.li>
          ))}

          {/* كارت عرض الكل */}
          <motion.li variants={cell} className="wj-cx-li wj-cx-li-all">
            <Link href="/areas" className="wj-cx-all" title="تصفح كل المناطق والمشروعات">
              <span>
                <strong>لم تجد مدينتك؟</strong>
                <small>تصفح كل المناطق والمشروعات المتاحة وابدأ رحلتك العقارية.</small>
              </span>
              <span className="wj-cx-btn">
                تصفح كل المناطق
                <FaArrowLeft aria-hidden="true" focusable="false" />
              </span>
            </Link>
          </motion.li>
        </motion.ul>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* الستايل                                                             */
/* ------------------------------------------------------------------ */
const css = `
.wj-cx{--gold:#d4a63c;--gold-light:#f2d48a;--silver:#e8e8ee;--muted:#b4b4bd;
  position:relative;isolation:isolate;overflow:hidden;color:#fff;background:#0b0d10;
  padding:clamp(56px,8vw,110px) 0;font-family:var(--font-cairo),system-ui,sans-serif}
.wj-cx::before{content:"";position:absolute;inset:0;z-index:-1;pointer-events:none;
  background:radial-gradient(50% 45% at 85% 0%,rgba(212,166,60,.12),transparent 70%),radial-gradient(40% 40% at 0% 100%,rgba(212,166,60,.08),transparent 70%)}
.wj-cx-in{max-width:1360px;margin:0 auto;padding:0 clamp(16px,3vw,32px)}

/* ---------- العنوان ---------- */
.wj-cx-head{display:flex;flex-wrap:wrap;align-items:flex-end;justify-content:space-between;gap:24px;margin-bottom:clamp(28px,4vw,48px)}
.wj-cx-eyebrow{display:flex;align-items:center;gap:12px;margin:0 0 12px;color:var(--gold-light);font-size:.8rem;font-weight:700;letter-spacing:.34em}
.wj-cx-eyebrow span{width:42px;height:1px;background:linear-gradient(270deg,transparent,var(--gold))}
.wj-cx-title{margin:0 0 12px;font-size:clamp(1.9rem,4vw,3.2rem);font-weight:800;line-height:1.25}
.wj-cx-gold{background:linear-gradient(100deg,#b8892a,#f2d48a 45%,#d4a63c 70%,#f7e3a8);-webkit-background-clip:text;background-clip:text;color:transparent}
.wj-cx-lead{margin:0;max-width:52ch;color:var(--muted);font-size:clamp(.98rem,1.3vw,1.1rem);line-height:1.9}
.wj-cx-side{display:flex;align-items:center;flex-wrap:wrap;gap:16px}
.wj-cx-total{display:flex;align-items:center;gap:12px;padding:10px 18px;border-radius:16px;border:1px solid rgba(212,166,60,.35);
  background:linear-gradient(180deg,rgba(40,33,16,.6),rgba(10,9,8,.7));
  box-shadow:inset 0 1px 0 rgba(255,255,255,.12),0 3px 0 rgba(90,67,19,.7)}
.wj-cx-total b{font-size:1.8rem;font-weight:800;line-height:1;background:linear-gradient(100deg,#b8892a,#f2d48a 50%,#d4a63c);
  -webkit-background-clip:text;background-clip:text;color:transparent}
.wj-cx-total span{font-size:.88rem;color:var(--muted);line-height:1.5}
.wj-cx-total strong{color:var(--gold-light)}
.wj-cx-more{display:inline-flex;align-items:center;gap:10px;padding:13px 22px;border-radius:12px;border:1px solid rgba(232,232,238,.3);
  color:var(--silver);font-weight:700;text-decoration:none;transition:color .2s,border-color .2s,transform .2s}
.wj-cx-more svg{transition:transform .25s}
.wj-cx-more:hover{color:var(--gold-light);border-color:var(--gold-light);transform:translateY(-2px)}
.wj-cx-more:hover svg{transform:translateX(-5px)}
.wj-cx-more:focus-visible,.wj-cx-card:focus-visible,.wj-cx-all:focus-visible{outline:2px solid var(--gold-light);outline-offset:3px}

/* ---------- الشبكة ---------- */
.wj-cx-grid{list-style:none;margin:0;padding:0;display:grid;gap:18px;
  grid-template-columns:repeat(4,minmax(0,1fr));grid-auto-rows:260px}
.wj-cx-li{min-width:0;perspective:1200px}
.wj-cx-li[data-big="true"]{grid-column:span 2;grid-row:span 2}
.wj-cx-li-all{grid-column:1/-1;grid-row:auto}

.wj-cx-card{position:relative;display:block;width:100%;height:100%;overflow:hidden;border-radius:24px;color:#fff;text-decoration:none;
  border:1px solid rgba(212,166,60,.35);
  background:radial-gradient(80% 70% at calc(20% + var(--n) * 14%) 20%,rgba(212,166,60,.22),transparent 70%),linear-gradient(145deg,#2a2210,#0b0d10);
  transform:rotateX(var(--rx,0deg)) rotateY(var(--ry,0deg));
  transition:transform .25s ease-out,border-color .3s,box-shadow .3s;
  box-shadow:0 4px 0 rgba(90,67,19,.7),0 30px 50px -26px rgba(0,0,0,.95)}
.wj-cx-card:hover,.wj-cx-card:focus-visible{border-color:var(--gold-light);
  box-shadow:0 4px 0 rgba(90,67,19,.7),0 0 46px -8px rgba(212,166,60,.45),0 36px 56px -24px rgba(0,0,0,.95)}
.wj-cx-img{object-fit:cover;transition:transform .9s cubic-bezier(.22,1,.36,1),filter .5s;filter:saturate(1.05) contrast(1.05)}
.wj-cx-card:hover .wj-cx-img{transform:scale(1.09)}
.wj-cx-shade{position:absolute;inset:0;pointer-events:none;
  background:linear-gradient(180deg,rgba(5,5,6,.35) 0%,transparent 35%,rgba(5,5,6,.92) 100%)}
.wj-cx-glare{position:absolute;inset:0;pointer-events:none;opacity:0;transition:opacity .3s;
  background:radial-gradient(circle at var(--gx,50%) var(--gy,30%),rgba(255,255,255,.18),transparent 55%)}
.wj-cx-card:hover .wj-cx-glare{opacity:1}

.wj-cx-badge{position:absolute;top:16px;inset-inline-start:16px;display:inline-flex;align-items:center;gap:8px;
  padding:8px 14px;border-radius:999px;font-size:.84rem;font-weight:700;color:var(--silver);
  border:1px solid rgba(212,166,60,.5);background:rgba(10,9,8,.6);
  -webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);
  box-shadow:inset 0 1px 0 rgba(255,255,255,.14),0 3px 0 rgba(90,67,19,.7)}
.wj-cx-badge svg{color:var(--gold-light)}
.wj-cx-badge b{font-size:1.05rem;font-weight:800;color:var(--gold-light);line-height:1}

.wj-cx-body{position:absolute;inset-inline:0;bottom:0;display:flex;align-items:flex-end;justify-content:space-between;gap:12px;padding:20px 22px}
.wj-cx-text{min-width:0;display:flex;flex-direction:column;gap:6px}
.wj-cx-text small{display:flex;align-items:center;gap:6px;color:var(--gold-light);font-size:.82rem;font-weight:600}
.wj-cx-text h3{margin:0;font-size:1.3rem;font-weight:800;line-height:1.35;text-shadow:0 2px 14px rgba(0,0,0,.7)}
.wj-cx-li[data-big="true"] .wj-cx-text h3{font-size:clamp(1.7rem,2.6vw,2.4rem)}
.wj-cx-go{flex:none;display:grid;place-items:center;width:46px;height:46px;border-radius:14px;color:#1a1204;font-size:1rem;
  background:linear-gradient(145deg,#f7dc96,#d4a63c 60%,#b8892a);
  box-shadow:inset 0 1px 0 rgba(255,255,255,.6),0 3px 0 #7a5d1b,0 10px 18px -6px rgba(0,0,0,.8);
  transition:transform .25s}
.wj-cx-card:hover .wj-cx-go{transform:translateX(-6px) translateY(-2px)}

/* كارت عرض الكل */
.wj-cx-all{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:16px;padding:24px 28px;border-radius:22px;
  color:#fff;text-decoration:none;border:1px dashed rgba(212,166,60,.5);
  background:linear-gradient(90deg,rgba(212,166,60,.12),rgba(212,166,60,.03));transition:border-color .25s,background .25s}
.wj-cx-all:hover{border-color:var(--gold-light);background:linear-gradient(90deg,rgba(212,166,60,.2),rgba(212,166,60,.05))}
.wj-cx-all span:first-child{display:flex;flex-direction:column;gap:4px}
.wj-cx-all strong{font-size:1.2rem;font-weight:800}
.wj-cx-all small{color:var(--muted);font-size:.95rem}
.wj-cx-btn{display:inline-flex;align-items:center;gap:10px;padding:13px 24px;border-radius:12px;font-weight:800;color:#1a1204;
  background:linear-gradient(180deg,#f7dc96,#d4a63c 60%,#b8892a);
  box-shadow:inset 0 1px 0 rgba(255,255,255,.55),0 3px 0 #7a5d1b,0 12px 22px -8px rgba(212,166,60,.55);transition:transform .2s}
.wj-cx-all:hover .wj-cx-btn{transform:translateY(-2px)}

/* ---------- تجاوب ---------- */
@media (max-width:1024px){
  .wj-cx-grid{grid-template-columns:repeat(2,minmax(0,1fr));grid-auto-rows:240px}
  .wj-cx-li[data-big="true"]{grid-column:span 2;grid-row:span 1}
}
@media (max-width:640px){
  .wj-cx-grid{grid-template-columns:1fr;grid-auto-rows:230px;gap:14px}
  .wj-cx-li[data-big="true"]{grid-column:auto}
  .wj-cx-side{width:100%}
  .wj-cx-all{padding:20px}
  .wj-cx-btn{width:100%;justify-content:center}
}
@media (hover:none){
  .wj-cx-card{transform:none!important}
}
@media (prefers-reduced-motion:reduce){
  .wj-cx-card,.wj-cx-img,.wj-cx-go{transition:none}
}
`;