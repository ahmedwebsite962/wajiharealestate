"use client";

import { useEffect, useRef, useState } from "react";
import type { FormEvent, PointerEvent as ReactPointerEvent } from "react";
import Link from "next/link";
import { animate, motion, useInView, useReducedMotion } from "framer-motion";
import {
  FaArrowLeft,
  FaAward,
  FaBuilding,
  FaChartLine,
  FaCheck,
  FaChevronDown,
  FaCity,
  FaCompass,
  FaCube,
  FaFileContract,
  FaGlobeAfrica,
  FaHandshake,
  FaKey,
  FaMapMarkerAlt,
  FaMinus,
  FaPhoneAlt,
  FaShieldAlt,
  FaUsers,
  FaWhatsapp,
} from "react-icons/fa";

/* ------------------------------------------------------------------ */
/* إعدادات التواصل — عدّلها ببياناتك الفعلية                            */
/* ------------------------------------------------------------------ */
const WHATSAPP_NUMBER = "201063077976";
const PHONE_DISPLAY = "+20 106 307 7976";

/* ------------------------------------------------------------------ */
/* البيانات                                                            */
/* ------------------------------------------------------------------ */
const STATS = [
  { value: 190, suffix: "+", label: "مشروع معتمد", sub: "سكني • تجاري • ساحلي", icon: FaBuilding },
  { value: 65, suffix: "+", label: "مطور عقاري", sub: "شراكات مباشرة ومعتمدة", icon: FaHandshake },
  { value: 8, suffix: "", label: "مدن جديدة", sub: "تغطية شاملة شرق وغرب مصر", icon: FaCity },
  { value: 0, suffix: "%", label: "عمولة على المشتري", sub: "نفس سعر المطور الرسمي 100%", icon: FaShieldAlt },
];

const COMPARISON_ROWS = [
  {
    feature: "الحيادية في الترشيح",
    wajiha: "مقارنة موضوعية بين +65 مطوراً لاختيار الأنسب لميزانيتك وعائدك",
    traditional: "يدفعك نحو المشروع الأعلى عمولة أو المتاح لديه فقط",
  },
  {
    feature: "شفافية الأسعار والخصومات",
    wajiha: "شيت الأسعار الرسمي من المطور محدث لحظياً + خصومات الإطلاق (EOIs)",
    traditional: "أسعار قديمة أو تقديرية غير محدثة تضيع وقتك",
  },
  {
    feature: "الفحص القانوني والهندسي",
    wajiha: "مراجعة سابقة الأعمال، القرار الوزاري، ونسبة الإنشاءات قبل الترشيح",
    traditional: "تركيز على البيع السريع دون فحص تاريخ التزام المطور",
  },
  {
    feature: "الاعتماد على البيانات (PropTech)",
    wajiha: "تحليل العائد الاستثماري (ROI) ومقارنة سعر المتر وخطة السداد بالأرقام",
    traditional: "ترشيحات عشوائية تعتمد على الكلام الإنشائي فقط",
  },
  {
    feature: "خدمة ما بعد التعاقد",
    wajiha: "متابعة الأقساط، تطورات الإنشاء، وإعادة البيع أو التأجير عند الاستلام",
    traditional: "تنتهي العلاقة بمجرد توقيع العقد الأولي",
  },
];

const PROCESS_STEPS = [
  {
    num: "01",
    title: "تحليل الهدف والميزانية",
    desc: "نحدد معك بدقة هل هدفك سكن فوري، استثمار بعائد إيجاري، أم حفظ قيمة رأس المال، مع ضبط المقدم والقسط المريح لك.",
    icon: FaCompass,
  },
  {
    num: "02",
    title: "قائمة مختصرة ومقارنة محايدة",
    desc: "نجهز لك مقارنة واضحة بين أفضل 3 مشاريع مطابقة لهدفك من حيث سعر المتر، سمعة المطور، موعد الاستلام، والعائد المتوقع.",
    icon: FaChartLine,
  },
  {
    num: "03",
    title: "معاينة ميدانية أو جولة 3D",
    desc: "نرتب لك زيارة ميدانية لمواقع المشاريع، أو جلسة استعراض أونلاين بالماستر بلان والـ 3D للمقيمين خارج مصر.",
    icon: FaCube,
  },
  {
    num: "04",
    title: "التعاقد المباشر والمتابعة",
    desc: "يتم التعاقد والدفع مباشرة في مقر وحساب المطور الرسمي بعمولة 0%، ونبقى معك كشريك استثماري حتى الاستلام وما بعده.",
    icon: FaKey,
  },
];

const VALUES = [
  {
    title: "عمولة 0% وأسعار المطور الرسمية",
    desc: "لا ندفعك أي رسوم استشارية أو عمولات إضافية؛ كل التعاقدات تتم مباشرة مع المطور بأفضل عرض متاح في السوق.",
    icon: FaFileContract,
  },
  {
    title: "أولوية في طروحات ما قبل الإطلاق",
    desc: "شراكاتنا المباشرة تمنح عملاءنا أولوية تسجيل الاهتمام (EOIs) واقتناص أقل سعر للمتر في المراحل الأولى.",
    icon: FaAward,
  },
  {
    title: "فريق متخصص لكل مدينة جديدة",
    desc: "مستشار لكل منطقة (العاصمة، التجمع، العلمين، الشيخ زايد) يعرف تفاصيل كل قطعة أرض وكل مطور على أرض الواقع.",
    icon: FaUsers,
  },
  {
    title: "خدمة متكاملة للمغتربين والمستثمرين",
    desc: "منظومة استشارية سلسة للمصريين بالخارج والمستثمرين العرب تشمل التقارير المصورة ومراجعة العقود عن بُعد.",
    icon: FaGlobeAfrica,
  },
];

const COVERAGE_CITIES = [
  { name: "العاصمة الإدارية الجديدة", slug: "new-administrative-capital" },
  { name: "القاهرة الجديدة والتجمع", slug: "new-cairo" },
  { name: "العلمين الجديدة", slug: "new-alamein" },
  { name: "الشيخ زايد وزايد الجديدة", slug: "sheikh-zayed" },
  { name: "الساحل الشمالي", slug: "north-coast" },
  { name: "العين السخنة", slug: "" },
  { name: "مدينة المستقبل", slug: "" },
  { name: "6 أكتوبر", slug: "6th-of-october-city" },
];

const FAQS = [
  {
    q: "هل تتقاضى واجهة للتسويق العقاري أي عمولة من المشتري؟",
    a: "لا تماماً. عمولة المشتري لدينا 0% على جميع مشاريع السوق الأولي (Primary). تحصل الشركة على عمولتها مباشرة من المطور العقاري، وتشتري أنت بنفس السعر الرسمي وبنفس أنظمة السداد المعتمدة لدى المطور.",
  },
  {
    q: "ما الفرق بين الحجز عبر واجهة والحجز المباشر مع المطور؟",
    a: "عند تواصلك مع مطور واحد سيعرض لك مشاريعه فقط. أما في واجهة فنقدم لك مقارنة محايدة بين أكثر من 65 مطوراً ومشروعاً، نرشح لك الأنسب لميزانيتك وهدفك الاستثماري، ونوفر لك أولوية في طروحات الـ EOIs وخصومات الإطلاق مع متابعة كاملة حتى الاستلام.",
  },
  {
    q: "هل يمكنني شراء وحدة في المدن الجديدة وأنا مقيم خارج مصر؟",
    a: "نعم، نخدم المستثمرين المصريين والعرب في الخليج وأوروبا يومياً عبر اجتماعات أونلاين (Zoom / Google Meet)، جولات افتراضية ومصورة للمواقع، وتنسيق كامل لإجراءات الحجز والتعاقد الرسمي والتحويل البنكي المباشر لحساب المطور.",
  },
  {
    q: "كيف تتأكدون من مصداقية المطورين والمشاريع المعروضة على المنصة؟",
    a: "لا نعرض أي مشروع قبل مراجعة الموقف القانوني والأرض والقرار الوزاري، وسابقة أعمال المطور وجودة تسليماته السابقة والتزامه بالجداول الزمنية.",
  },
];

/* ------------------------------------------------------------------ */
/* أدوات مساعدة (عدّاد + ميلان 3D)                                      */
/* ------------------------------------------------------------------ */
function Counter({ to }: { to: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const reduce = useReducedMotion();

  useEffect(() => {
    if (!inView || !ref.current) return;
    const el = ref.current;
    if (to === 0 || reduce) {
      el.textContent = to.toLocaleString("en-US");
      return;
    }
    const controls = animate(0, to, {
      duration: 1.6,
      ease: "easeOut",
      onUpdate: (v) => {
        el.textContent = Math.round(v).toLocaleString("en-US");
      },
    });
    return () => controls.stop();
  }, [inView, to, reduce]);

  return <span ref={ref}>{to === 0 ? "0" : "0"}</span>;
}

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
/* الصفحة                                                              */
/* ------------------------------------------------------------------ */
export default function AboutPageContent() {
  const reduce = useReducedMotion();
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [goal, setGoal] = useState("سكن عائلي");
  const [city, setCity] = useState("العاصمة الإدارية الجديدة");
  const [notes, setNotes] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const message = [
      "مرحباً فريق واجهة للتسويق العقاري، أرغب في حجز استشارة عقارية مجانية:",
      `• الاسم: ${name}`,
      `• الهاتف: ${phone}`,
      `• الهدف: ${goal}`,
      `• المدينة المفضلة: ${city}`,
      notes ? `• ملاحظات: ${notes}` : "",
    ]
      .filter(Boolean)
      .join("\n");

    setSubmitted(true);
    window.open(
      `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`,
      "_blank",
      "noopener,noreferrer"
    );
  };

  return (
    <div className="wj-ab" dir="rtl">
      <style>{css}</style>

      {/* ============================================================
          1. HERO — ظاهر فوراً بدون تأخير LCP
      ============================================================ */}
      <section className="wj-ab-hero" aria-labelledby="wj-ab-h1">
        <div className="wj-ab-glow" aria-hidden="true" />
        <div className="wj-ab-in">
          <nav className="wj-ab-bread" aria-label="مسار التنقل">
            <Link href="/">الرئيسية</Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page">من نحن</span>
          </nav>

          <div className="wj-ab-hero-grid">
            <div className="wj-ab-hero-main">
              <p className="wj-ab-eyebrow">
                <span aria-hidden="true" />
                ABOUT WAJIHA REAL ESTATE
              </p>

              <h1 id="wj-ab-h1" className="wj-ab-h1">
                لسنا مجرد وسيط عقاري..
                <br />
                نحن <span className="wj-ab-gold">بوصلتك الاستثمارية</span> في المدن الجديدة
              </h1>

              <p className="wj-ab-lead">
                في <strong>واجهة للتسويق العقاري</strong>، نحوّل قرار شراء عقارك في مصر من رحلة
                مرهقة مليئة بالإعلانات المتضاربة إلى <strong>قرار استثماري واضح ومبني على الأرقام</strong>.
                نربطك مباشرة بأقوى المطورين في السوق الأولي بأسعارهم الرسمية وبعمولة 0% على المشتري.
              </p>

              <div className="wj-ab-trust">
                <span>
                  <FaCheck aria-hidden="true" /> عمولة 0% على المشتري
                </span>
                <span>
                  <FaCheck aria-hidden="true" /> أسعار وشيتات المطور الرسمية
                </span>
                <span>
                  <FaCheck aria-hidden="true" /> مقارنات محايدة بالأرقام
                </span>
              </div>

              <div className="wj-ab-actions">
                <a href="#consultation" className="wj-ab-btn-gold">
                  احجز استشارتك المجانية
                  <FaArrowLeft aria-hidden="true" />
                </a>
                <Link href="/areas" className="wj-ab-btn-ghost">
                  استكشف المدن والمشاريع
                </Link>
              </div>
            </div>

            {/* بطاقة الهوية التنفيذية 3D */}
            <aside
              className="wj-ab-manifesto"
              onPointerMove={tiltMove}
              onPointerLeave={tiltReset}
            >
              <span className="wj-ab-tag">ميثاق العمل في واجهة</span>
              <h2>قاعدتنا الذهبية في كل ترشيح</h2>
              <p>
                لا نرشح لك مشروعاً لأننا نريد إغلاق صفقة اليوم؛ بل نرشح لك الوحدة التي
                <strong> سترتفع قيمتها السوقية</strong> ويسهل إعادة بيعها أو تأجيرها غداً.
              </p>
              <ul className="wj-ab-pillars">
                <li>
                  <b>01</b>
                  <div>
                    <strong>فحص المطور قبل المشروع</strong>
                    <small>مراجعة سابقة الأعمال، جودة التسليمات، والوضع القانوني للأرض.</small>
                  </div>
                </li>
                <li>
                  <b>02</b>
                  <div>
                    <strong>تحليل السعر مقابل القيمة</strong>
                    <small>مقارنة سعر المتر ونسبة التحميل وأنظمة السداد مع المنافسين المباشرين.</small>
                  </div>
                </li>
                <li>
                  <b>03</b>
                  <div>
                    <strong>شراكة مستمرة بعد التعاقد</strong>
                    <small>دعم كامل في متابعة الإنشاءات وإعادة البيع (Resale) وقت الحاجة.</small>
                  </div>
                </li>
              </ul>
            </aside>
          </div>
        </div>
      </section>

      {/* ============================================================
          2. شريط الأرقام الحية
      ============================================================ */}
      <section className="wj-ab-stats-sec" aria-label="أرقام واجهة للتسويق العقاري">
        <div className="wj-ab-in">
          <ul className="wj-ab-stats">
            {STATS.map((item) => {
              const Icon = item.icon;
              return (
                <li
                  key={item.label}
                  className="wj-ab-stat"
                  onPointerMove={tiltMove}
                  onPointerLeave={tiltReset}
                >
                  <span className="wj-ab-stat-ico" aria-hidden="true">
                    <Icon />
                  </span>
                  <strong>
                    <Counter to={item.value} />
                    {item.suffix}
                  </strong>
                  <h3>{item.label}</h3>
                  <small>{item.sub}</small>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      {/* ============================================================
          3. المقارنة التنافسية (واجهة vs الوسيط التقليدي)
      ============================================================ */}
      <section className="wj-ab-sec" aria-labelledby="wj-ab-cmp-title">
        <div className="wj-ab-in">
          <motion.header
            className="wj-ab-head"
            initial={reduce ? false : { opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.6 }}
          >
            <p className="wj-ab-eyebrow">
              <span aria-hidden="true" />
              WHY WAJIHA
            </p>
            <h2 id="wj-ab-cmp-title" className="wj-ab-h2">
              لماذا يختار المستثمرون <span className="wj-ab-gold">واجهة للتسويق العقاري</span>؟
            </h2>
            <p className="wj-ab-sub">
              بدلاً من الشعارات العامة، هذه هي الفروق العملية التي تلمسها منذ أول مكالمة معنا مقارنةً بالتعامل التقليدي.
            </p>
          </motion.header>

          <div className="wj-ab-cmp">
            <div className="wj-ab-cmp-head" aria-hidden="true">
              <span>معيار المقارنة</span>
              <span className="is-gold">مع واجهة (WAJIHA)</span>
              <span>الوسيط التقليدي</span>
            </div>
            {COMPARISON_ROWS.map((row) => (
              <div className="wj-ab-cmp-row" key={row.feature}>
                <div className="wj-ab-cmp-feat">{row.feature}</div>
                <div className="wj-ab-cmp-good">
                  <FaCheck aria-hidden="true" />
                  <span>{row.wajiha}</span>
                </div>
                <div className="wj-ab-cmp-bad">
                  <FaMinus aria-hidden="true" />
                  <span>{row.traditional}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ============================================================
          4. منهجية العمل في 4 خطوات
      ============================================================ */}
      <section className="wj-ab-sec wj-ab-sec-alt" aria-labelledby="wj-ab-steps-title">
        <div className="wj-ab-in">
          <motion.header
            className="wj-ab-head"
            initial={reduce ? false : { opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.6 }}
          >
            <p className="wj-ab-eyebrow">
              <span aria-hidden="true" />
              OUR METHODOLOGY
            </p>
            <h2 id="wj-ab-steps-title" className="wj-ab-h2">
              كيف نساعدك على امتلاك <span className="wj-ab-gold">الوحدة الصحيحة</span> في 4 خطوات؟
            </h2>
          </motion.header>

          <ol className="wj-ab-steps">
            {PROCESS_STEPS.map((step) => {
              const Icon = step.icon;
              return (
                <li
                  key={step.num}
                  className="wj-ab-step"
                  onPointerMove={tiltMove}
                  onPointerLeave={tiltReset}
                >
                  <div className="wj-ab-step-top">
                    <span className="wj-ab-step-num">{step.num}</span>
                    <span className="wj-ab-step-ico" aria-hidden="true">
                      <Icon />
                    </span>
                  </div>
                  <h3>{step.title}</h3>
                  <p>{step.desc}</p>
                </li>
              );
            })}
          </ol>
        </div>
      </section>

      {/* ============================================================
          5. قيمنا ومميزاتنا + المدن التي نغطيها (روابط داخلية للسيو)
      ============================================================ */}
      <section className="wj-ab-sec" aria-labelledby="wj-ab-val-title">
        <div className="wj-ab-in">
          <div className="wj-ab-head">
            <p className="wj-ab-eyebrow">
              <span aria-hidden="true" />
              CORE ADVANTAGES
            </p>
            <h2 id="wj-ab-val-title" className="wj-ab-h2">
              ركائز الثقة و<span className="wj-ab-gold">التغطية الجغرافية</span>
            </h2>
          </div>

          <div className="wj-ab-values">
            {VALUES.map((v) => {
              const Icon = v.icon;
              return (
                <article
                  key={v.title}
                  className="wj-ab-val"
                  onPointerMove={tiltMove}
                  onPointerLeave={tiltReset}
                >
                  <span className="wj-ab-val-ico" aria-hidden="true">
                    <Icon />
                  </span>
                  <h3>{v.title}</h3>
                  <p>{v.desc}</p>
                </article>
              );
            })}
          </div>

          {/* شريط المدن للربط الداخلي */}
          <div className="wj-ab-cities-box">
            <div className="wj-ab-cities-head">
              <h3>
                <FaMapMarkerAlt aria-hidden="true" />
                المدن الجديدة التي نغطيها بشكل مباشر
              </h3>
              <Link href="/areas" className="wj-ab-link">
                عرض كل المناطق
                <FaArrowLeft aria-hidden="true" />
              </Link>
            </div>
            <div className="wj-ab-city-chips">
              {/* المدن اللي لسه ملهاش صفحة (slug فاضي) بتظهر من غير لينك عشان ما تعملش 404 */}
              {COVERAGE_CITIES.map((c) =>
                c.slug ? (
                  <Link key={c.name} href={`/areas/${c.slug}`} className="wj-ab-chip" title={`مشاريع وكمبوندات ${c.name}`}>
                    {c.name}
                  </Link>
                ) : (
                  <span key={c.name} className="wj-ab-chip">
                    {c.name}
                  </span>
                )
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================
          6. الأسئلة الشائعة (Interactive FAQ)
      ============================================================ */}
      <section className="wj-ab-sec wj-ab-sec-alt" aria-labelledby="wj-ab-faq-title">
        <div className="wj-ab-in wj-ab-narrow">
          <div className="wj-ab-head wj-ab-head-center">
            <p className="wj-ab-eyebrow">
              <span aria-hidden="true" />
              FAQ
            </p>
            <h2 id="wj-ab-faq-title" className="wj-ab-h2">
              أسئلة شائعة قبل <span className="wj-ab-gold">التعامل معنا</span>
            </h2>
          </div>

          <div className="wj-ab-faqs">
            {FAQS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div className="wj-ab-faq" data-open={isOpen} key={item.q}>
                  <button
                    type="button"
                    className="wj-ab-faq-q"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                  >
                    <span>{item.q}</span>
                    <FaChevronDown aria-hidden="true" />
                  </button>
                  {isOpen && <p className="wj-ab-faq-a">{item.a}</p>}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ============================================================
          7. نموذج الاستشارة المجانية والتحويل المباشر
      ============================================================ */}
      <section id="consultation" className="wj-ab-sec" aria-labelledby="wj-ab-cta-title">
        <div className="wj-ab-in">
          <div className="wj-ab-cta-box">
            <div className="wj-ab-cta-info">
              <p className="wj-ab-eyebrow">
                <span aria-hidden="true" />
                FREE CONSULTATION
              </p>
              <h2 id="wj-ab-cta-title" className="wj-ab-h2">
                جاهز لاختيار <span className="wj-ab-gold">استثمارك القادم</span> بثقة؟
              </h2>
              <p className="wj-ab-sub">
                سجّل بياناتك الآن وسيتواصل معك مستشار عقاري متخصص بالمدينة التي تختارها
                خلال دقائق، مع إرسال شيت أسعار 2026 ومقارنة لأفضل 3 مشاريع تناسب ميزانيتك.
              </p>

              <div className="wj-ab-direct">
                <a
                  href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
                    "مرحباً، أرغب في استشارة عقارية مجانية ومقارنة لأفضل المشاريع المتاحة حالياً."
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="wj-ab-wa"
                >
                  <FaWhatsapp aria-hidden="true" />
                  تحدث مباشرة عبر واتساب
                </a>
                <a href={`tel:${PHONE_DISPLAY.replace(/\s+/g, "")}`} className="wj-ab-tel">
                  <FaPhoneAlt aria-hidden="true" />
                  <span dir="ltr">{PHONE_DISPLAY}</span>
                </a>
              </div>
            </div>

            <form className="wj-ab-form" onSubmit={handleSubmit}>
              <div className="wj-ab-field">
                <label htmlFor="ab-name">الاسم بالكامل *</label>
                <input
                  id="ab-name"
                  type="text"
                  required
                  placeholder="مثال: أحمد محمود"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>

              <div className="wj-ab-field">
                <label htmlFor="ab-phone">رقم الهاتف / واتساب *</label>
                <input
                  id="ab-phone"
                  type="tel"
                  required
                  dir="ltr"
                  placeholder="+20 10..."
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </div>

              <div className="wj-ab-field-row">
                <div className="wj-ab-field">
                  <label htmlFor="ab-goal">هدف الشراء</label>
                  <select
                    id="ab-goal"
                    value={goal}
                    onChange={(e) => setGoal(e.target.value)}
                  >
                    <option value="سكن عائلي">سكن عائلي</option>
                    <option value="استثمار وإعادة بيع">استثمار وإعادة بيع</option>
                    <option value="عائد إيجاري تجاري/إداري">تجاري / إداري / عيادة</option>
                    <option value="وحدة ساحلية / مصيف">وحدة ساحلية / شاليه</option>
                  </select>
                </div>

                <div className="wj-ab-field">
                  <label htmlFor="ab-city">المدينة المفضلة</label>
                  <select
                    id="ab-city"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                  >
                    {COVERAGE_CITIES.map((c) => (
                      <option key={c.slug} value={c.name}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="wj-ab-field">
                <label htmlFor="ab-notes">الميزانية التقريبية أو استفسارك (اختياري)</label>
                <textarea
                  id="ab-notes"
                  rows={3}
                  maxLength={500}
                  placeholder="مثال: أبحث عن شقة 3 غرف بمقدم 10% وتقسيط 10 سنوات..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />
              </div>

              <button type="submit" className="wj-ab-submit">
                <FaWhatsapp aria-hidden="true" />
                <span>أرسل طلب الاستشارة المجانية الآن</span>
              </button>

              {submitted && (
                <p className="wj-ab-ok" role="status">
                  تم تجهيز طلبك بنجاح! تم فتح واتساب للتواصل المباشر مع المستشار.
                </p>
              )}
            </form>
          </div>
        </div>
      </section>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* الستايل المتوافق مع الهوية الذهبية والداكنة                         */
/* ------------------------------------------------------------------ */
const css = `
.wj-ab{--gold:#d4a63c;--gold-light:#f2d48a;--silver:#e8e8ee;--muted:#b4b4bd;
  color:#fff;background:#0b0d10;font-family:var(--font-cairo),system-ui,sans-serif;overflow-x:hidden}
.wj-ab-in{max-width:1360px;margin:0 auto;padding:0 clamp(16px,3vw,32px)}
.wj-ab-narrow{max-width:960px}
.wj-ab-gold{background:linear-gradient(100deg,#b8892a,#f2d48a 45%,#d4a63c 70%,#f7e3a8);
  -webkit-background-clip:text;background-clip:text;color:transparent}

/* ---------- Hero ---------- */
.wj-ab-hero{position:relative;isolation:isolate;padding:clamp(112px,14vw,150px) 0 clamp(56px,7vw,92px);
  background:radial-gradient(60% 45% at 50% 0%,rgba(212,166,60,.16),transparent 70%),#0b0d10}
.wj-ab-glow{position:absolute;top:40px;inset-inline:0;margin:auto;width:min(760px,90vw);height:240px;z-index:-1;pointer-events:none;
  background:radial-gradient(circle,rgba(212,166,60,.18),transparent 70%);filter:blur(60px)}

.wj-ab-bread{display:inline-flex;align-items:center;gap:10px;margin-bottom:26px;font-size:.86rem;color:var(--muted)}
.wj-ab-bread a{color:var(--gold-light);text-decoration:none}
.wj-ab-bread a:hover{text-decoration:underline}

.wj-ab-hero-grid{display:grid;grid-template-columns:1.2fr .85fr;gap:clamp(28px,4vw,56px);align-items:center}
.wj-ab-eyebrow{display:inline-flex;align-items:center;gap:12px;margin:0 0 14px;color:var(--gold-light);
  font-size:.78rem;font-weight:800;letter-spacing:.28em}
.wj-ab-eyebrow span{width:38px;height:1px;background:linear-gradient(270deg,transparent,var(--gold))}
.wj-ab-h1{margin:0 0 18px;font-size:clamp(2rem,4.3vw,3.45rem);font-weight:900;line-height:1.25}
.wj-ab-lead{margin:0 0 24px;max-width:60ch;color:var(--silver);font-size:clamp(1rem,1.35vw,1.14rem);line-height:1.95}
.wj-ab-lead strong{color:var(--gold-light)}

.wj-ab-trust{display:flex;flex-wrap:wrap;gap:12px 22px;margin-bottom:28px}
.wj-ab-trust span{display:inline-flex;align-items:center;gap:8px;font-size:.9rem;font-weight:700;color:var(--silver)}
.wj-ab-trust svg{color:var(--gold-light)}

.wj-ab-actions{display:flex;flex-wrap:wrap;gap:14px}
.wj-ab-btn-gold{display:inline-flex;align-items:center;gap:10px;padding:14px 26px;border-radius:14px;border:1px solid #f2d48a;
  color:#1a1204;font-weight:800;font-size:.98rem;text-decoration:none;
  background:linear-gradient(180deg,#f7dc96,#d4a63c 60%,#b8892a);
  box-shadow:inset 0 1px 0 rgba(255,255,255,.55),0 4px 0 #7a5d1b,0 14px 26px -8px rgba(212,166,60,.55);
  transition:transform .2s,box-shadow .2s}
.wj-ab-btn-gold:hover{transform:translateY(-2px);box-shadow:inset 0 1px 0 rgba(255,255,255,.6),0 6px 0 #7a5d1b,0 18px 30px -8px rgba(212,166,60,.7)}
.wj-ab-btn-ghost{display:inline-flex;align-items:center;gap:10px;padding:14px 24px;border-radius:14px;
  border:1px solid rgba(212,166,60,.45);color:var(--gold-light);font-weight:700;text-decoration:none;
  background:rgba(255,255,255,.03);transition:border-color .2s,background .2s,transform .2s}
.wj-ab-btn-ghost:hover{border-color:var(--gold-light);background:rgba(212,166,60,.1);transform:translateY(-2px)}

/* بطاقة الميثاق الـ 3D */
.wj-ab-manifesto{padding:28px;border-radius:24px;border:1px solid rgba(212,166,60,.4);
  background:linear-gradient(160deg,rgba(40,33,16,.92),rgba(11,13,16,.98));
  box-shadow:0 4px 0 rgba(90,67,19,.75),0 28px 50px -24px #000;
  transform:perspective(1100px) rotateX(var(--rx,0deg)) rotateY(var(--ry,0deg));
  transition:transform .25s ease-out,border-color .25s}
.wj-ab-manifesto:hover{border-color:var(--gold-light)}
.wj-ab-tag{display:inline-block;padding:6px 14px;border-radius:999px;font-size:.78rem;font-weight:800;color:var(--gold-light);
  border:1px solid rgba(212,166,60,.45);background:rgba(212,166,60,.12);margin-bottom:14px}
.wj-ab-manifesto h2{margin:0 0 10px;font-size:1.45rem;font-weight:800}
.wj-ab-manifesto>p{margin:0 0 20px;color:var(--muted);font-size:.95rem;line-height:1.85}
.wj-ab-manifesto>p strong{color:#fff}
.wj-ab-pillars{list-style:none;margin:0;padding:0;display:grid;gap:14px}
.wj-ab-pillars li{display:flex;align-items:flex-start;gap:14px;padding:12px 14px;border-radius:14px;
  background:rgba(255,255,255,.03);border:1px solid rgba(255,255,255,.07)}
.wj-ab-pillars b{flex:none;font-size:1rem;font-weight:900;color:var(--gold-light);
  width:34px;height:34px;border-radius:10px;display:grid;place-items:center;
  background:rgba(212,166,60,.14);border:1px solid rgba(212,166,60,.35)}
.wj-ab-pillars strong{display:block;font-size:.95rem;color:#fff;margin-bottom:3px}
.wj-ab-pillars small{display:block;color:var(--muted);font-size:.82rem;line-height:1.65}

/* ---------- الأرقام ---------- */
.wj-ab-stats-sec{padding:10px 0 clamp(48px,6vw,80px)}
.wj-ab-stats{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:18px}
.wj-ab-stat{padding:26px 22px;border-radius:22px;text-align:center;border:1px solid rgba(212,166,60,.32);
  background:linear-gradient(180deg,rgba(36,30,15,.72),rgba(12,14,18,.95));
  box-shadow:0 4px 0 rgba(90,67,19,.65),0 22px 40px -24px #000;
  transform:perspective(1000px) rotateX(var(--rx,0deg)) rotateY(var(--ry,0deg));
  transition:transform .25s ease-out,border-color .25s}
.wj-ab-stat:hover{border-color:var(--gold-light)}
.wj-ab-stat-ico{display:grid;place-items:center;width:48px;height:48px;margin:0 auto 14px;border-radius:14px;
  color:#1a1204;font-size:1.15rem;background:linear-gradient(145deg,#f7dc96,#d4a63c 65%,#b8892a);
  box-shadow:inset 0 1px 0 rgba(255,255,255,.55),0 3px 0 #7a5d1b}
.wj-ab-stat strong{display:block;font-size:clamp(2rem,3.4vw,2.7rem);font-weight:900;line-height:1.1;
  background:linear-gradient(100deg,#b8892a,#f2d48a 50%,#d4a63c);-webkit-background-clip:text;background-clip:text;color:transparent}
.wj-ab-stat h3{margin:8px 0 4px;font-size:1.05rem;font-weight:800;color:#fff}
.wj-ab-stat small{color:var(--muted);font-size:.82rem}

/* ---------- أقسام عامة ---------- */
.wj-ab-sec{padding:clamp(56px,7vw,96px) 0}
.wj-ab-sec-alt{background:linear-gradient(180deg,#0b0d10 0%,#120f07 50%,#0b0d10 100%)}
.wj-ab-head{margin-bottom:clamp(28px,4vw,44px)}
.wj-ab-head-center{text-align:center}
.wj-ab-h2{margin:0 0 12px;font-size:clamp(1.75rem,3.5vw,2.75rem);font-weight:800;line-height:1.3}
.wj-ab-sub{margin:0;max-width:62ch;color:var(--muted);font-size:1.02rem;line-height:1.9}

/* ---------- المقارنة ---------- */
.wj-ab-cmp{border-radius:24px;overflow:hidden;border:1px solid rgba(212,166,60,.35);
  background:linear-gradient(180deg,rgba(26,22,13,.85),rgba(11,13,16,.98));
  box-shadow:0 24px 50px -24px #000}
.wj-ab-cmp-head,.wj-ab-cmp-row{display:grid;grid-template-columns:.85fr 1.15fr 1fr;gap:18px;padding:18px 24px;align-items:center}
.wj-ab-cmp-head{background:rgba(212,166,60,.12);border-bottom:1px solid rgba(212,166,60,.3);font-weight:800;font-size:.95rem;color:var(--silver)}
.wj-ab-cmp-head .is-gold{color:var(--gold-light)}
.wj-ab-cmp-row{border-bottom:1px solid rgba(255,255,255,.07)}
.wj-ab-cmp-row:last-child{border-bottom:none}
.wj-ab-cmp-feat{font-weight:800;color:#fff;font-size:.96rem}
.wj-ab-cmp-good,.wj-ab-cmp-bad{display:flex;align-items:flex-start;gap:10px;font-size:.92rem;line-height:1.7}
.wj-ab-cmp-good{color:var(--silver)}
.wj-ab-cmp-good svg{flex:none;margin-top:4px;width:19px;height:19px;padding:3px;border-radius:50%;color:#1a1204;background:var(--gold-light)}
.wj-ab-cmp-bad{color:#8e8e98}
.wj-ab-cmp-bad svg{flex:none;margin-top:5px;width:16px;height:16px;padding:3px;border-radius:50%;color:#9a9aa6;background:rgba(255,255,255,.08)}

/* ---------- الخطوات ---------- */
.wj-ab-steps{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:18px}
.wj-ab-step{padding:24px;border-radius:22px;border:1px solid rgba(212,166,60,.32);
  background:linear-gradient(180deg,rgba(32,27,15,.85),rgba(11,13,16,.96));
  box-shadow:0 4px 0 rgba(90,67,19,.65),0 22px 42px -24px #000;
  transform:perspective(1000px) rotateX(var(--rx,0deg)) rotateY(var(--ry,0deg));
  transition:transform .25s ease-out,border-color .25s}
.wj-ab-step:hover{border-color:var(--gold-light)}
.wj-ab-step-top{display:flex;align-items:center;justify-content:space-between;margin-bottom:18px}
.wj-ab-step-num{font-size:1.85rem;font-weight:900;color:rgba(242,212,138,.35);line-height:1}
.wj-ab-step-ico{display:grid;place-items:center;width:46px;height:46px;border-radius:14px;color:var(--gold-light);
  background:rgba(212,166,60,.14);border:1px solid rgba(212,166,60,.4);font-size:1.1rem}
.wj-ab-step h3{margin:0 0 10px;font-size:1.15rem;font-weight:800;color:#fff}
.wj-ab-step p{margin:0;color:var(--muted);font-size:.9rem;line-height:1.8}

/* ---------- القيم والمدن ---------- */
.wj-ab-values{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:18px;margin-bottom:28px}
.wj-ab-val{padding:26px;border-radius:22px;border:1px solid rgba(212,166,60,.3);
  background:linear-gradient(160deg,rgba(30,26,16,.75),rgba(11,13,16,.96));
  transform:perspective(1000px) rotateX(var(--rx,0deg)) rotateY(var(--ry,0deg));
  transition:transform .25s ease-out,border-color .25s}
.wj-ab-val:hover{border-color:var(--gold-light)}
.wj-ab-val-ico{display:grid;place-items:center;width:44px;height:44px;border-radius:12px;margin-bottom:14px;
  color:#1a1204;background:linear-gradient(145deg,#f7dc96,#d4a63c)}
.wj-ab-val h3{margin:0 0 8px;font-size:1.15rem;font-weight:800}
.wj-ab-val p{margin:0;color:var(--muted);font-size:.93rem;line-height:1.85}

.wj-ab-cities-box{padding:24px 26px;border-radius:22px;border:1px dashed rgba(212,166,60,.45);
  background:linear-gradient(90deg,rgba(212,166,60,.1),rgba(212,166,60,.02))}
.wj-ab-cities-head{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px;margin-bottom:16px}
.wj-ab-cities-head h3{margin:0;display:inline-flex;align-items:center;gap:10px;font-size:1.1rem;font-weight:800}
.wj-ab-cities-head svg{color:var(--gold-light)}
.wj-ab-link{display:inline-flex;align-items:center;gap:8px;color:var(--gold-light);font-size:.9rem;font-weight:700;text-decoration:none}
.wj-ab-link:hover{text-decoration:underline}
.wj-ab-city-chips{display:flex;flex-wrap:wrap;gap:10px}
.wj-ab-chip{padding:9px 16px;border-radius:999px;font-size:.88rem;font-weight:700;color:var(--silver);text-decoration:none;
  border:1px solid rgba(212,166,60,.32);background:rgba(255,255,255,.04);transition:border-color .2s,color .2s,background .2s}
.wj-ab-chip:hover{color:#1a1204;background:var(--gold-light);border-color:var(--gold-light)}

/* ---------- الأسئلة الشائعة ---------- */
.wj-ab-faqs{display:grid;gap:12px}
.wj-ab-faq{border-radius:18px;border:1px solid rgba(212,166,60,.28);background:rgba(17,20,26,.88);overflow:hidden;
  transition:border-color .2s}
.wj-ab-faq[data-open="true"]{border-color:var(--gold-light)}
.wj-ab-faq-q{width:100%;display:flex;align-items:center;justify-content:space-between;gap:16px;padding:18px 22px;
  background:none;border:none;color:#fff;font:inherit;font-size:1.02rem;font-weight:800;text-align:right;cursor:pointer}
.wj-ab-faq-q svg{flex:none;color:var(--gold-light);transition:transform .25s}
.wj-ab-faq[data-open="true"] .wj-ab-faq-q svg{transform:rotate(180deg)}
.wj-ab-faq-a{margin:0;padding:0 22px 20px;color:var(--muted);font-size:.95rem;line-height:1.9;
  border-top:1px solid rgba(255,255,255,.06);padding-top:14px}

/* ---------- نموذج الاستشارة ---------- */
.wj-ab-cta-box{display:grid;grid-template-columns:1fr 1fr;gap:clamp(24px,4vw,48px);padding:clamp(24px,4vw,44px);
  border-radius:28px;border:1px solid rgba(212,166,60,.45);
  background:radial-gradient(60% 60% at 15% 15%,rgba(212,166,60,.16),transparent 70%),linear-gradient(160deg,#18150d,#0c0e13);
  box-shadow:0 6px 0 rgba(90,67,19,.7),0 30px 60px -24px #000}
.wj-ab-direct{display:flex;flex-wrap:wrap;gap:12px;margin-top:26px}
.wj-ab-wa{display:inline-flex;align-items:center;gap:10px;padding:13px 22px;border-radius:14px;
  background:rgba(16,185,129,.18);border:1px solid rgba(52,211,153,.45);color:#a7f3d0;font-weight:800;text-decoration:none;transition:background .2s}
.wj-ab-wa:hover{background:rgba(16,185,129,.3)}
.wj-ab-tel{display:inline-flex;align-items:center;gap:10px;padding:13px 22px;border-radius:14px;
  background:rgba(255,255,255,.05);border:1px solid rgba(212,166,60,.35);color:var(--gold-light);font-weight:800;text-decoration:none}

.wj-ab-form{display:grid;gap:14px}
.wj-ab-field-row{display:grid;grid-template-columns:1fr 1fr;gap:12px}
.wj-ab-field label{display:block;font-size:.82rem;font-weight:700;color:var(--gold-light);margin-bottom:6px}
.wj-ab-field input,.wj-ab-field select,.wj-ab-field textarea{width:100%;padding:12px 14px;border-radius:12px;
  border:1px solid rgba(255,255,255,.14);background:rgba(0,0,0,.45);color:#fff;font:inherit;font-size:.92rem;outline:none;transition:border-color .2s}
.wj-ab-field input:focus,.wj-ab-field select:focus,.wj-ab-field textarea:focus{border-color:var(--gold-light)}
.wj-ab-field select option{background:#11151b;color:#fff}
.wj-ab-submit{display:inline-flex;align-items:center;justify-content:center;gap:10px;min-height:52px;border-radius:14px;
  border:1px solid #f2d48a;color:#1a1204;font:inherit;font-size:1rem;font-weight:800;cursor:pointer;
  background:linear-gradient(180deg,#f7dc96,#d4a63c 60%,#b8892a);
  box-shadow:inset 0 1px 0 rgba(255,255,255,.55),0 4px 0 #7a5d1b,0 14px 24px -8px rgba(212,166,60,.55);
  transition:transform .2s}
.wj-ab-submit:hover{transform:translateY(-2px)}
.wj-ab-ok{margin:4px 0 0;padding:10px 14px;border-radius:10px;background:rgba(16,185,129,.15);border:1px solid rgba(52,211,153,.4);
  color:#a7f3d0;font-size:.86rem;font-weight:700;text-align:center}

/* ---------- التجاوب ---------- */
@media (max-width:1024px){
  .wj-ab-hero-grid,.wj-ab-cta-box{grid-template-columns:1fr}
  .wj-ab-stats,.wj-ab-steps{grid-template-columns:repeat(2,minmax(0,1fr))}
}
@media (max-width:768px){
  .wj-ab-cmp-head{display:none}
  .wj-ab-cmp-row{grid-template-columns:1fr;gap:10px}
  .wj-ab-values,.wj-ab-field-row{grid-template-columns:1fr}
}
@media (max-width:540px){
  .wj-ab-stats,.wj-ab-steps{grid-template-columns:1fr}
}
@media (hover:none){
  .wj-ab-manifesto,.wj-ab-stat,.wj-ab-step,.wj-ab-val{transform:none!important}
}
`;