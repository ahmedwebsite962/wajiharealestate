"use client";

import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { FaArrowLeft, FaBuilding, FaLocationArrow, FaMapMarkerAlt } from "react-icons/fa";

/* الـ 3D بيتحمل في المتصفح بس */
const Scene = dynamic(() => import("./egypt-3d-scene"), {
  ssr: false,
  loading: () => <div className="wj-map-loading" aria-hidden="true" />,
});

/* ------------------------------------------------------------------ */
/* البيانات                                                            */
/* ------------------------------------------------------------------ */
export type MapCityData = {
  id: string; // نفس slug صفحة المنطقة: /areas/<id>
  name: string;
  lon: number;
  lat: number;
  projects: number;
  desc: string;
};

/* الأعداد هنا احتياطية بس — الصفحة الرئيسية بتمرر الأعداد الحقيقية من Sanity */
const DEFAULT_CITIES: MapCityData[] = [
  {
    id: "new-administrative-capital",
    name: "العاصمة الإدارية الجديدة",
    lon: 31.77,
    lat: 30.02,
    projects: 48,
    desc: "مدينة إدارية واستثمارية متكاملة تضم الحي الحكومي والحي المالي ومناطق الأعمال، وتوفر فرصاً سكنية وتجارية متنوعة لدى كبرى المطورين.",
  },
  {
    id: "new-cairo",
    name: "القاهرة الجديدة",
    lon: 31.47,
    lat: 30.03,
    projects: 62,
    desc: "امتداد عمراني راقٍ شرق القاهرة، بمجتمعات سكنية متكاملة وخدمات وجامعات ومراكز تجارية وشبكة طرق قوية.",
  },
  {
    id: "new-alamein",
    name: "العلمين الجديدة",
    lon: 28.95,
    lat: 30.83,
    projects: 27,
    desc: "وجهة الساحل الشمالي الأولى، بإطلالات مباشرة على البحر وشاليهات وفيلات ومشروعات سياحية على مدار العام.",
  },
  {
    id: "sheikh-zayed",
    name: "الشيخ زايد",
    lon: 30.97,
    lat: 30.02,
    projects: 35,
    desc: "مدينة غرب القاهرة تجمع بين الهدوء والخدمات المتكاملة، بكمبوندات سكنية فاخرة ومناطق تجارية نشطة.",
  },
  {
    id: "red-sea",
    name: "البحر الأحمر",
    lon: 33.81,
    lat: 27.26,
    projects: 0,
    desc: "وجهة سياحية وساحلية على مدار السنة، بشاليهات ووحدات فندقية ومشروعات استثمار سياحي على ساحل البحر الأحمر.",
  },
];

const REDUCED_MQ = "(prefers-reduced-motion: reduce)";
const subscribeReducedMotion = (cb: () => void) => {
  const mq = window.matchMedia(REDUCED_MQ);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
};
const getReducedMotion = () => window.matchMedia(REDUCED_MQ).matches;

const gpsUrl = (name: string) =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${name}، مصر`)}`;

/* ------------------------------------------------------------------ */
/* السكشن                                                              */
/* ------------------------------------------------------------------ */
export default function MapSection({
  cities: baseCities = DEFAULT_CITIES,
  counts,
}: {
  cities?: MapCityData[];
  /* عدد المشاريع الحقيقي لكل مدينة (slug → عدد) من Sanity */
  counts?: Record<string, number>;
}) {
  const cities = useMemo(
    () => (counts ? baseCities.map((c) => ({ ...c, projects: counts[c.id] ?? 0 })) : baseCities),
    [baseCities, counts]
  );
  const reduce = useSyncExternalStore(subscribeReducedMotion, getReducedMotion, () => false);
  const [activeId, setActiveId] = useState(cities[0].id);
  const [visible, setVisible] = useState(false);
  /* three.js تقيل (~280KB) — مبيتحملش غير لما الزائر يقرّب من الخريطة */
  const [load3d, setLoad3d] = useState(false);
  const stageRef = useRef<HTMLDivElement>(null);

  const active = cities.find((c) => c.id === activeId) ?? cities[0];
  const sceneCities = useMemo(
    () => cities.map((c) => ({ id: c.id, name: c.name, lon: c.lon, lat: c.lat })),
    [cities]
  );

  /* وقّف الرسم لما السكشن يخرج من الشاشة */
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.05 });
    io.observe(el);
    const near = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setLoad3d(true);
          near.disconnect();
        }
      },
      { rootMargin: "400px 0px" }
    );
    near.observe(el);
    return () => {
      io.disconnect();
      near.disconnect();
    };
  }, []);

  return (
    <section className="wj-map" dir="rtl" aria-labelledby="wj-map-title">
      <style>{css}</style>

      <div className="wj-map-in">
        <header className="wj-map-head wj-reveal">
          <p className="wj-map-eyebrow">
            <span aria-hidden="true" />
            3D MAP
          </p>
          <h2 id="wj-map-title" className="wj-map-title">
            اكتشف مشروعاتنا <span className="wj-map-gold">على الخريطة</span>
          </h2>
          <p className="wj-map-lead">
            اختر المدينة من القائمة أو اضغط على أي دبوس في الخريطة، وشاهد أماكن مشروعاتنا في مصر بشكل ثلاثي الأبعاد.
          </p>
        </header>

        <div className="wj-map-grid">
          {/* القائمة */}
          <nav className="wj-map-list" aria-label="اختر المدينة">
            <ul>
              {cities.map((c) => (
                <li key={c.id}>
                  <button
                    type="button"
                    className="wj-map-city"
                    aria-pressed={c.id === activeId}
                    title={`عرض ${c.name} على الخريطة`}
                    onClick={() => setActiveId(c.id)}
                  >
                    <span className="wj-map-dot" aria-hidden="true" />
                    <span className="wj-map-cname">{c.name}</span>
                    <span className="wj-map-ccount">{c.projects}</span>
                  </button>
                </li>
              ))}
            </ul>
          </nav>

          {/* بطاقة المعلومات */}
          <div className="wj-map-card" aria-live="polite">
            <div key={active.id} className="wj-map-swap">
                <div className="wj-map-card-top">
                  <h3>
                    <FaMapMarkerAlt aria-hidden="true" focusable="false" />
                    {active.name}
                  </h3>
                  <span className="wj-map-badge">
                    <FaBuilding aria-hidden="true" focusable="false" />
                    {active.projects} مشروع
                  </span>
                </div>
                <p className="wj-map-desc">{active.desc}</p>
                <div className="wj-map-btns">
                  <a
                    href={gpsUrl(active.name)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="wj-map-btn wj-map-btn-line"
                    title={`الانتقال إلى ${active.name} عبر خرائط جوجل`}
                    aria-label={`الانتقال إلى ${active.name} عبر خرائط جوجل`}
                  >
                    الانتقال عبر GPS
                    <FaLocationArrow aria-hidden="true" focusable="false" />
                  </a>
                  <Link
                    href={`/areas/${active.id}`}
                    className="wj-map-btn wj-map-btn-gold"
                    title={`مشاريع وكمبوندات ${active.name}`}
                    aria-label={`عرض مشروعات ${active.name}`}
                  >
                    عرض المشاريع
                    <FaArrowLeft aria-hidden="true" focusable="false" />
                  </Link>
                </div>
            </div>
          </div>

          {/* الخريطة */}
          <div
            ref={stageRef}
            className="wj-map-stage"
            role="img"
            aria-label="خريطة ثلاثية الأبعاد لمصر تعرض مواقع مشروعات واجهة للتسويق العقاري"
          >
            {load3d ? (
              <Scene
                cities={sceneCities}
                activeId={activeId}
                onSelect={setActiveId}
                paused={!visible}
                reduced={!!reduce}
              />
            ) : (
              <div className="wj-map-loading" aria-hidden="true" />
            )}
            <span className="wj-map-vig" aria-hidden="true" />
            <p className="wj-map-hint" aria-hidden="true">
              حرّك الماوس لتغيير الزاوية · اضغط على أي دبوس
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* الستايل                                                             */
/* ------------------------------------------------------------------ */
const css = `
.wj-map{--gold:#d4a63c;--gold-light:#f2d48a;--silver:#e8e8ee;--muted:#b4b4bd;
  position:relative;isolation:isolate;overflow:hidden;color:#fff;background:#0b0d10;
  padding:clamp(56px,8vw,110px) 0;font-family:var(--font-cairo),system-ui,sans-serif}
.wj-map::before{content:"";position:absolute;inset:0;z-index:-1;pointer-events:none;
  background:radial-gradient(50% 50% at 25% 55%,rgba(212,166,60,.14),transparent 70%),radial-gradient(35% 35% at 95% 5%,rgba(212,166,60,.08),transparent 70%)}
.wj-map-in{max-width:1360px;margin:0 auto;padding:0 clamp(16px,3vw,32px)}

.wj-map-head{max-width:760px;margin-bottom:clamp(24px,4vw,44px)}
.wj-map-eyebrow{display:flex;align-items:center;gap:12px;margin:0 0 12px;color:var(--gold-light);font-size:.8rem;font-weight:700;letter-spacing:.34em}
.wj-map-eyebrow span{width:42px;height:1px;background:linear-gradient(270deg,transparent,var(--gold))}
.wj-map-title{margin:0 0 12px;font-size:clamp(1.9rem,4vw,3.2rem);font-weight:800;line-height:1.25}
.wj-map-gold{background:linear-gradient(100deg,#b8892a,#f2d48a 45%,#d4a63c 70%,#f7e3a8);-webkit-background-clip:text;background-clip:text;color:transparent}
.wj-map-lead{margin:0;color:var(--muted);font-size:clamp(.98rem,1.3vw,1.1rem);line-height:1.9}

/* ---------- التخطيط: قائمة | بطاقة | خريطة ---------- */
.wj-map-grid{display:grid;grid-template-columns:minmax(230px,290px) minmax(250px,320px) minmax(0,1fr);gap:clamp(14px,2vw,26px);align-items:center}

/* ---------- القائمة ---------- */
.wj-map-list ul{list-style:none;margin:0;padding:0;display:grid;gap:12px}
.wj-map-city{width:100%;display:flex;align-items:center;gap:12px;min-height:56px;padding:0 16px;border-radius:14px;cursor:pointer;text-align:start;
  color:var(--silver);font:inherit;font-weight:700;font-size:.98rem;border:1px solid rgba(212,166,60,.35);
  background:linear-gradient(180deg,rgba(255,255,255,.06),rgba(255,255,255,.015));
  -webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);
  box-shadow:inset 0 1px 0 rgba(255,255,255,.1),0 3px 0 rgba(90,67,19,.7);
  transition:transform .2s,box-shadow .2s,border-color .2s,color .2s,background .2s}
.wj-map-city:hover{color:var(--gold-light);transform:translateY(-2px);border-color:var(--gold-light)}
.wj-map-city[aria-pressed="true"]{color:var(--gold-light);border-color:#f2d48a;transform:translateY(-1px);
  background:linear-gradient(180deg,rgba(212,166,60,.22),rgba(212,166,60,.06));
  box-shadow:inset 0 1px 0 rgba(255,255,255,.2),0 3px 0 #7a5d1b,0 0 28px -6px rgba(212,166,60,.55)}
.wj-map-city:active{transform:translateY(2px);box-shadow:inset 0 2px 5px rgba(0,0,0,.6)}
.wj-map-dot{flex:none;width:10px;height:10px;border-radius:50%;background:#6b5320;transition:background .2s,box-shadow .2s}
.wj-map-city[aria-pressed="true"] .wj-map-dot{background:#f2d48a;box-shadow:0 0 12px #f2d48a}
.wj-map-cname{flex:1;min-width:0}
.wj-map-ccount{flex:none;min-width:30px;padding:3px 8px;border-radius:999px;text-align:center;font-size:.78rem;font-weight:800;
  color:var(--gold-light);background:rgba(212,166,60,.12);border:1px solid rgba(212,166,60,.3)}
.wj-map-city:focus-visible,.wj-map-btn:focus-visible{outline:2px solid var(--gold-light);outline-offset:3px}

/* ---------- البطاقة ---------- */
.wj-map-card{padding:clamp(16px,2vw,22px);border-radius:22px;border:1px solid rgba(212,166,60,.45);
  background:linear-gradient(180deg,rgba(42,34,16,.72),rgba(10,9,8,.85));
  -webkit-backdrop-filter:blur(16px);backdrop-filter:blur(16px);
  box-shadow:inset 0 1px 0 rgba(255,255,255,.14),0 4px 0 rgba(90,67,19,.75),0 36px 60px -26px rgba(0,0,0,.95)}
.wj-map-card-top{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;margin-bottom:12px}
.wj-map-card h3{display:flex;align-items:center;gap:8px;margin:0;font-size:1.2rem;font-weight:800;line-height:1.4}
.wj-map-card h3 svg{color:var(--gold)}
.wj-map-badge{display:inline-flex;align-items:center;gap:6px;padding:5px 12px;border-radius:999px;font-size:.78rem;font-weight:800;color:#1a1204;
  background:linear-gradient(180deg,#f7dc96,#d4a63c);box-shadow:0 2px 0 #7a5d1b}
.wj-map-desc{margin:0 0 18px;color:var(--muted);font-size:.92rem;line-height:1.95}
.wj-map-btns{display:grid;gap:10px}
.wj-map-btn{display:flex;align-items:center;justify-content:center;gap:10px;min-height:48px;padding:0 18px;border-radius:12px;
  font-weight:800;font-size:.95rem;text-decoration:none;transition:transform .2s,box-shadow .2s,border-color .2s,color .2s}
.wj-map-btn-line{color:var(--gold-light);border:1px solid rgba(212,166,60,.7);background:rgba(212,166,60,.08)}
.wj-map-btn-line:hover{transform:translateY(-2px);border-color:var(--gold-light);box-shadow:0 10px 24px -10px rgba(212,166,60,.6)}
.wj-map-btn-gold{color:#1a1204;border:1px solid #f2d48a;background:linear-gradient(180deg,#f7dc96,#d4a63c 60%,#b8892a);
  box-shadow:inset 0 1px 0 rgba(255,255,255,.55),0 4px 0 #7a5d1b,0 12px 22px -8px rgba(212,166,60,.55)}
.wj-map-btn-gold:hover{transform:translateY(-2px);box-shadow:inset 0 1px 0 rgba(255,255,255,.55),0 6px 0 #7a5d1b,0 18px 28px -8px rgba(212,166,60,.65)}
.wj-map-btn-gold:active{transform:translateY(3px);box-shadow:inset 0 1px 0 rgba(255,255,255,.4),0 1px 0 #7a5d1b}
.wj-map-btn svg{font-size:.85rem;transition:transform .25s}
.wj-map-btn-gold:hover svg{transform:translateX(-5px)}

/* ---------- الخريطة ---------- */
.wj-map-stage{position:relative;height:clamp(420px,56vw,660px);border-radius:28px;overflow:hidden;
  border:1px solid rgba(212,166,60,.3);
  background:radial-gradient(70% 60% at 50% 55%,rgba(212,166,60,.1),transparent 70%),#07080a;
  box-shadow:inset 0 0 80px rgba(0,0,0,.85),0 40px 70px -30px rgba(0,0,0,.95)}
.wj-map-stage canvas{touch-action:pan-y}
.wj-map-loading{width:100%;height:100%}
.wj-map-vig{position:absolute;inset:0;pointer-events:none;
  background:radial-gradient(75% 75% at 50% 50%,transparent 55%,rgba(5,5,6,.75))}
.wj-map-hint{position:absolute;bottom:14px;inset-inline:0;margin:0;text-align:center;color:#8d8d96;font-size:.78rem;pointer-events:none}

/* وسم اسم المدينة فوق الدبوس */
.wj-map-tag{padding:6px 14px;border-radius:999px;white-space:nowrap;font:800 13px var(--font-cairo),system-ui,sans-serif;color:#1a1204;
  background:linear-gradient(180deg,#f7dc96,#d4a63c);box-shadow:0 3px 0 #7a5d1b,0 10px 18px -6px rgba(0,0,0,.8)}

/* ---------- تجاوب ---------- */
@media (max-width:1100px){
  .wj-map-grid{grid-template-columns:minmax(210px,260px) minmax(0,1fr);}
  .wj-map-stage{grid-column:1/-1;grid-row:1}
  .wj-map-list{grid-row:2}
  .wj-map-card{grid-row:2}
}
@media (max-width:760px){
  .wj-map-grid{grid-template-columns:1fr}
  .wj-map-stage{grid-row:1;height:clamp(360px,100vw,480px);border-radius:22px}
  .wj-map-card{grid-row:2}
  .wj-map-list{grid-row:3}
  .wj-map-list ul{grid-template-columns:1fr 1fr}
  .wj-map-city{min-height:52px;padding:0 12px;font-size:.88rem}
  .wj-map-ccount{display:none}
  .wj-map-hint{display:none}
}
@media (prefers-reduced-motion:reduce){
  .wj-map-city,.wj-map-btn{transition:none}
}
`;