"use client";

import { useEffect, useMemo, useState } from "react";
import type { CSSProperties, PointerEvent as ReactPointerEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import {
  FaArrowLeft,
  FaCheck,
  FaChevronLeft,
  FaChevronRight,
  FaFire,
  FaMapMarkerAlt,
  FaPause,
  FaPlay,
  FaRegClock,
} from "react-icons/fa";

/* ------------------------------------------------------------------ */
/* الأنواع والبيانات                                                    */
/* ------------------------------------------------------------------ */
export type OfferKind = "eoi" | "cash" | "installment" | "launch";

export type Offer = {
  id: string;
  kind: OfferKind;
  project: string;
  developer: string;
  location: string;
  image: string; // داخل public، مثال: /horizon.webp
  headline: string; // سطر العرض الأساسي
  seal: { big: string; small: string }; // الختم الدائري (10% / خصم كاش)
  terms: string[]; // شروط/مميزات مختصرة (3 كحد أقصى بتظهر)
  startingPrice?: string;
  endsAt?: string; // ISO date – بيظهر عدّاد تنازلي
  reserved?: number; // نسبة الحجز 0-100 (اختياري)
  href: string;
  hot?: boolean;
};

const KINDS: Record<OfferKind, { label: string; cta: string }> = {
  eoi: { label: "EOI مفتوح", cta: "سجّل اهتمامك الآن" },
  cash: { label: "خصم كاش", cta: "احجز بخصم الكاش" },
  installment: { label: "تقسيط أطول", cta: "اعرف خطة السداد" },
  launch: { label: "إطلاق جديد", cta: "احجز وحدتك الآن" },
};

const FILTERS: { key: "all" | OfferKind; label: string }[] = [
  { key: "all", label: "الكل" },
  { key: "eoi", label: KINDS.eoi.label },
  { key: "cash", label: KINDS.cash.label },
  { key: "installment", label: KINDS.installment.label },
  { key: "launch", label: KINDS.launch.label },
];

/* ⚠️ بيانات تجريبية بأسماء خيالية – استبدلها بعروضك الحقيقية (من الداتابيز أو الـ CMS)
   <HotOffers offers={offersFromDb} /> */
const DEFAULT_OFFERS: Offer[] = [
  {
    id: "o1", kind: "eoi", hot: true,
    project: "مشروع الأفق", developer: "اسم المطوّر", location: "العاصمة الإدارية الجديدة",
    image: "/horizon.webp",
    headline: "باب الـ EOI مفتوح بأسعار الإطلاق",
    seal: { big: "EOI", small: "مفتوح" },
    terms: ["تسجيل اهتمام بدون التزام", "أولوية اختيار الوحدة", "أسعار الإطلاق الحصرية"],
    startingPrice: "تبدأ من 4.5 مليون جنيه",
    endsAt: "2027-02-15T23:59:00+02:00", reserved: 68,
    href: "/projects/horizon",
  },
  {
    id: "o2", kind: "cash",
    project: "مشروع الواحة", developer: "اسم المطوّر", location: "القاهرة الجديدة",
    image: "/elwaha.webp",
    headline: "خصم إضافي عند السداد كاش",
    seal: { big: "10%", small: "خصم كاش" },
    terms: ["استلام فوري", "تشطيب كامل", "فيو لاند سكيب"],
    startingPrice: "تبدأ من 6.2 مليون جنيه",
    endsAt: "2027-01-31T23:59:00+02:00",
    href: "/projects/oasis",
  },
  {
    id: "o3", kind: "installment", hot: true,
    project: "مشروع الساحل", developer: "اسم المطوّر", location: "العلمين الجديدة",
    image: "/elsahl.webp",
    headline: "تقسيط أطول على سنوات إضافية",
    seal: { big: "12", small: "سنة تقسيط" },
    terms: ["مقدم يبدأ من 5%", "بدون فوائد", "إطلالة مباشرة على البحر"],
    startingPrice: "تبدأ من 3.9 مليون جنيه",
    endsAt: "2027-03-10T23:59:00+02:00", reserved: 41,
    href: "/projects/coast",
  },
  {
    id: "o4", kind: "launch",
    project: "مشروع الجوهرة", developer: "اسم المطوّر", location: "الشيخ زايد",
    image: "/elgawhra.webp",
    headline: "إطلاق المرحلة الأولى بأسعار خاصة",
    seal: { big: "جديد", small: "إطلاق" },
    terms: ["مساحات من 90 م²", "مدخل خاص لكل وحدة", "كمبوند متكامل الخدمات"],
    startingPrice: "تبدأ من 5.1 مليون جنيه",
    endsAt: "2027-02-28T23:59:00+02:00",
    href: "/projects/gem",
  },
];

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://wajiharealestate.com";
const vars = (o: Record<string, string | number>) => o as CSSProperties;

/* ------------------------------------------------------------------ */
/* أدوات                                                               */
/* ------------------------------------------------------------------ */
function timeLeft(end: number, now: number) {
  const s = Math.floor(Math.max(0, end - now) / 1000);
  return {
    d: Math.floor(s / 86400),
    h: Math.floor((s % 86400) / 3600),
    m: Math.floor((s % 3600) / 60),
    s: s % 60,
  };
}
const two = (n: number) => String(n).padStart(2, "0");

function tiltMove(e: ReactPointerEvent<HTMLElement>) {
  if (e.pointerType !== "mouse") return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const el = e.currentTarget;
  const r = el.getBoundingClientRect();
  const x = (e.clientX - r.left) / r.width;
  const y = (e.clientY - r.top) / r.height;
  el.style.setProperty("--ry", `${((x - 0.5) * 7).toFixed(2)}deg`);
  el.style.setProperty("--rx", `${((0.5 - y) * 7).toFixed(2)}deg`);
}
function tiltReset(e: ReactPointerEvent<HTMLElement>) {
  ["--rx", "--ry"].forEach((p) => e.currentTarget.style.removeProperty(p));
}

/* ------------------------------------------------------------------ */
/* كارت العرض                                                          */
/* ------------------------------------------------------------------ */
function OfferCard({
  o,
  now,
  clone = false,
}: {
  o: Offer;
  now: number | null;
  clone?: boolean;
}) {
  const end = o.endsAt ? Date.parse(o.endsAt) : null;
  const t = end !== null && now !== null ? timeLeft(end, now) : null;
  const cells: [string, number | undefined][] = [
    ["يوم", t?.d],
    ["ساعة", t?.h],
    ["دقيقة", t?.m],
    ["ثانية", t?.s],
  ];

  return (
    <li className="wj-of-li">
      <article
        className="wj-of-card"
        data-kind={o.kind}
        data-hot={!!o.hot}
        onPointerMove={tiltMove}
        onPointerLeave={tiltReset}
      >
        <div className="wj-of-media">
          <div className="wj-of-clip">
            <Image
              src={o.image}
              alt={`صورة ${o.project} في ${o.location}`}
              title={`${o.project} - ${o.location}`}
              fill
              sizes="(max-width:640px) 86vw, 360px"
              className="wj-of-img"
              onError={(e) => {
                e.currentTarget.style.display = "none";
              }}
            />
            <span className="wj-of-shade" aria-hidden="true" />
          </div>
          <span className="wj-of-badge">
            <i aria-hidden="true" />
            {KINDS[o.kind].label}
          </span>
          <span className="wj-of-seal" aria-hidden="true">
            <b>{o.seal.big}</b>
            <small>{o.seal.small}</small>
          </span>
        </div>

        <div className="wj-of-body">
          <div className="wj-of-top">
            <small className="wj-of-dev">{o.developer}</small>
            <h3>{o.project}</h3>
            <p className="wj-of-loc">
              <FaMapMarkerAlt aria-hidden="true" focusable="false" />
              {o.location}
            </p>
          </div>

          <p className="wj-of-headline">{o.headline}</p>

          <ul className="wj-of-terms">
            {o.terms.slice(0, 3).map((x) => (
              <li key={x}>
                <FaCheck aria-hidden="true" focusable="false" />
                {x}
              </li>
            ))}
          </ul>

          {o.startingPrice && <p className="wj-of-price">{o.startingPrice}</p>}

          {end !== null && (
            <div className="wj-of-cd" role="timer" aria-label="الوقت المتبقي على انتهاء العرض">
              <span className="wj-of-cd-l">
                <FaRegClock aria-hidden="true" focusable="false" />
                ينتهي العرض خلال
              </span>
              <div className="wj-of-cd-b">
                {cells.map(([label, v]) => (
                  <span key={label}>
                    <b>{t && v !== undefined ? two(v) : "--"}</b>
                    <small>{label}</small>
                  </span>
                ))}
              </div>
            </div>
          )}

          {typeof o.reserved === "number" && (
            <div className="wj-of-prog">
              <div className="wj-of-bar" aria-hidden="true">
                <span style={vars({ "--w": `${Math.min(100, Math.max(0, o.reserved))}%` })} />
              </div>
              <small>تم حجز {o.reserved}% من الوحدات المطروحة</small>
            </div>
          )}

          <Link
            href={o.href}
            className="wj-of-cta"
            tabIndex={clone ? -1 : undefined}
            title={`${KINDS[o.kind].cta} - ${o.project}`}
            aria-label={`${KINDS[o.kind].cta} - ${o.project}`}
          >
            {KINDS[o.kind].cta}
            <FaArrowLeft aria-hidden="true" focusable="false" />
          </Link>
        </div>
      </article>
    </li>
  );
}

/* ------------------------------------------------------------------ */
/* السكشن                                                              */
/* ------------------------------------------------------------------ */
export default function HotOffers({ offers = DEFAULT_OFFERS }: { offers?: Offer[] }) {
  const reduce = useReducedMotion();
  const [now, setNow] = useState<number | null>(null);
  const [filter, setFilter] = useState<"all" | OfferKind>("all");
  const [paused, setPaused] = useState(false);
  const [direction, setDirection] = useState<"normal" | "reverse">("normal");

  /* مؤقت واحد لكل العدّادات (بيبدأ بعد الـ mount لتفادي hydration mismatch) */
  useEffect(() => {
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  /* العروض المنتهية بتتشال تلقائياً */
  const live = useMemo(
    () => offers.filter((o) => !o.endsAt || now === null || Date.parse(o.endsAt) > now),
    [offers, now]
  );
  const visible = useMemo(
    () => (filter === "all" ? live : live.filter((o) => o.kind === filter)),
    [live, filter]
  );

  /* نضمن إن المجموعة الواحدة تملأ الشاشة بالكامل عشان الحركة تكون متصلة بلا فراغات */
  const marqueeSet = useMemo(() => {
    if (visible.length === 0) return [];
    const repeat = Math.max(1, Math.ceil(4 / visible.length));
    const list: { offer: Offer; key: string; isRepeat: boolean }[] = [];
    for (let r = 0; r < repeat; r++) {
      visible.forEach((offer) => {
        list.push({ offer, key: `${r}-${offer.id}`, isRepeat: r > 0 });
      });
    }
    return list;
  }, [visible]);

  /* سرعة ثابتة ومتزنة مهما تغير عدد الكروت */
  const durationSec = Math.max(26, marqueeSet.length * 7.5);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "العروض الحصرية وأحدث الطروحات العقارية",
    itemListElement: offers.map((o, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: `${o.project} - ${o.headline}`,
      url: `${SITE_URL}${o.href}`,
    })),
  };

  const tickerItems = live.length ? live : offers;

  return (
    <section className="wj-of" dir="rtl" aria-labelledby="wj-of-title">
      <style>{css}</style>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />

      {/* شريط الأخبار العلوي */}
      <div className="wj-of-ticker" aria-hidden="true">
        <div className="wj-of-tick-track">
          {[0, 1].map((n) => (
            <div className="wj-of-tick-set" key={n}>
              {tickerItems.map((o) => (
                <span key={`${n}-${o.id}`}>
                  <FaFire focusable="false" />
                  {o.project}: {o.headline}
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      <div className="wj-of-in">
        <motion.header
          className="wj-of-head"
          initial={reduce ? false : { opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        >
          <div>
            <p className="wj-of-eyebrow">
              <i aria-hidden="true" />
              عروض ساخنة
            </p>
            <h2 id="wj-of-title" className="wj-of-title">
              العروض الحصرية <span className="wj-of-gold">وأحدث الطروحات</span>
            </h2>
            <p className="wj-of-lead">
              مشروعات مفتوحة للحجز الآن، وخصومات كاش وسنوات تقسيط إضافية لفترة محدودة. احجز قبل انتهاء العرض.
            </p>
          </div>

          {/* أزرار التحكم في الشريط المتحرك (اتجاه + إيقاف/تشغيل) */}
          <div className="wj-of-ctrl">
            <button
              type="button"
              className="wj-of-arrow"
              data-active={direction === "normal" && !paused}
              aria-label="تحريك الشريط لليمين"
              title="تحريك الشريط لليمين"
              onClick={() => {
                setDirection("normal");
                setPaused(false);
              }}
            >
              <FaChevronRight aria-hidden="true" focusable="false" />
            </button>
            <button
              type="button"
              className="wj-of-arrow"
              data-active={paused}
              aria-label={paused ? "تشغيل الشريط المتحرك" : "إيقاف الشريط مؤقتاً"}
              title={paused ? "تشغيل الشريط المتحرك" : "إيقاف الشريط مؤقتاً"}
              aria-pressed={paused}
              onClick={() => setPaused((p) => !p)}
            >
              {paused ? (
                <FaPlay aria-hidden="true" focusable="false" />
              ) : (
                <FaPause aria-hidden="true" focusable="false" />
              )}
            </button>
            <button
              type="button"
              className="wj-of-arrow"
              data-active={direction === "reverse" && !paused}
              aria-label="تحريك الشريط لليسار"
              title="تحريك الشريط لليسار"
              onClick={() => {
                setDirection("reverse");
                setPaused(false);
              }}
            >
              <FaChevronLeft aria-hidden="true" focusable="false" />
            </button>
          </div>
        </motion.header>

        {/* الفلاتر */}
        <div className="wj-of-tabs" role="radiogroup" aria-label="نوع العرض">
          {FILTERS.map((f) => (
            <button
              key={f.key}
              type="button"
              role="radio"
              aria-checked={filter === f.key}
              className="wj-of-tab"
              onClick={() => setFilter(f.key)}
            >
              {f.label}
            </button>
          ))}
        </div>

        {/* شريط الكروت المتحرك (بنفس الكروت وارتفاعها تماماً) */}
        {visible.length > 0 ? (
          <div
            className="wj-of-marquee"
            data-paused={paused}
            aria-label="شريط العروض والطروحات المتحرك"
          >
            <div
              key={filter}
              className="wj-of-marquee-track"
              style={vars({
                "--dur": `${durationSec}s`,
                "--dir": direction,
              })}
            >
              {/* المجموعة الأساسية */}
              <ul className="wj-of-marquee-set">
                {marqueeSet.map((item) => (
                  <OfferCard
                    key={`a-${item.key}`}
                    o={item.offer}
                    now={now}
                    clone={item.isRepeat}
                  />
                ))}
              </ul>

              {/* النسخة المتصلة للّفة اللانهائية */}
              <ul className="wj-of-marquee-set wj-of-marquee-clone" aria-hidden="true">
                {marqueeSet.map((item) => (
                  <OfferCard
                    key={`b-${item.key}`}
                    o={item.offer}
                    now={now}
                    clone
                  />
                ))}
              </ul>
            </div>
          </div>
        ) : (
          <p className="wj-of-empty">لا توجد عروض من هذا النوع حالياً، تابعنا قريباً.</p>
        )}

        <div className="wj-of-foot">
          <p>* العروض والأسعار قابلة للتغيير وسارية حتى انتهاء المدة أو نفاد الكمية، وتخضع لشروط المطوّر.</p>
          <Link href="/offers" className="wj-of-all" title="عرض كل العروض والطروحات">
            عرض كل العروض
            <FaArrowLeft aria-hidden="true" focusable="false" />
          </Link>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* الستايل                                                             */
/* ------------------------------------------------------------------ */
const css = `
.wj-of{--gold:#d4a63c;--gold-light:#f2d48a;--silver:#e8e8ee;--muted:#b4b4bd;
  position:relative;isolation:isolate;overflow:hidden;color:#fff;
  background:linear-gradient(180deg,#0b0d10 0%,#130e04 45%,#0b0d10 100%);
  padding-bottom:clamp(48px,7vw,96px);font-family:var(--font-cairo),system-ui,sans-serif}
.wj-of::before{content:"";position:absolute;inset:0;z-index:-1;pointer-events:none;
  background:radial-gradient(45% 40% at 50% 38%,rgba(212,166,60,.16),transparent 70%)}
.wj-of-in{max-width:1360px;margin:0 auto;padding:clamp(40px,6vw,72px) clamp(16px,3vw,32px) 0}

/* ---------- الشريط الإخباري العلوي ---------- */
.wj-of-ticker{overflow:hidden;border-block:1px solid rgba(255,255,255,.35);color:#1a1204;
  background:linear-gradient(90deg,#b8892a,#f2d48a 50%,#b8892a)}
.wj-of-tick-track{display:flex;width:max-content;animation:wj-of-mq 45s linear infinite}
.wj-of-ticker:hover .wj-of-tick-track{animation-play-state:paused}
.wj-of-tick-set{display:flex;flex:none}
.wj-of-tick-set span{display:inline-flex;align-items:center;gap:10px;padding:11px 28px;font-weight:800;font-size:.95rem;white-space:nowrap;
  border-inline-end:1px solid rgba(26,18,4,.25)}
@keyframes wj-of-mq{from{transform:translate3d(0,0,0)}to{transform:translate3d(50%,0,0)}}

/* ---------- العنوان ---------- */
.wj-of-head{display:flex;flex-wrap:wrap;align-items:flex-end;justify-content:space-between;gap:24px;margin-bottom:26px}
.wj-of-eyebrow{display:inline-flex;align-items:center;gap:10px;margin:0 0 14px;padding:6px 14px;border-radius:999px;
  color:#ffb08a;font-size:.85rem;font-weight:800;border:1px solid rgba(255,122,69,.45);background:rgba(255,122,69,.1)}
.wj-of-eyebrow i{width:9px;height:9px;border-radius:50%;background:#ff7a45;box-shadow:0 0 0 0 rgba(255,122,69,.7);animation:wj-of-pulse 1.6s infinite}
@keyframes wj-of-pulse{70%{box-shadow:0 0 0 10px rgba(255,122,69,0)}100%{box-shadow:0 0 0 0 rgba(255,122,69,0)}}
.wj-of-title{margin:0 0 12px;font-size:clamp(1.9rem,4vw,3.2rem);font-weight:800;line-height:1.25}
.wj-of-gold{background:linear-gradient(100deg,#b8892a,#f2d48a 45%,#d4a63c 70%,#f7e3a8);-webkit-background-clip:text;background-clip:text;color:transparent}
.wj-of-lead{margin:0;max-width:56ch;color:var(--muted);font-size:clamp(.98rem,1.3vw,1.1rem);line-height:1.9}
.wj-of-ctrl{display:flex;gap:10px}
.wj-of-arrow{display:grid;place-items:center;width:48px;height:48px;border-radius:14px;border:1px solid rgba(212,166,60,.55);
  color:var(--gold-light);font-size:.95rem;cursor:pointer;
  background:radial-gradient(circle at 30% 18%,rgba(255,255,255,.16),transparent 55%),linear-gradient(145deg,#2c2517,#0c0b08);
  box-shadow:0 1px 0 #8a6a1f,0 2px 0 #7a5d1b,0 3px 0 #6a5017,0 4px 0 #5a4313,0 10px 16px -4px rgba(0,0,0,.75),inset 0 1px 0 rgba(255,255,255,.2);
  transition:transform .18s,box-shadow .2s,color .2s,border-color .2s}
.wj-of-arrow:hover{transform:translateY(-3px);color:#fff}
.wj-of-arrow:active{transform:translateY(2px);box-shadow:0 1px 0 #6a5017,0 4px 8px -2px rgba(0,0,0,.7)}
.wj-of-arrow[data-active="true"]{border-color:#f2d48a;color:#fff;box-shadow:0 1px 0 #8a6a1f,0 2px 0 #7a5d1b,0 3px 0 #6a5017,0 4px 0 #5a4313,0 0 18px -2px rgba(212,166,60,.6)}
.wj-of-arrow:focus-visible,.wj-of-tab:focus-visible,.wj-of-cta:focus-visible,.wj-of-all:focus-visible{outline:2px solid var(--gold-light);outline-offset:3px}

/* ---------- الفلاتر ---------- */
.wj-of-tabs{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:6px}
.wj-of-tab{padding:9px 20px;border-radius:999px;border:1px solid rgba(212,166,60,.3);background:rgba(255,255,255,.04);color:var(--silver);
  font:inherit;font-size:.92rem;font-weight:700;cursor:pointer;transition:transform .2s,box-shadow .2s,background .2s,color .2s,border-color .2s}
.wj-of-tab:hover{color:var(--gold-light);border-color:var(--gold-light)}
.wj-of-tab[aria-checked="true"]{color:#1a1204;border-color:#f2d48a;transform:translateY(-1px);
  background:linear-gradient(180deg,#f7dc96,#d4a63c 60%,#b8892a);
  box-shadow:inset 0 1px 0 rgba(255,255,255,.55),0 3px 0 #7a5d1b,0 8px 16px -6px rgba(212,166,60,.55)}

/* ---------- شريط الكروت المتحرك (Infinite Marquee) ---------- */
.wj-of-marquee{position:relative;overflow:hidden;padding:26px 0 38px;
  -webkit-mask-image:linear-gradient(90deg,transparent 0%,#000 3.5%,#000 96.5%,transparent 100%);
  mask-image:linear-gradient(90deg,transparent 0%,#000 3.5%,#000 96.5%,transparent 100%)}
.wj-of-marquee-track{display:flex;width:max-content;will-change:transform;
  animation-name:wj-of-mq;animation-duration:var(--dur,30s);animation-timing-function:linear;
  animation-iteration-count:infinite;animation-direction:var(--dir,normal)}
.wj-of-marquee:hover .wj-of-marquee-track,
.wj-of-marquee:focus-within .wj-of-marquee-track,
.wj-of-marquee[data-paused="true"] .wj-of-marquee-track{animation-play-state:paused}

.wj-of-marquee-set{list-style:none;margin:0;padding:0;padding-inline-end:20px;display:flex;flex:none;align-items:stretch;gap:20px}
.wj-of-li{flex:0 0 min(360px,86vw);display:flex}
.wj-of-empty{padding:48px 0;text-align:center;color:var(--muted)}

/* ---------- الكارت (نفس التصميم والارتفاع تماماً) ---------- */
.wj-of-card{--k:#f2d48a;position:relative;display:flex;flex-direction:column;width:100%;border-radius:24px;
  border:1px solid rgba(212,166,60,.4);
  background:linear-gradient(180deg,rgba(40,33,16,.92),rgba(10,9,8,.97));
  box-shadow:0 4px 0 rgba(90,67,19,.75),0 30px 50px -26px #000;
  transform:perspective(1100px) rotateX(var(--rx,0deg)) rotateY(var(--ry,0deg));
  transition:transform .25s ease-out,border-color .3s,box-shadow .3s}
.wj-of-card:hover{border-color:var(--gold-light);box-shadow:0 4px 0 rgba(90,67,19,.75),0 0 44px -8px rgba(212,166,60,.45),0 36px 56px -24px #000}
.wj-of-card[data-kind="eoi"]{--k:#f2d48a}
.wj-of-card[data-kind="cash"]{--k:#5fe0a0}
.wj-of-card[data-kind="installment"]{--k:#8fd3ff}
.wj-of-card[data-kind="launch"]{--k:#ff8a5c}
.wj-of-card[data-hot="true"]{animation:wj-of-glow 2.6s ease-in-out infinite}
@keyframes wj-of-glow{50%{box-shadow:0 4px 0 rgba(90,67,19,.75),0 0 38px -4px rgba(212,166,60,.55),0 30px 50px -26px #000}}

.wj-of-media{position:relative;height:200px;border-radius:23px 23px 0 0}
.wj-of-clip{position:absolute;inset:0;overflow:hidden;border-radius:23px 23px 0 0;
  background:radial-gradient(80% 70% at 30% 20%,rgba(212,166,60,.25),transparent 70%),linear-gradient(145deg,#2a2210,#0b0d10)}
.wj-of-img{object-fit:cover;transition:transform .9s cubic-bezier(.22,1,.36,1)}
.wj-of-card:hover .wj-of-img{transform:scale(1.07)}
.wj-of-shade{position:absolute;inset:0;pointer-events:none;background:linear-gradient(180deg,rgba(5,5,6,.45),transparent 40%,rgba(10,9,8,.75))}
.wj-of-badge{position:absolute;top:14px;inset-inline-start:14px;display:inline-flex;align-items:center;gap:8px;padding:7px 14px;border-radius:999px;
  font-size:.82rem;font-weight:800;color:var(--k);border:1px solid var(--k);background:rgba(10,9,8,.7);
  -webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px)}
.wj-of-badge i{width:7px;height:7px;border-radius:50%;background:var(--k);box-shadow:0 0 10px var(--k)}

.wj-of-seal{position:absolute;z-index:3;bottom:-34px;inset-inline-end:18px;display:flex;flex-direction:column;align-items:center;justify-content:center;
  width:88px;height:88px;border-radius:50%;color:#1a1204;transform:rotate(-8deg);text-align:center;line-height:1.1;
  background:radial-gradient(circle at 32% 25%,#fff3c4,#f2d48a 35%,#d4a63c 70%,#a87a1f);
  box-shadow:inset 0 2px 0 rgba(255,255,255,.65),inset 0 -6px 10px rgba(122,93,27,.55),0 4px 0 #7a5d1b,0 14px 22px -6px rgba(0,0,0,.85)}
.wj-of-seal b{font-size:1.45rem;font-weight:900}
.wj-of-seal small{font-size:.7rem;font-weight:800}

.wj-of-body{display:flex;flex-direction:column;gap:14px;padding:22px 20px 20px;flex:1}
.wj-of-top{padding-inline-end:100px}
.wj-of-dev{display:block;color:var(--gold-light);font-size:.8rem;font-weight:700;margin-bottom:2px}
.wj-of-top h3{margin:0;font-size:1.35rem;font-weight:800;line-height:1.3}
.wj-of-loc{display:flex;align-items:center;gap:6px;margin:6px 0 0;color:var(--muted);font-size:.88rem}
.wj-of-loc svg{color:var(--gold)}
.wj-of-headline{margin:0;font-size:1.02rem;font-weight:800;color:#fff;line-height:1.6}
.wj-of-terms{list-style:none;margin:0;padding:0;display:grid;gap:6px}
.wj-of-terms li{display:flex;align-items:center;gap:10px;color:var(--silver);font-size:.9rem}
.wj-of-terms svg{flex:none;padding:3px;width:18px;height:18px;border-radius:50%;color:#1a1204;background:var(--k)}
.wj-of-price{margin:0;padding-top:12px;border-top:1px dashed rgba(212,166,60,.35);color:var(--gold-light);font-size:1.12rem;font-weight:800}

.wj-of-cd{padding:12px;border-radius:14px;background:rgba(0,0,0,.4);border:1px solid rgba(255,255,255,.08)}
.wj-of-cd-l{display:flex;align-items:center;gap:8px;margin-bottom:8px;color:var(--muted);font-size:.8rem;font-weight:600}
.wj-of-cd-l svg{color:var(--k)}
.wj-of-cd-b{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;direction:ltr}
.wj-of-cd-b span{display:flex;flex-direction:column;align-items:center;gap:2px;padding:8px 0;border-radius:10px;
  background:linear-gradient(180deg,rgba(255,255,255,.08),rgba(255,255,255,.02));border:1px solid rgba(212,166,60,.25);
  box-shadow:inset 0 1px 0 rgba(255,255,255,.1)}
.wj-of-cd-b b{font-size:1.3rem;font-weight:800;line-height:1;font-variant-numeric:tabular-nums;color:#fff}
.wj-of-cd-b small{font-size:.68rem;color:var(--muted)}

.wj-of-prog small{display:block;margin-top:6px;color:var(--muted);font-size:.8rem}
.wj-of-bar{height:8px;border-radius:999px;background:rgba(255,255,255,.1);overflow:hidden}
.wj-of-bar span{display:block;height:100%;width:var(--w);border-radius:inherit;background:linear-gradient(90deg,#b8892a,#f2d48a)}

.wj-of-cta{position:relative;overflow:hidden;margin-top:auto;display:flex;align-items:center;justify-content:center;gap:12px;
  min-height:52px;border-radius:14px;border:1px solid #f2d48a;color:#1a1204;font-weight:800;font-size:1.02rem;text-decoration:none;
  background:linear-gradient(180deg,#f7dc96,#d4a63c 60%,#b8892a);
  box-shadow:inset 0 1px 0 rgba(255,255,255,.55),0 4px 0 #7a5d1b,0 14px 24px -8px rgba(212,166,60,.6);
  transition:transform .2s,box-shadow .2s}
.wj-of-cta::after{content:"";position:absolute;inset:0;transform:translateX(120%) skewX(-20deg);
  background:linear-gradient(90deg,transparent,rgba(255,255,255,.55),transparent);animation:wj-of-shine 3.2s ease-in-out infinite}
@keyframes wj-of-shine{0%,55%{transform:translateX(120%) skewX(-20deg)}100%{transform:translateX(-140%) skewX(-20deg)}}
.wj-of-cta svg{transition:transform .25s}
.wj-of-cta:hover{transform:translateY(-2px);box-shadow:inset 0 1px 0 rgba(255,255,255,.55),0 6px 0 #7a5d1b,0 20px 30px -8px rgba(212,166,60,.7)}
.wj-of-cta:hover svg{transform:translateX(-6px)}
.wj-of-cta:active{transform:translateY(3px);box-shadow:inset 0 1px 0 rgba(255,255,255,.4),0 1px 0 #7a5d1b}

/* ---------- الفوتر ---------- */
.wj-of-foot{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:16px}
.wj-of-foot p{margin:0;max-width:70ch;color:#8d8d96;font-size:.8rem;line-height:1.8}
.wj-of-all{display:inline-flex;align-items:center;gap:10px;padding:12px 22px;border-radius:12px;border:1px solid rgba(232,232,238,.3);
  color:var(--silver);font-weight:700;text-decoration:none;transition:color .2s,border-color .2s,transform .2s}
.wj-of-all:hover{color:var(--gold-light);border-color:var(--gold-light);transform:translateY(-2px)}
.wj-of-all svg{transition:transform .25s}
.wj-of-all:hover svg{transform:translateX(-5px)}

/* ---------- تجاوب ---------- */
@media (max-width:640px){
  .wj-of-marquee{-webkit-mask-image:none;mask-image:none}
  .wj-of-marquee-set{gap:14px;padding-inline-end:14px}
  .wj-of-media{height:180px}
}
@media (hover:none){.wj-of-card{transform:none!important}}
@media (prefers-reduced-motion:reduce){
  .wj-of-tick-track,.wj-of-marquee-track,.wj-of-card[data-hot="true"],.wj-of-cta::after,.wj-of-eyebrow i{animation:none}
  .wj-of-marquee{overflow-x:auto;-webkit-mask-image:none;mask-image:none}
  .wj-of-marquee-clone{display:none}
  .wj-of-card,.wj-of-img{transition:none}
}
`;