"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { CSSProperties } from "react";
import { animate, motion, useReducedMotion } from "framer-motion";
import { FaCheck, FaCopy, FaExclamationTriangle, FaWhatsapp } from "react-icons/fa";

/* ------------------------------------------------------------------ */
/* الإعدادات                                                           */
/* ------------------------------------------------------------------ */
/* رقم واتساب فريق المبيعات بالصيغة الدولية بدون + (مثال مصر: 201001234567) */
const WHATSAPP_NUMBER = "201063077976";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://your-domain.com";

const BUDGET_MIN = 1_000_000;
const BUDGET_MAX = 30_000_000;
const BUDGET_STEP = 100_000;
const DOWN_MAX = 60;
const QUICK_BUDGETS = [3_000_000, 5_000_000, 8_000_000, 12_000_000, 20_000_000];

export type Project = {
  id: string;
  name: string;
  location: string;
  minPrice: number; // أقل سعر وحدة متاحة
  maxPrice: number; // أعلى سعر وحدة متاحة
  cashDiscount: number; // % خصم الكاش
  minDown: number; // % أقل مقدم
  maxYears: number; // أقصى مدة تقسيط
  markupPerYear: number; // % زيادة سنوية على السعر بالتقسيط (0 = بدون فوائد)
};

/* ⚠️ بيانات تجريبية بأسماء خيالية – استبدلها ببيانات مشروعاتك الحقيقية
   <InstallmentCalculator projects={projectsFromDb} /> */
const DEFAULT_PROJECTS: Project[] = [
  { id: "horizon", name: "مشروع الأفق", location: "العاصمة الإدارية الجديدة", minPrice: 4_500_000, maxPrice: 12_000_000, cashDiscount: 8, minDown: 5, maxYears: 10, markupPerYear: 0 },
  { id: "oasis", name: "مشروع الواحة", location: "القاهرة الجديدة", minPrice: 6_200_000, maxPrice: 15_000_000, cashDiscount: 10, minDown: 10, maxYears: 8, markupPerYear: 0 },
  { id: "coast", name: "مشروع الساحل", location: "العلمين الجديدة", minPrice: 3_900_000, maxPrice: 9_000_000, cashDiscount: 5, minDown: 5, maxYears: 12, markupPerYear: 0 },
  { id: "gem", name: "مشروع الجوهرة", location: "الشيخ زايد", minPrice: 5_100_000, maxPrice: 11_000_000, cashDiscount: 7, minDown: 10, maxYears: 9, markupPerYear: 2 },
];

type Freq = "month" | "quarter";

const vars = (o: Record<string, string | number>) => o as CSSProperties;
const fmt = (n: number) => Math.round(n).toLocaleString("en-US");
const money = (n: number) => `${fmt(n)} ج.م`;
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const pct = (v: number, a: number, b: number) => (b === a ? 0 : ((v - a) / (b - a)) * 100);

/* ------------------------------------------------------------------ */
/* الحسابات                                                            */
/* ------------------------------------------------------------------ */
type Plan = {
  p: Project;
  effDown: number;
  effYears: number;
  n: number;
  total: number; // إجمالي السداد بالتقسيط
  down: number;
  remaining: number;
  inst: number;
  cash: number;
  saving: number;
  clampedDown: boolean;
  clampedYears: boolean;
  range: "low" | "high" | null;
};

function calc(p: Project, budget: number, downPct: number, years: number, freq: Freq): Plan {
  const effDown = Math.max(downPct, p.minDown);
  const effYears = clamp(years, 1, p.maxYears);
  const n = effYears * (freq === "month" ? 12 : 4);
  const total = budget * (1 + (p.markupPerYear / 100) * effYears);
  const down = (budget * effDown) / 100;
  const remaining = Math.max(0, total - down);
  const cash = budget * (1 - p.cashDiscount / 100);
  return {
    p,
    effDown,
    effYears,
    n,
    total,
    down,
    remaining,
    inst: remaining / n,
    cash,
    saving: total - cash,
    clampedDown: effDown !== downPct,
    clampedYears: effYears !== years,
    range: budget < p.minPrice ? "low" : budget > p.maxPrice ? "high" : null,
  };
}

function buildMessage(plans: Plan[], budget: number, freq: Freq, name: string) {
  const per = freq === "month" ? "الشهري" : "الربع سنوي";
  const L: string[] = [
    "مرحباً فريق واجهة للتسويق العقاري 👋",
    "أرغب في الاستفسار بناءً على حاسبة الأقساط بالموقع:",
    "",
  ];
  if (name.trim()) L.push(`الاسم: ${name.trim()}`);
  L.push(`الميزانية / سعر الوحدة: ${money(budget)}`, "");
  plans.forEach((pl, i) => {
    L.push(
      `${plans.length > 1 ? `(${i + 1}) ` : ""}📌 ${pl.p.name} - ${pl.p.location}`,
      `• المقدم: ${pl.effDown}% = ${money(pl.down)}`,
      `• مدة التقسيط: ${pl.effYears} سنة (${pl.n} قسط)`,
      `• القسط ${per}: ${money(pl.inst)}`,
      `• إجمالي السداد بالتقسيط: ${money(pl.total)}`,
      `• سعر الكاش بعد خصم ${pl.p.cashDiscount}%: ${money(pl.cash)}`,
      `• التوفير عند الدفع كاش: ${money(pl.saving)}`,
      ""
    );
  });
  L.push("برجاء التواصل معي لتأكيد التفاصيل والعروض المتاحة. شكراً.");
  return L.join("\n");
}

/* ------------------------------------------------------------------ */
/* رقم متحرك                                                           */
/* ------------------------------------------------------------------ */
function AnimatedNumber({ value }: { value: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const prev = useRef(value);
  const reduce = useReducedMotion();
  const [initial] = useState(() => fmt(value)); // ثابت علشان React ما يكتبش فوق التحريك

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (reduce) {
      el.textContent = fmt(value);
      prev.current = value;
      return;
    }
    const c = animate(prev.current, value, {
      duration: 0.45,
      ease: "easeOut",
      onUpdate: (v) => {
        el.textContent = fmt(v);
      },
    });
    prev.current = value;
    return () => c.stop();
  }, [value, reduce]);

  return <span ref={ref}>{initial}</span>;
}

/* ------------------------------------------------------------------ */
/* كارت النتيجة                                                        */
/* ------------------------------------------------------------------ */
function PlanCard({
  plan,
  freq,
  tags,
}: {
  plan: Plan;
  freq: Freq;
  tags: string[];
}) {
  const per = freq === "month" ? "الشهري" : "الربع سنوي";
  const downShare = pct(plan.down, 0, plan.total);
  const cashMark = pct(plan.cash, 0, plan.total);

  return (
    <article className="wj-cc-plan">
      <header className="wj-cc-plan-h">
        <div>
          <h3>{plan.p.name}</h3>
          <p>{plan.p.location}</p>
        </div>
        {tags.length > 0 && (
          <div className="wj-cc-tags">
            {tags.map((t) => (
              <span key={t}>
                <FaCheck aria-hidden="true" focusable="false" />
                {t}
              </span>
            ))}
          </div>
        )}
      </header>

      <div className="wj-cc-boxes">
        <div className="wj-cc-box wj-cc-inst">
          <small>القسط {per}</small>
          <strong>
            <AnimatedNumber value={plan.inst} />
            <em>ج.م</em>
          </strong>
          <ul>
            <li>
              <span>المقدم ({plan.effDown}%)</span>
              <b>{money(plan.down)}</b>
            </li>
            <li>
              <span>عدد الأقساط</span>
              <b>{plan.n} قسط</b>
            </li>
            <li>
              <span>إجمالي السداد بالتقسيط</span>
              <b>{money(plan.total)}</b>
            </li>
          </ul>
        </div>

        <div className="wj-cc-box wj-cc-cash">
          <small>سعر الكاش بعد خصم {plan.p.cashDiscount}%</small>
          <strong>
            <AnimatedNumber value={plan.cash} />
            <em>ج.م</em>
          </strong>
          <p className="wj-cc-save">
            {plan.saving > 0 ? (
              <>
                توفّر <b>{money(plan.saving)}</b> مقارنة بالتقسيط
              </>
            ) : (
              "لا يوجد فرق بين الكاش والتقسيط"
            )}
          </p>
        </div>
      </div>

      {/* شريط توضيحي */}
      <div className="wj-cc-viz" aria-hidden="true">
        <div className="wj-cc-bar">
          <span className="d" style={{ width: `${downShare}%` }} />
          <span className="i" style={{ width: `${100 - downShare}%` }} />
          <i className="mk" style={{ insetInlineStart: `${cashMark}%` }} />
        </div>
        <div className="wj-cc-leg">
          <span>
            <i className="d" />
            المقدم
          </span>
          <span>
            <i className="i" />
            الأقساط
          </span>
          <span>
            <i className="mk" />
            سعر الكاش
          </span>
        </div>
      </div>

      {(plan.clampedDown || plan.clampedYears || plan.range) && (
        <ul className="wj-cc-notes">
          {plan.clampedDown && (
            <li>
              <FaExclamationTriangle aria-hidden="true" focusable="false" />
              أقل مقدم في هذا المشروع {plan.p.minDown}% (تم الحساب عليه).
            </li>
          )}
          {plan.clampedYears && (
            <li>
              <FaExclamationTriangle aria-hidden="true" focusable="false" />
              أقصى مدة تقسيط في هذا المشروع {plan.p.maxYears} سنوات (تم الحساب عليها).
            </li>
          )}
          {plan.range && (
            <li>
              <FaExclamationTriangle aria-hidden="true" focusable="false" />
              الميزانية {plan.range === "low" ? "أقل من" : "أعلى من"} نطاق أسعار الوحدات المتاحة (
              {fmt(plan.p.minPrice)} – {fmt(plan.p.maxPrice)} ج.م).
            </li>
          )}
        </ul>
      )}
    </article>
  );
}

/* ------------------------------------------------------------------ */
/* السكشن                                                              */
/* ------------------------------------------------------------------ */
export default function InstallmentCalculator({
  projects = DEFAULT_PROJECTS,
}: {
  projects?: Project[];
}) {
  const reduce = useReducedMotion();

  const [aId, setAId] = useState(projects[0].id);
  const [compare, setCompare] = useState(false);
  const [bId, setBId] = useState(projects[1]?.id ?? projects[0].id);
  const [budget, setBudget] = useState(() => clamp(projects[0].minPrice, BUDGET_MIN, BUDGET_MAX));
  const [down, setDown] = useState(10);
  const [years, setYears] = useState(8);
  const [freq, setFreq] = useState<Freq>("month");
  const [name, setName] = useState("");
  const [copied, setCopied] = useState(false);

  const A = projects.find((p) => p.id === aId) ?? projects[0];
  const B = compare ? projects.find((p) => p.id === bId && p.id !== A.id) ?? null : null;
  const selected = B ? [A, B] : [A];

  /* حدود الشرائح حسب المشروع/المشروعين المختارين */
  const downMin = Math.max(...selected.map((p) => p.minDown));
  const yearsMax = Math.max(...selected.map((p) => p.maxYears));
  const downVal = clamp(down, downMin, DOWN_MAX);
  const yearsVal = clamp(years, 1, yearsMax);
  const budgetVal = clamp(budget, BUDGET_MIN, BUDGET_MAX);

  const plans = useMemo(
    () => selected.map((p) => calc(p, budgetVal, downVal, yearsVal, freq)),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [A, B, budgetVal, downVal, yearsVal, freq]
  );

  const tagsFor = (pl: Plan) => {
    if (plans.length < 2) return [];
    const [x, y] = plans;
    const t: string[] = [];
    if (x.inst !== y.inst && pl.inst === Math.min(x.inst, y.inst)) t.push("أقل قسط");
    if (x.cash !== y.cash && pl.cash === Math.min(x.cash, y.cash)) t.push("أقل سعر كاش");
    return t;
  };

  const message = useMemo(
    () => buildMessage(plans, budgetVal, freq, name),
    [plans, budgetVal, freq, name]
  );
  const waHref = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;

  const onSelectA = (id: string) => {
    setAId(id);
    const p = projects.find((x) => x.id === id);
    if (p) setBudget((b) => clamp(b, Math.max(BUDGET_MIN, p.minPrice), Math.min(BUDGET_MAX, p.maxPrice)));
    if (id === bId) setBId(projects.find((x) => x.id !== id)?.id ?? id);
  };
  const toggleCompare = (on: boolean) => {
    setCompare(on);
    if (on && (bId === aId || !projects.some((p) => p.id === bId))) {
      setBId(projects.find((p) => p.id !== aId)?.id ?? aId);
    }
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(message);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      /* المتصفح مانع النسخ */
    }
  };

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "حاسبة الأقساط وخصم الكاش العقارية",
    url: `${SITE_URL}/#calculator`,
    applicationCategory: "FinanceApplication",
    operatingSystem: "All",
    inLanguage: "ar",
    offers: { "@type": "Offer", price: "0", priceCurrency: "EGP" },
  };

  const first = plans[0];

  return (
    <section id="calculator" className="wj-cc" dir="rtl" aria-labelledby="wj-cc-title">
      <style>{css}</style>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />

      <div className="wj-cc-in">
        <motion.header
          className="wj-cc-head"
          initial={reduce ? false : { opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        >
          <p className="wj-cc-eyebrow">
            <span aria-hidden="true" />
            SMART CALCULATOR
          </p>
          <h2 id="wj-cc-title" className="wj-cc-title">
            احسب قسطك <span className="wj-cc-gold">وقارن بسعر الكاش</span>
          </h2>
          <p className="wj-cc-lead">
            اختر المشروع وحدّد ميزانيتك ونسبة المقدم وعدد السنوات، وشوف القسط فوراً مقارنةً بسعر الكاش بعد الخصم، ثم ابعت
            الحسبة لفريق المبيعات بضغطة واحدة.
          </p>
        </motion.header>

        <div className="wj-cc-grid">
          {/* ---------- المدخلات ---------- */}
          <form className="wj-cc-panel" onSubmit={(e) => e.preventDefault()} aria-label="مدخلات الحاسبة">
            {/* المشروع */}
            <div className="wj-cc-field">
              <label htmlFor="wj-cc-a">المشروع</label>
              <select id="wj-cc-a" value={A.id} onChange={(e) => onSelectA(e.target.value)}>
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} - {p.location}
                  </option>
                ))}
              </select>
            </div>

            {/* المقارنة */}
            <div className="wj-cc-switchrow">
              <span id="wj-cc-cmp-l">قارن مع مشروع آخر</span>
              <button
                type="button"
                role="switch"
                aria-checked={compare}
                aria-labelledby="wj-cc-cmp-l"
                className="wj-cc-switch"
                onClick={() => toggleCompare(!compare)}
              >
                <i />
              </button>
            </div>
            {compare && (
              <div className="wj-cc-field">
                <label htmlFor="wj-cc-b">المشروع الثاني</label>
                <select id="wj-cc-b" value={B?.id ?? bId} onChange={(e) => setBId(e.target.value)}>
                  {projects
                    .filter((p) => p.id !== A.id)
                    .map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} - {p.location}
                      </option>
                    ))}
                </select>
              </div>
            )}

            {/* الميزانية */}
            <div className="wj-cc-field">
              <div className="wj-cc-row">
                <label htmlFor="wj-cc-budget">الميزانية / سعر الوحدة</label>
                <span className="wj-cc-val">{money(budgetVal)}</span>
              </div>
              <input
                id="wj-cc-budget"
                type="range"
                className="wj-rg"
                min={BUDGET_MIN}
                max={BUDGET_MAX}
                step={BUDGET_STEP}
                value={budgetVal}
                style={vars({ "--p": `${pct(budgetVal, BUDGET_MIN, BUDGET_MAX)}%` })}
                aria-valuetext={money(budgetVal)}
                onChange={(e) => setBudget(Number(e.target.value))}
              />
              <div className="wj-cc-chips" aria-label="ميزانيات سريعة">
                {QUICK_BUDGETS.map((b) => (
                  <button
                    key={b}
                    type="button"
                    data-on={budgetVal === b}
                    onClick={() => setBudget(b)}
                    title={`اختيار ميزانية ${fmt(b / 1_000_000)} مليون جنيه`}
                  >
                    {fmt(b / 1_000_000)} مليون
                  </button>
                ))}
              </div>
            </div>

            {/* المقدم */}
            <div className="wj-cc-field">
              <div className="wj-cc-row">
                <label htmlFor="wj-cc-down">نسبة المقدم</label>
                <span className="wj-cc-val">
                  {downVal}% = {money((budgetVal * downVal) / 100)}
                </span>
              </div>
              <input
                id="wj-cc-down"
                type="range"
                className="wj-rg"
                min={downMin}
                max={DOWN_MAX}
                step={1}
                value={downVal}
                style={vars({ "--p": `${pct(downVal, downMin, DOWN_MAX)}%` })}
                aria-valuetext={`${downVal} بالمائة`}
                onChange={(e) => setDown(Number(e.target.value))}
              />
              <div className="wj-cc-scale">
                <span>{downMin}%</span>
                <span>{DOWN_MAX}%</span>
              </div>
            </div>

            {/* السنوات */}
            <div className="wj-cc-field">
              <div className="wj-cc-row">
                <label htmlFor="wj-cc-years">عدد سنوات التقسيط</label>
                <span className="wj-cc-val">{yearsVal} سنة</span>
              </div>
              <input
                id="wj-cc-years"
                type="range"
                className="wj-rg"
                min={1}
                max={yearsMax}
                step={1}
                value={yearsVal}
                style={vars({ "--p": `${pct(yearsVal, 1, yearsMax)}%` })}
                aria-valuetext={`${yearsVal} سنة`}
                onChange={(e) => setYears(Number(e.target.value))}
              />
              <div className="wj-cc-scale">
                <span>سنة</span>
                <span>{yearsMax} سنوات</span>
              </div>
            </div>

            {/* دورية السداد */}
            <div className="wj-cc-field">
              <span className="wj-cc-lab" id="wj-cc-freq-l">دورية السداد</span>
              <div className="wj-cc-seg" role="radiogroup" aria-labelledby="wj-cc-freq-l">
                {(
                  [
                    ["month", "شهري"],
                    ["quarter", "ربع سنوي"],
                  ] as [Freq, string][]
                ).map(([k, label]) => (
                  <button
                    key={k}
                    type="button"
                    role="radio"
                    aria-checked={freq === k}
                    onClick={() => setFreq(k)}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
          </form>

          {/* ---------- النتائج ---------- */}
          <div className="wj-cc-res">
            <p className="wj-cc-sr" role="status" aria-live="polite">
              {`القسط ${freq === "month" ? "الشهري" : "الربع سنوي"} لمشروع ${first.p.name} ${money(first.inst)}، وسعر الكاش بعد الخصم ${money(first.cash)}.`}
            </p>

            <div className="wj-cc-plans" data-cols={plans.length}>
              {plans.map((pl) => (
                <PlanCard key={pl.p.id} plan={pl} freq={freq} tags={tagsFor(pl)} />
              ))}
            </div>

            {/* واتساب */}
            <div className="wj-cc-send">
              <div className="wj-cc-field">
                <label htmlFor="wj-cc-name">اسمك (اختياري)</label>
                <input
                  id="wj-cc-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="اكتب اسمك ليظهر في الرسالة"
                  autoComplete="name"
                  maxLength={60}
                />
              </div>

              <div className="wj-cc-actions">
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="wj-cc-wa"
                  title="أرسل تفاصيل الحسبة لفريق المبيعات عبر واتساب"
                  aria-label="أرسل تفاصيل الحسبة لفريق المبيعات عبر واتساب"
                >
                  <FaWhatsapp aria-hidden="true" focusable="false" />
                  ابعت الحسبة لفريق المبيعات
                </a>
                <button type="button" className="wj-cc-copy" onClick={copy} title="نسخ تفاصيل الحسبة">
                  {copied ? <FaCheck aria-hidden="true" focusable="false" /> : <FaCopy aria-hidden="true" focusable="false" />}
                  {copied ? "تم النسخ" : "نسخ التفاصيل"}
                </button>
              </div>
              <p className="wj-cc-disc">
                * الحسبة تقديرية للاسترشاد فقط وليست عرضاً ملزماً. الأسعار والخصومات وخطط السداد تخضع لتأكيد فريق المبيعات
                وشروط المطوّر.
              </p>
            </div>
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
.wj-cc{--gold:#d4a63c;--gold-light:#f2d48a;--silver:#e8e8ee;--muted:#b4b4bd;
  position:relative;isolation:isolate;overflow:hidden;color:#fff;background:#0b0d10;
  padding:clamp(56px,8vw,110px) 0;font-family:var(--font-cairo),system-ui,sans-serif}
.wj-cc::before{content:"";position:absolute;inset:0;z-index:-1;pointer-events:none;
  background:radial-gradient(45% 40% at 12% 20%,rgba(212,166,60,.13),transparent 70%),radial-gradient(40% 40% at 90% 90%,rgba(212,166,60,.1),transparent 70%)}
.wj-cc-in{max-width:1360px;margin:0 auto;padding:0 clamp(16px,3vw,32px)}
.wj-cc-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}

.wj-cc-head{max-width:760px;margin-bottom:clamp(28px,4vw,48px)}
.wj-cc-eyebrow{display:flex;align-items:center;gap:12px;margin:0 0 12px;color:var(--gold-light);font-size:.8rem;font-weight:700;letter-spacing:.34em}
.wj-cc-eyebrow span{width:42px;height:1px;background:linear-gradient(270deg,transparent,var(--gold))}
.wj-cc-title{margin:0 0 12px;font-size:clamp(1.9rem,4vw,3.2rem);font-weight:800;line-height:1.25}
.wj-cc-gold{background:linear-gradient(100deg,#b8892a,#f2d48a 45%,#d4a63c 70%,#f7e3a8);-webkit-background-clip:text;background-clip:text;color:transparent}
.wj-cc-lead{margin:0;color:var(--muted);font-size:clamp(.98rem,1.3vw,1.1rem);line-height:1.9}

.wj-cc-grid{display:grid;grid-template-columns:minmax(0,.9fr) minmax(0,1.1fr);gap:clamp(18px,3vw,36px);align-items:start}

/* ---------- لوحة المدخلات ---------- */
.wj-cc-panel{display:grid;gap:22px;padding:clamp(18px,2.4vw,30px);border-radius:24px;border:1px solid rgba(212,166,60,.42);
  background:linear-gradient(180deg,rgba(40,33,16,.7),rgba(10,9,8,.8));
  -webkit-backdrop-filter:blur(16px);backdrop-filter:blur(16px);
  box-shadow:inset 0 1px 0 rgba(255,255,255,.13),0 4px 0 rgba(90,67,19,.75),0 38px 60px -28px rgba(0,0,0,.95)}
.wj-cc-field{display:grid;gap:10px}
.wj-cc-field label,.wj-cc-lab{font-size:.92rem;font-weight:700;color:var(--silver)}
.wj-cc-row{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px}
.wj-cc-val{padding:4px 12px;border-radius:999px;font-size:.88rem;font-weight:800;color:var(--gold-light);
  background:rgba(212,166,60,.12);border:1px solid rgba(212,166,60,.35);font-variant-numeric:tabular-nums}

.wj-cc-field select,.wj-cc-field input[type="text"]{width:100%;min-height:50px;padding:0 16px;border-radius:14px;border:1px solid rgba(255,255,255,.12);
  background:rgba(0,0,0,.4);color:#fff;font:inherit;font-size:1rem;font-weight:600;outline:0;transition:border-color .2s,box-shadow .2s}
.wj-cc-field select{appearance:none;-webkit-appearance:none;cursor:pointer;padding-inline-start:40px;
  background:rgba(0,0,0,.4) url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='8' fill='none' stroke='%23f2d48a' stroke-width='2'%3E%3Cpath d='M1 1l5 5 5-5'/%3E%3C/svg%3E") no-repeat left 16px center}
.wj-cc-field select option{color:#111}
.wj-cc-field select:focus,.wj-cc-field input[type="text"]:focus{border-color:var(--gold-light);box-shadow:0 0 0 3px rgba(212,166,60,.16)}
.wj-cc-field input::placeholder{color:#7d7d86}

.wj-cc-switchrow{display:flex;align-items:center;justify-content:space-between;padding:12px 16px;border-radius:14px;
  background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.08);font-weight:700;color:var(--silver);font-size:.95rem}
.wj-cc-switch{position:relative;width:54px;height:30px;padding:0;border:1px solid rgba(212,166,60,.5);border-radius:999px;cursor:pointer;
  background:linear-gradient(180deg,#14110a,#2a2210);box-shadow:inset 0 2px 5px rgba(0,0,0,.7);transition:background .25s}
.wj-cc-switch i{position:absolute;top:3px;inset-inline-start:3px;width:22px;height:22px;border-radius:50%;
  background:radial-gradient(circle at 32% 25%,#fff3c4,#f2d48a 40%,#c9982f);box-shadow:0 2px 0 #7a5d1b,0 5px 8px -2px rgba(0,0,0,.8);
  transition:inset-inline-start .25s cubic-bezier(.22,1,.36,1)}
.wj-cc-switch[aria-checked="true"]{background:linear-gradient(180deg,#8a6a1f,#d4a63c)}
.wj-cc-switch[aria-checked="true"] i{inset-inline-start:calc(100% - 25px)}

/* السلايدر */
.wj-rg{--p:0%;width:100%;height:30px;margin:0;background:transparent;-webkit-appearance:none;appearance:none;cursor:pointer}
.wj-rg::-webkit-slider-runnable-track{height:8px;border-radius:999px;box-shadow:inset 0 1px 3px rgba(0,0,0,.6);
  background:linear-gradient(270deg,#f2d48a 0,#d4a63c var(--p),rgba(255,255,255,.14) var(--p),rgba(255,255,255,.14) 100%)}
.wj-rg::-moz-range-track{height:8px;border-radius:999px;box-shadow:inset 0 1px 3px rgba(0,0,0,.6);
  background:linear-gradient(270deg,#f2d48a 0,#d4a63c var(--p),rgba(255,255,255,.14) var(--p),rgba(255,255,255,.14) 100%)}
.wj-rg::-webkit-slider-thumb{-webkit-appearance:none;width:26px;height:26px;margin-top:-9px;border-radius:50%;border:2px solid #fff3c4;
  background:radial-gradient(circle at 32% 25%,#fff3c4,#f2d48a 40%,#c9982f);box-shadow:0 3px 0 #7a5d1b,0 8px 14px -3px rgba(0,0,0,.8);transition:transform .15s}
.wj-rg::-moz-range-thumb{width:22px;height:22px;border-radius:50%;border:2px solid #fff3c4;
  background:radial-gradient(circle at 32% 25%,#fff3c4,#f2d48a 40%,#c9982f);box-shadow:0 3px 0 #7a5d1b,0 8px 14px -3px rgba(0,0,0,.8)}
.wj-rg:active::-webkit-slider-thumb{transform:scale(1.14)}
.wj-rg:focus-visible{outline:2px solid var(--gold-light);outline-offset:4px;border-radius:8px}
.wj-cc-scale{display:flex;justify-content:space-between;color:#8d8d96;font-size:.75rem;margin-top:-4px}

.wj-cc-chips{display:flex;flex-wrap:wrap;gap:8px}
.wj-cc-chips button{padding:7px 14px;border-radius:999px;border:1px solid rgba(212,166,60,.3);background:rgba(255,255,255,.04);color:var(--silver);
  font:inherit;font-size:.82rem;font-weight:700;cursor:pointer;transition:all .2s}
.wj-cc-chips button:hover{color:var(--gold-light);border-color:var(--gold-light)}
.wj-cc-chips button[data-on="true"]{color:#1a1204;border-color:#f2d48a;background:linear-gradient(180deg,#f7dc96,#d4a63c 60%,#b8892a);
  box-shadow:inset 0 1px 0 rgba(255,255,255,.55),0 2px 0 #7a5d1b}

.wj-cc-seg{display:grid;grid-template-columns:1fr 1fr;gap:6px;padding:5px;border-radius:14px;background:rgba(0,0,0,.4);border:1px solid rgba(255,255,255,.08)}
.wj-cc-seg button{min-height:44px;border-radius:10px;border:1px solid transparent;background:transparent;color:var(--silver);font:inherit;font-weight:700;cursor:pointer;
  transition:transform .2s,box-shadow .2s,background .2s,color .2s}
.wj-cc-seg button[aria-checked="true"]{color:#1a1204;border-color:#f2d48a;background:linear-gradient(180deg,#f7dc96,#d4a63c 60%,#b8892a);
  box-shadow:inset 0 1px 0 rgba(255,255,255,.55),0 3px 0 #7a5d1b}
.wj-cc-switch:focus-visible,.wj-cc-chips button:focus-visible,.wj-cc-seg button:focus-visible,.wj-cc-wa:focus-visible,.wj-cc-copy:focus-visible{outline:2px solid var(--gold-light);outline-offset:3px}

/* ---------- النتائج ---------- */
.wj-cc-res{display:grid;gap:18px}
@media (min-width:1025px){.wj-cc-res{position:sticky;top:104px}}
.wj-cc-plans{display:grid;gap:18px}
.wj-cc-plans[data-cols="2"]{grid-template-columns:repeat(2,minmax(0,1fr))}

.wj-cc-plan{display:grid;gap:16px;padding:clamp(16px,2vw,24px);border-radius:24px;border:1px solid rgba(212,166,60,.42);
  background:linear-gradient(180deg,rgba(40,33,16,.7),rgba(10,9,8,.85));
  box-shadow:inset 0 1px 0 rgba(255,255,255,.13),0 4px 0 rgba(90,67,19,.75),0 38px 60px -28px rgba(0,0,0,.95)}
.wj-cc-plan-h{display:flex;flex-wrap:wrap;align-items:flex-start;justify-content:space-between;gap:10px}
.wj-cc-plan-h h3{margin:0;font-size:1.25rem;font-weight:800}
.wj-cc-plan-h p{margin:4px 0 0;color:var(--muted);font-size:.88rem}
.wj-cc-tags{display:flex;flex-wrap:wrap;gap:6px}
.wj-cc-tags span{display:inline-flex;align-items:center;gap:6px;padding:5px 12px;border-radius:999px;font-size:.76rem;font-weight:800;color:#1a1204;
  background:linear-gradient(180deg,#f7dc96,#d4a63c);box-shadow:0 2px 0 #7a5d1b}

.wj-cc-boxes{display:grid;grid-template-columns:1fr 1fr;gap:14px}
.wj-cc-plans[data-cols="2"] .wj-cc-boxes{grid-template-columns:1fr}
.wj-cc-box{display:flex;flex-direction:column;gap:6px;padding:16px;border-radius:18px;border:1px solid rgba(255,255,255,.1);background:rgba(0,0,0,.35);
  box-shadow:inset 0 1px 0 rgba(255,255,255,.08)}
.wj-cc-box small{color:var(--muted);font-size:.85rem;font-weight:600}
.wj-cc-box strong{display:flex;align-items:baseline;gap:6px;font-size:clamp(1.6rem,2.6vw,2.2rem);font-weight:800;line-height:1.2;font-variant-numeric:tabular-nums;
  background:linear-gradient(100deg,#b8892a,#f2d48a 50%,#d4a63c);-webkit-background-clip:text;background-clip:text;color:transparent}
.wj-cc-box strong em{font-style:normal;font-size:.9rem;color:var(--gold-light);-webkit-text-fill-color:var(--gold-light)}
.wj-cc-inst{border-color:rgba(212,166,60,.4)}
.wj-cc-cash{border-color:rgba(95,224,160,.4)}
.wj-cc-cash strong{background:linear-gradient(100deg,#2fb47a,#8af0bd 50%,#4cd194);-webkit-background-clip:text;background-clip:text}
.wj-cc-cash strong em{color:#8af0bd;-webkit-text-fill-color:#8af0bd}
.wj-cc-box ul{list-style:none;margin:6px 0 0;padding:10px 0 0;display:grid;gap:6px;border-top:1px dashed rgba(212,166,60,.3)}
.wj-cc-box li{display:flex;justify-content:space-between;gap:10px;font-size:.84rem;color:var(--muted)}
.wj-cc-box li b{color:#fff;font-weight:700;font-variant-numeric:tabular-nums}
.wj-cc-save{margin:6px 0 0;padding-top:10px;border-top:1px dashed rgba(95,224,160,.3);color:var(--muted);font-size:.86rem;line-height:1.7}
.wj-cc-save b{color:#8af0bd}

.wj-cc-bar{position:relative;display:flex;height:14px;border-radius:999px;overflow:visible;background:rgba(255,255,255,.08);box-shadow:inset 0 1px 3px rgba(0,0,0,.6)}
.wj-cc-bar .d,.wj-cc-bar .i{display:block;height:100%;transition:width .4s cubic-bezier(.22,1,.36,1)}
.wj-cc-bar .d{background:linear-gradient(180deg,#f7dc96,#d4a63c);border-radius:0 999px 999px 0}
.wj-cc-bar .i{background:linear-gradient(180deg,#6b5320,#3d2f12);border-radius:999px 0 0 999px}
.wj-cc-bar .mk{position:absolute;top:-6px;bottom:-6px;width:3px;margin-inline-start:-1.5px;border-radius:2px;background:#8af0bd;box-shadow:0 0 10px #8af0bd;transition:inset-inline-start .4s cubic-bezier(.22,1,.36,1)}
.wj-cc-leg{display:flex;flex-wrap:wrap;gap:16px;margin-top:10px;color:var(--muted);font-size:.78rem}
.wj-cc-leg span{display:inline-flex;align-items:center;gap:6px}
.wj-cc-leg i{width:10px;height:10px;border-radius:3px}
.wj-cc-leg .d{background:#d4a63c}.wj-cc-leg .i{background:#5a4616}.wj-cc-leg .mk{background:#8af0bd}

.wj-cc-notes{list-style:none;margin:0;padding:12px 14px;display:grid;gap:6px;border-radius:12px;background:rgba(255,122,69,.08);border:1px solid rgba(255,122,69,.3)}
.wj-cc-notes li{display:flex;align-items:flex-start;gap:8px;color:#ffc2a6;font-size:.82rem;line-height:1.6}
.wj-cc-notes svg{flex:none;margin-top:3px;color:#ff8a5c}

/* ---------- واتساب ---------- */
.wj-cc-send{display:grid;gap:14px;padding:clamp(16px,2vw,22px);border-radius:24px;border:1px dashed rgba(212,166,60,.5);background:rgba(212,166,60,.06)}
.wj-cc-actions{display:flex;flex-wrap:wrap;gap:12px}
.wj-cc-wa{position:relative;overflow:hidden;flex:1 1 260px;display:inline-flex;align-items:center;justify-content:center;gap:12px;min-height:56px;padding:0 24px;border-radius:14px;
  color:#fff;font-weight:800;font-size:1.05rem;text-decoration:none;border:1px solid #5fe39a;
  background:linear-gradient(180deg,#34d577,#1fa855 60%,#188a46);
  box-shadow:inset 0 1px 0 rgba(255,255,255,.4),0 4px 0 #0f6a33,0 16px 26px -8px rgba(37,211,102,.55);transition:transform .2s,box-shadow .2s}
.wj-cc-wa svg{font-size:1.5rem}
.wj-cc-wa::after{content:"";position:absolute;inset:0;transform:translateX(120%) skewX(-20deg);
  background:linear-gradient(90deg,transparent,rgba(255,255,255,.4),transparent);animation:wj-cc-shine 3.4s ease-in-out infinite}
@keyframes wj-cc-shine{0%,55%{transform:translateX(120%) skewX(-20deg)}100%{transform:translateX(-140%) skewX(-20deg)}}
.wj-cc-wa:hover{transform:translateY(-2px);box-shadow:inset 0 1px 0 rgba(255,255,255,.4),0 6px 0 #0f6a33,0 22px 32px -8px rgba(37,211,102,.7)}
.wj-cc-wa:active{transform:translateY(3px);box-shadow:inset 0 1px 0 rgba(255,255,255,.3),0 1px 0 #0f6a33}
.wj-cc-copy{display:inline-flex;align-items:center;justify-content:center;gap:10px;min-height:56px;padding:0 22px;border-radius:14px;
  border:1px solid rgba(232,232,238,.3);background:rgba(255,255,255,.04);color:var(--silver);font:inherit;font-weight:700;cursor:pointer;transition:color .2s,border-color .2s}
.wj-cc-copy:hover{color:var(--gold-light);border-color:var(--gold-light)}
.wj-cc-disc{margin:0;color:#8d8d96;font-size:.78rem;line-height:1.8}

/* ---------- تجاوب ---------- */
@media (max-width:1024px){
  .wj-cc-grid{grid-template-columns:1fr}
}
@media (max-width:720px){
  .wj-cc-plans[data-cols="2"]{grid-template-columns:1fr}
  .wj-cc-boxes{grid-template-columns:1fr}
  .wj-cc-copy{flex:1 1 100%}
}
@media (prefers-reduced-motion:reduce){
  .wj-cc-wa::after{animation:none}
  .wj-cc-bar .d,.wj-cc-bar .i,.wj-cc-bar .mk,.wj-cc-switch i{transition:none}
}
`;