"use client";

import { useEffect, useRef, useState } from "react";
import type { CSSProperties, FormEvent, PointerEvent as ReactPointerEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { IconType } from "react-icons";
import { FaCity, FaBuilding, FaUmbrellaBeach, FaSearch } from "react-icons/fa";

/* ------------------------------------------------------------------ */
/* المحتوى – عدّله من هنا                                               */
/* ------------------------------------------------------------------ */
const VIDEO_SRC = "/hero.mp4";
const POSTER = ""; // اختياري: "/hero-poster.jpg" (صورة بتظهر لحد ما الفيديو يحمّل)
const VIDEO_TITLE = "فيديو تعريفي - واجهة للتسويق العقاري";

const CATEGORIES = [
  { key: "residential", label: "سكني" },
  { key: "commercial", label: "تجاري" },
  { key: "coastal", label: "ساحلي" },
];

const AREAS = [
  { value: "new-administrative-capital", label: "العاصمة الإدارية الجديدة" },
  { value: "new-cairo", label: "القاهرة الجديدة" },
  { value: "new-alamein", label: "العلمين الجديدة" },
];

const UNIT_TYPES = ["شقة", "فيلا", "دوبلكس", "تاون هاوس", "شاليه", "محل تجاري", "مكتب إداري"];

const BUDGETS = [
  { value: "0-3", label: "حتى 3 مليون جنيه" },
  { value: "3-6", label: "من 3 إلى 6 مليون" },
  { value: "6-10", label: "من 6 إلى 10 مليون" },
  { value: "10+", label: "أكثر من 10 مليون" },
];

type AreaCard = { href: string; title: string; sub: string; Icon: IconType };
const AREA_CARDS: AreaCard[] = [
  { href: "/areas/new-administrative-capital", title: "العاصمة الإدارية الجديدة", sub: "قلب مصر الإداري والاستثماري", Icon: FaCity },
  { href: "/areas/new-cairo", title: "القاهرة الجديدة", sub: "امتداد عمراني راقٍ ومتكامل", Icon: FaBuilding },
  { href: "/areas/new-alamein", title: "العلمين الجديدة", sub: "وجهة الساحل الشمالي الأولى", Icon: FaUmbrellaBeach },
];

/* ⚠️ أرقام تجريبية – غيّرها بأرقام شركتك الحقيقية */
const STATS = [
  { value: 120, suffix: "+", label: "مشروع عقاري" },
  { value: 40, suffix: "+", label: "مطوّر شريك" },
  { value: 3000, suffix: "+", label: "عميل سعيد" },
  { value: 10, suffix: "+", label: "سنوات خبرة" },
];

const vars = (o: Record<string, string | number>) => o as CSSProperties;

/* ------------------------------------------------------------------ */
/* عدّاد الأرقام                                                        */
/* ------------------------------------------------------------------ */
function Counter({ to, suffix = "" }: { to: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      el.textContent = `${to.toLocaleString("en-US")}${suffix}`;
      return;
    }
    let raf = 0;
    const io = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      io.disconnect();
      const t0 = performance.now();
      const tick = (now: number) => {
        const p = Math.min(1, (now - t0) / 2000);
        const eased = 1 - Math.pow(1 - p, 3);
        el.textContent = `${Math.round(to * eased).toLocaleString("en-US")}${suffix}`;
        if (p < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    });
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [to, suffix]);

  return <span ref={ref}>0{suffix}</span>;
}

/* ------------------------------------------------------------------ */
/* الهيرو                                                              */
/* ------------------------------------------------------------------ */
export default function Hero() {
  const router = useRouter();
  const sectionRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [ready, setReady] = useState(false);
  const [videoSrc, setVideoSrc] = useState<string | undefined>(undefined);

  const [category, setCategory] = useState("residential");
  const [area, setArea] = useState("");
  const [unit, setUnit] = useState("");
  const [budget, setBudget] = useState("");

  /* الفيديو (7 ميجا) مبيبدأش تحميل غير بعد ما الصفحة تخلص،
     عشان ما ينافسش العنوان والخطوط على النت (ده كان سبب بطء الـ LCP) */
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    if (conn?.saveData) return;

    type IdleWin = Window & {
      requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    const w = window as IdleWin;
    let idleId: number | undefined;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const start = () => {
      if (w.requestIdleCallback) idleId = w.requestIdleCallback(() => setVideoSrc(VIDEO_SRC), { timeout: 2500 });
      else timer = setTimeout(() => setVideoSrc(VIDEO_SRC), 1200);
    };
    if (document.readyState === "complete") start();
    else window.addEventListener("load", start, { once: true });
    return () => {
      window.removeEventListener("load", start);
      if (timer) clearTimeout(timer);
      if (idleId !== undefined) w.cancelIdleCallback?.(idleId);
    };
  }, []);

  /* تشغيل الفيديو + إيقافه لما الهيرو يخرج من الشاشة (توفير أداء) */
  useEffect(() => {
    const v = videoRef.current;
    const section = sectionRef.current;
    if (!v || !section || !videoSrc) return;

    v.muted = true;
    const play = () => {
      v.play().catch(() => {});
    };
    play();

    const io = new IntersectionObserver(
      ([entry]) => (entry.isIntersecting ? play() : v.pause()),
      { threshold: 0.05 }
    );
    io.observe(section);
    return () => io.disconnect();
  }, [videoSrc]);

  const onSearch = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const p = new URLSearchParams();
    p.set("category", category);
    if (area) p.set("area", area);
    if (unit) p.set("type", unit);
    if (budget) p.set("budget", budget);
    router.push(`/projects?${p.toString()}`);
  };

  /* ميلان الكروت 3D مع الماوس */
  const stageMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const el = e.currentTarget;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    const y = (e.clientY - r.top) / r.height;
    el.style.setProperty("--ry", `${((x - 0.5) * 22).toFixed(1)}deg`);
    el.style.setProperty("--rx", `${((0.5 - y) * 16).toFixed(1)}deg`);
  };
  const stageLeave = (e: ReactPointerEvent<HTMLDivElement>) => {
    e.currentTarget.style.removeProperty("--rx");
    e.currentTarget.style.removeProperty("--ry");
  };

  return (
    <section ref={sectionRef} dir="rtl" className="wj-hero" aria-label="واجهة للتسويق العقاري">
      <style>{css}</style>

      {/* الفيديو */}
      <div className="wj-media" aria-hidden="true">
        <video
          ref={videoRef}
          className="wj-video"
          data-ready={ready}
          src={videoSrc}
          loop
          muted
          playsInline
          preload="none"
          poster={POSTER || undefined}
          title={VIDEO_TITLE}
          onLoadedData={() => setReady(true)}
        />
      </div>
      <div className="wj-veil" aria-hidden="true" />
      <span className="wj-line wj-line-a" aria-hidden="true" />
      <span className="wj-line wj-line-b" aria-hidden="true" />

      {/* المحتوى */}
      <div className="wj-main">
        <div className="wj-copy">
          <p className="wj-eyebrow wj-in" style={vars({ "--d": 0 })}>
            <span aria-hidden="true" />
            WAJIHA REAL ESTATE
            <span aria-hidden="true" />
          </p>

          <h1 className="wj-title wj-in-title">
            استثمارك العقاري الأمثل
            <br />
            <span className="wj-gold">في واجهة واحدة</span>
          </h1>

          <p className="wj-lead wj-in" style={vars({ "--d": 1 })}>
            اكتشف أحدث المشاريع السكنية والتجارية والساحلية في العاصمة الإدارية الجديدة، القاهرة
            الجديدة، والعلمين الجديدة، مع مستشار عقاري يرافقك حتى استلام وحدتك.
          </p>

          <form className="wj-panel wj-in" style={vars({ "--d": 2 })} onSubmit={onSearch} aria-label="ابحث عن عقارك">
            <div className="wj-tabs" role="radiogroup" aria-label="نوع المشروع">
              {CATEGORIES.map((c) => (
                <button
                  key={c.key}
                  type="button"
                  role="radio"
                  aria-checked={category === c.key}
                  className="wj-tab"
                  onClick={() => setCategory(c.key)}
                >
                  {c.label}
                </button>
              ))}
            </div>

            <div className="wj-fields">
              <label className="wj-fld">
                <span>المنطقة</span>
                <select value={area} onChange={(e) => setArea(e.target.value)}>
                  <option value="">كل المناطق</option>
                  {AREAS.map((a) => (
                    <option key={a.value} value={a.value}>
                      {a.label}
                    </option>
                  ))}
                </select>
              </label>

              <label className="wj-fld">
                <span>نوع الوحدة</span>
                <select value={unit} onChange={(e) => setUnit(e.target.value)}>
                  <option value="">الكل</option>
                  {UNIT_TYPES.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </label>

              <label className="wj-fld">
                <span>الميزانية</span>
                <select value={budget} onChange={(e) => setBudget(e.target.value)}>
                  <option value="">أي ميزانية</option>
                  {BUDGETS.map((b) => (
                    <option key={b.value} value={b.value}>
                      {b.label}
                    </option>
                  ))}
                </select>
              </label>

              <button type="submit" className="wj-go" title="ابحث عن عقارك">
                <FaSearch aria-hidden="true" focusable="false" />
                ابحث الآن
              </button>
            </div>
          </form>

          <div className="wj-links wj-in" style={vars({ "--d": 3 })}>
            <Link href="/areas" className="wj-link" title="تصفح كل المناطق العقارية">
              تصفح المناطق
            </Link>
            <Link href="/contact" className="wj-link wj-link-ghost" title="تحدث مع مستشار عقاري">
              تحدث مع مستشار
            </Link>
          </div>
        </div>

        {/* كروت 3D (ديسكتوب) */}
        <div className="wj-stage" onPointerMove={stageMove} onPointerLeave={stageLeave}>
          <div className="wj-stack">
            <span className="wj-ring wj-ring-a" aria-hidden="true" />
            <span className="wj-ring wj-ring-b" aria-hidden="true" />
            {AREA_CARDS.map((c, i) => (
              <Link
                key={c.href}
                href={c.href}
                className="wj-card"
                title={`مشاريع وكمبوندات ${c.title}`}
                aria-label={`استكشف مشروعات ${c.title}`}
                style={vars({
                  "--i": i,
                  "--z": `${70 - i * 28}px`,
                  "--top": `${4 + i * 31}%`,
                  "--dx": ["0%", "16%", "3%"][i],
                })}
              >
                <span className="wj-card-in">
                  <span className="wj-ico">
                    <c.Icon aria-hidden="true" focusable="false" />
                  </span>
                  <span className="wj-card-txt">
                    <strong>{c.title}</strong>
                    <small>{c.sub}</small>
                  </span>
                  <span className="wj-card-go" aria-hidden="true">
                    ‹
                  </span>
                </span>
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* الأرقام */}
      <div className="wj-stats-wrap">
        <ul className="wj-stats" aria-label="أرقام عنا">
          {STATS.map((s) => (
            <li key={s.label} className="wj-stat">
              <b>
                <Counter to={s.value} suffix={s.suffix} />
              </b>
              <span>{s.label}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* الستايل                                                             */
/* ------------------------------------------------------------------ */
const css = `
.wj-hero{
  --gold:#d4a63c;--gold-light:#f2d48a;--silver:#e8e8ee;--muted:#b4b4bd;--next-bg:#0b0d10;
  position:relative;isolation:isolate;overflow:hidden;color:#fff;background:#050506;
  margin-top:-80px; /* الهيدر العايم بيقعد فوق الفيديو */
  min-height:100svh;display:flex;flex-direction:column;
  font-family:var(--font-cairo),system-ui,sans-serif;
}

/* ---------- الفيديو والطبقات ---------- */
.wj-media{position:absolute;inset:0;z-index:-4;background:#050506}
.wj-video{width:100%;height:100%;object-fit:cover;opacity:0;transition:opacity 1.4s ease}
.wj-video[data-ready="true"]{opacity:1}
.wj-veil{position:absolute;inset:0;z-index:-3;pointer-events:none;background:
  linear-gradient(180deg,rgba(0,0,0,.6) 0,transparent 160px),
  linear-gradient(180deg,transparent 62%,var(--next-bg) 100%),
  linear-gradient(270deg,rgba(5,5,6,.9) 0%,rgba(5,5,6,.62) 45%,rgba(5,5,6,.34) 100%),
  radial-gradient(55% 60% at 82% 42%,rgba(212,166,60,.18),transparent 70%)}
.wj-line{position:absolute;z-index:-2;pointer-events:none;height:1px;width:70vmax;
  background:linear-gradient(90deg,transparent,rgba(212,166,60,.6),transparent)}
.wj-line-a{top:22%;left:-22vmax;transform:rotate(-38deg)}
.wj-line-b{bottom:20%;right:-24vmax;transform:rotate(-38deg)}

/* ---------- حركة الدخول (CSS بدل framer-motion) ----------
   العنوان H1 ظاهر من أول فريم (بيتحرك بس من غير opacity) عشان الـ LCP */
@keyframes wj-rise{from{opacity:0;transform:translateY(22px)}to{opacity:1;transform:none}}
@keyframes wj-rise-soft{from{transform:translateY(14px)}to{transform:none}}
.wj-in{animation:wj-rise .8s cubic-bezier(.22,1,.36,1) both;animation-delay:calc(.1s + var(--d,0) * .12s)}
.wj-in-title{animation:wj-rise-soft .8s cubic-bezier(.22,1,.36,1) both}

/* ---------- التخطيط ---------- */
.wj-main{flex:1;width:100%;max-width:1360px;margin:0 auto;display:grid;align-items:center;
  grid-template-columns:minmax(0,1.15fr) minmax(0,.85fr);gap:clamp(16px,4vw,64px);
  padding:130px clamp(16px,3vw,32px) 28px}
.wj-copy{max-width:680px}

.wj-eyebrow{display:flex;align-items:center;gap:12px;margin:0 0 18px;color:var(--gold-light);
  font-size:.82rem;font-weight:700;letter-spacing:.34em}
.wj-eyebrow span{width:42px;height:1px;background:linear-gradient(90deg,transparent,var(--gold))}
.wj-eyebrow span:last-child{transform:scaleX(-1)}
.wj-title{margin:0 0 18px;font-weight:800;font-size:clamp(2.3rem,5.2vw,4.6rem);line-height:1.22;
  text-shadow:0 6px 30px rgba(0,0,0,.6)}
.wj-gold{background:linear-gradient(100deg,#b8892a 0%,#f2d48a 40%,#d4a63c 65%,#f7e3a8 100%);
  -webkit-background-clip:text;background-clip:text;color:transparent;text-shadow:none}
.wj-lead{margin:0;max-width:58ch;color:var(--muted);font-size:clamp(1rem,1.35vw,1.15rem);line-height:1.95;
  text-shadow:0 2px 14px rgba(0,0,0,.7)}

/* ---------- لوحة البحث ---------- */
.wj-panel{margin-top:32px;padding:14px;border-radius:22px;border:1px solid rgba(212,166,60,.45);
  background:linear-gradient(180deg,rgba(42,34,16,.6),rgba(10,9,8,.72));
  -webkit-backdrop-filter:blur(18px) saturate(1.3);backdrop-filter:blur(18px) saturate(1.3);
  box-shadow:inset 0 1px 0 rgba(255,255,255,.15),0 4px 0 rgba(90,67,19,.75),0 38px 60px -26px rgba(0,0,0,.95)}
.wj-tabs{display:flex;gap:8px;margin-bottom:12px}
.wj-tab{padding:8px 20px;border-radius:10px;border:1px solid transparent;background:transparent;color:var(--silver);
  font:inherit;font-size:.95rem;font-weight:600;cursor:pointer;
  transition:transform .2s,box-shadow .2s,background .2s,color .2s}
.wj-tab:hover{color:var(--gold-light);background:rgba(255,255,255,.06)}
.wj-tab[aria-checked="true"]{color:#1a1204;font-weight:700;transform:translateY(-1px);border-color:#f2d48a;
  background:linear-gradient(180deg,#f7dc96,#d4a63c 60%,#b8892a);
  box-shadow:inset 0 1px 0 rgba(255,255,255,.55),0 3px 0 #7a5d1b,0 8px 16px -6px rgba(212,166,60,.55)}
.wj-tab:focus-visible,.wj-go:focus-visible,.wj-link:focus-visible,.wj-card:focus-visible{outline:2px solid var(--gold-light);outline-offset:3px}

.wj-fields{display:grid;grid-template-columns:repeat(3,minmax(0,1fr)) auto;gap:10px}
.wj-fld{display:flex;flex-direction:column;gap:2px;padding:9px 14px;border-radius:14px;
  background:rgba(0,0,0,.38);border:1px solid rgba(255,255,255,.1);transition:border-color .2s,box-shadow .2s}
.wj-fld:focus-within{border-color:var(--gold-light);box-shadow:0 0 0 3px rgba(212,166,60,.16)}
.wj-fld span{font-size:.74rem;color:var(--muted)}
.wj-fld select{appearance:none;-webkit-appearance:none;width:100%;border:0;outline:0;color:#fff;font:inherit;
  font-size:.98rem;font-weight:600;cursor:pointer;padding-inline-start:20px;
  background:transparent url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='8' fill='none' stroke='%23f2d48a' stroke-width='2'%3E%3Cpath d='M1 1l5 5 5-5'/%3E%3C/svg%3E") no-repeat left 2px center}
.wj-fld select option{color:#111}
.wj-go{display:inline-flex;align-items:center;justify-content:center;gap:10px;padding:0 28px;min-height:56px;border:1px solid #f2d48a;
  border-radius:14px;color:#1a1204;font:inherit;font-weight:800;font-size:1.02rem;cursor:pointer;
  background:linear-gradient(180deg,#f7dc96,#d4a63c 60%,#b8892a);
  box-shadow:inset 0 1px 0 rgba(255,255,255,.55),0 4px 0 #7a5d1b,0 14px 24px -8px rgba(212,166,60,.6);
  transition:transform .2s,box-shadow .2s}
.wj-go:hover{transform:translateY(-2px);box-shadow:inset 0 1px 0 rgba(255,255,255,.55),0 6px 0 #7a5d1b,0 20px 30px -8px rgba(212,166,60,.7)}
.wj-go:active{transform:translateY(3px);box-shadow:inset 0 1px 0 rgba(255,255,255,.4),0 1px 0 #7a5d1b}

.wj-links{display:flex;flex-wrap:wrap;gap:12px;margin-top:20px}
.wj-link{display:inline-flex;align-items:center;padding:12px 24px;border-radius:12px;font-weight:700;text-decoration:none;
  color:#1a1204;background:linear-gradient(135deg,#f2d48a,#d4a63c 55%,#b8892a);transition:transform .2s,box-shadow .2s}
.wj-link:hover{transform:translateY(-2px);box-shadow:0 12px 26px -8px rgba(212,166,60,.6)}
.wj-link-ghost{color:var(--silver);background:rgba(255,255,255,.05);border:1px solid rgba(232,232,238,.35);
  -webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px)}
.wj-link-ghost:hover{color:var(--gold-light);border-color:var(--gold-light);box-shadow:none}

/* ---------- كروت 3D ---------- */
.wj-stage{display:none;position:relative;height:min(560px,62vh);perspective:1400px}
.wj-stack{position:absolute;inset:0;transform-style:preserve-3d;
  transform:rotateX(var(--rx,5deg)) rotateY(var(--ry,-12deg));transition:transform .25s ease-out}
.wj-ring{position:absolute;border-radius:50%;pointer-events:none}
.wj-ring-a{inset:4% 2%;border:1px dashed rgba(212,166,60,.4);animation:wj-spin 50s linear infinite}
.wj-ring-b{inset:16% 14%;border:1px solid rgba(212,166,60,.22);animation:wj-spin 36s linear infinite reverse}
@keyframes wj-spin{from{transform:translateZ(-70px) rotate(0)}to{transform:translateZ(-70px) rotate(360deg)}}

.wj-card{position:absolute;top:var(--top);inset-inline-start:var(--dx);width:min(86%,370px);text-decoration:none;color:inherit;
  transform:translateZ(var(--z));transform-style:preserve-3d;transition:transform .3s cubic-bezier(.22,1,.36,1)}
.wj-card:hover,.wj-card:focus-visible{transform:translateZ(calc(var(--z) + 30px))}
.wj-card-in{display:flex;align-items:center;gap:16px;padding:18px 18px;border-radius:20px;
  border:1px solid rgba(212,166,60,.5);
  background:linear-gradient(145deg,rgba(48,39,18,.72),rgba(10,9,8,.78));
  -webkit-backdrop-filter:blur(16px);backdrop-filter:blur(16px);
  box-shadow:inset 0 1px 0 rgba(255,255,255,.16),0 4px 0 rgba(90,67,19,.8),0 30px 50px -20px rgba(0,0,0,.95);
  animation:wj-float 6s ease-in-out infinite;animation-delay:calc(var(--i) * -2s);
  transition:border-color .25s,box-shadow .25s}
.wj-card:hover .wj-card-in{border-color:var(--gold-light);
  box-shadow:inset 0 1px 0 rgba(255,255,255,.2),0 4px 0 rgba(90,67,19,.8),0 0 40px -6px rgba(212,166,60,.5),0 36px 56px -20px rgba(0,0,0,.95)}
@keyframes wj-float{0%,100%{transform:translateY(0)}50%{transform:translateY(-10px)}}
.wj-ico{flex:none;display:grid;place-items:center;width:58px;height:58px;border-radius:16px;font-size:1.5rem;color:#1a1204;
  background:linear-gradient(145deg,#f7dc96,#d4a63c 60%,#b8892a);
  box-shadow:inset 0 1px 0 rgba(255,255,255,.6),0 3px 0 #7a5d1b,0 10px 18px -6px rgba(0,0,0,.8)}
.wj-card-txt{flex:1;min-width:0;display:flex;flex-direction:column;gap:3px}
.wj-card-txt strong{font-size:1.08rem;font-weight:800}
.wj-card-txt small{color:var(--muted);font-size:.84rem}
.wj-card-go{color:var(--gold);font-size:1.8rem;line-height:1;transition:transform .25s}
.wj-card:hover .wj-card-go{transform:translateX(-6px)}

/* ---------- الأرقام ---------- */
.wj-stats-wrap{width:100%;max-width:1360px;margin:0 auto;padding:0 clamp(16px,3vw,32px) 28px}
.wj-stats{list-style:none;margin:0;padding:6px;display:grid;grid-template-columns:repeat(4,1fr);border-radius:20px;
  border:1px solid rgba(212,166,60,.35);
  background:linear-gradient(180deg,rgba(34,28,14,.55),rgba(8,8,8,.62));
  -webkit-backdrop-filter:blur(16px);backdrop-filter:blur(16px);
  box-shadow:inset 0 1px 0 rgba(255,255,255,.12),0 3px 0 rgba(90,67,19,.6),0 26px 44px -22px rgba(0,0,0,.9)}
.wj-stat{display:flex;flex-direction:column;align-items:center;gap:2px;padding:14px 8px;text-align:center;
  border-inline-start:1px solid rgba(212,166,60,.25)}
.wj-stat:first-child{border-inline-start:0}
.wj-stat b{font-size:clamp(1.6rem,3vw,2.4rem);font-weight:800;line-height:1.2;
  background:linear-gradient(100deg,#b8892a,#f2d48a 50%,#d4a63c);-webkit-background-clip:text;background-clip:text;color:transparent}
.wj-stat span{font-size:.9rem;color:var(--muted)}

/* ---------- تجاوب ---------- */
@media (min-width:1024px){.wj-stage{display:block}}
@media (max-width:1023px){
  .wj-main{grid-template-columns:1fr;padding-top:120px}
  .wj-copy{max-width:none}
  .wj-veil{background:
    linear-gradient(180deg,rgba(0,0,0,.6) 0,transparent 160px),
    linear-gradient(180deg,transparent 70%,var(--next-bg) 100%),
    linear-gradient(180deg,rgba(5,5,6,.72),rgba(5,5,6,.7))}
}
@media (max-width:720px){
  .wj-fields{grid-template-columns:1fr}
  .wj-go{min-height:54px}
  .wj-stats{grid-template-columns:repeat(2,1fr)}
  .wj-stat:nth-child(3){border-inline-start:0}
  .wj-stat:nth-child(n+3){border-top:1px solid rgba(212,166,60,.25)}
  .wj-eyebrow{letter-spacing:.22em}
}
@media (prefers-reduced-motion:reduce){
  .wj-ring,.wj-card-in,.wj-in,.wj-in-title{animation:none}
  .wj-stack,.wj-card,.wj-video{transition:none}
}
`;