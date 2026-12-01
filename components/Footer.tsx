"use client";

import { useEffect, useRef, useState } from "react";
import type { CSSProperties, PointerEvent as ReactPointerEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import type { IconType } from "react-icons";
import {
  FaArrowLeft,
  FaArrowUp,
  FaBuilding,
  FaCheck,
  FaClock,
  FaCode,
  FaEnvelope,
  FaFacebookF,
  FaInstagram,
  FaMapMarkerAlt,
  FaShieldAlt,
  FaTiktok,
  FaWhatsapp,
} from "react-icons/fa";

/* ------------------------------------------------------------------ */
/* إعدادات الموقع وبيانات التواصل                                      */
/* ------------------------------------------------------------------ */
const SITE_DOMAIN = "wajiharealestate.com";
const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || `https://${SITE_DOMAIN}`;
const SITE_NAME = "واجهة للتسويق العقاري";
const SITE_NAME_EN = "WAJIHA Real Estate";
const LOGO_ALT = `شعار ${SITE_NAME} - ${SITE_NAME_EN}`;
const CONTACT_EMAIL = "ahmedwebsite962@gmail.com";

/* ⚠️ استبدل الرقمين بالرقمين الحقيقيين (صيغة دولية بدون + أو مسافات) */
const WHATSAPP_MSG = encodeURIComponent(
  "مرحباً فريق واجهة للتسويق العقاري، أرغب في استلام شيت أسعار 2026 واستشارة عقارية مجانية."
);

const WHATSAPP_LINES = [
  {
    id: "footer-sales-1",
    label: "مستشار المبيعات — الخط الأول",
    sub: "رد فوري وشيت أسعار 2026",
    number: "201000000001", // ← الرقم الأول
    title: "تواصل عبر واتساب مع مستشار المبيعات الأول - واجهة للتسويق العقاري",
  },
  {
    id: "footer-sales-2",
    label: "مستشار المبيعات — الخط الثاني",
    sub: "حجز معاينات وأولوية الطروحات",
    number: "201000000002", // ← الرقم الثاني
    title: "تواصل عبر واتساب مع مستشار المبيعات الثاني - واجهة للتسويق العقاري",
  },
];

const QUICK_LINKS = [
  { label: "الرئيسية", href: "/", title: "الصفحة الرئيسية - واجهة للتسويق العقاري" },
  { label: "كل المناطق والمدن", href: "/areas", title: "تصفح جميع المناطق والمدن الجديدة" },
  { label: "المطورون العقاريون", href: "/developers", title: "أكبر المطورين العقاريين في مصر" },
  { label: "العروض الحصرية والطروحات", href: "/offers", title: "أحدث العروض الحصرية وطروحات EOIs" },
  { label: "من نحن", href: "/about", title: "تعرّف على واجهة للتسويق العقاري" },
  { label: "اتصل بنا", href: "/contact", title: "تواصل مع فريق واجهة للتسويق العقاري" },
];

const CITIES_LINKS = [
  { label: "العاصمة الإدارية الجديدة", href: "/areas/new-administrative-capital", title: "مشاريع وكمبوندات العاصمة الإدارية الجديدة" },
  { label: "القاهرة الجديدة والتجمع", href: "/areas/new-cairo", title: "مشاريع وكمبوندات القاهرة الجديدة والتجمع الخامس" },
  { label: "العلمين الجديدة", href: "/areas/new-alamein", title: "مشاريع وأبراج وشاليهات العلمين الجديدة" },
  { label: "الشيخ زايد الجديدة", href: "/areas/sheikh-zayed", title: "كمبوندات وفيلات الشيخ زايد الجديدة" },
  { label: "الساحل الشمالي", href: "/areas/north-coast", title: "قرى ومنتجعات الساحل الشمالي" },
  { label: "العين السخنة", href: "/areas/ain-sokhna", title: "شاليهات ومنتجعات العين السخنة" },
];

const SECTORS_LINKS = [
  { label: "كمبوندات سكنية (شقق وفيلات)", href: "/projects?category=residential", title: "تصفح الكمبوندات السكنية في المدن الجديدة" },
  { label: "مولات ومحلات تجارية", href: "/projects?category=commercial", title: "تصفح المولات والمحلات التجارية للاستثمار" },
  { label: "مكاتب إدارية وعيادات طبية", href: "/projects?category=commercial&unit=office", title: "مكاتب إدارية وعيادات للبيع بالتقسيط" },
  { label: "قرى وشاليهات ساحلية", href: "/projects?category=coastal", title: "تصفح القرى والشاليهات الساحلية في مصر" },
];

type SocialItem = {
  key: string;
  Icon: IconType;
  href: string;
  label: string;
  title: string;
  brand: string;
  external?: boolean;
};

const SOCIALS: SocialItem[] = [
  {
    key: "facebook",
    Icon: FaFacebookF,
    href: "https://www.facebook.com/profile.php?id=61591062786205",
    label: "فيسبوك",
    title: "تابع واجهة للتسويق العقاري على فيسبوك",
    brand: "#1877f2",
    external: true,
  },
  {
    key: "instagram",
    Icon: FaInstagram,
    href: "https://www.instagram.com/wajiha.for.real.estate/",
    label: "إنستجرام",
    title: "تابع واجهة للتسويق العقاري على إنستجرام",
    brand: "#d4a63c",
    external: true,
  },
  {
    key: "tiktok",
    Icon: FaTiktok,
    href: "https://www.tiktok.com/@wajiha.real.estate",
    label: "تيك توك",
    title: "تابع واجهة للتسويق العقاري على تيك توك",
    brand: "#25f4ee",
    external: true,
  },
  {
    key: "email",
    Icon: FaEnvelope,
    href: `mailto:${CONTACT_EMAIL}`,
    label: "البريد الإلكتروني",
    title: "راسل واجهة للتسويق العقاري عبر البريد الإلكتروني",
    brand: "#38bdf8",
    external: false,
  },
];

const vars = (o: Record<string, string | number>) => o as CSSProperties;

/* ------------------------------------------------------------------ */
/* محرك الميلان والإضاءة 3D                                             */
/* ------------------------------------------------------------------ */
function tiltMove(e: ReactPointerEvent<HTMLElement>, max = 14) {
  if (e.pointerType && e.pointerType !== "mouse") return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const el = e.currentTarget;
  const r = el.getBoundingClientRect();
  const x = (e.clientX - r.left) / r.width;
  const y = (e.clientY - r.top) / r.height;
  el.style.setProperty("--ry", `${((x - 0.5) * max).toFixed(2)}deg`);
  el.style.setProperty("--rx", `${((0.5 - y) * max).toFixed(2)}deg`);
  el.style.setProperty("--gx", `${(x * 100).toFixed(0)}%`);
  el.style.setProperty("--gy", `${(y * 100).toFixed(0)}%`);
}

function tiltReset(e: ReactPointerEvent<HTMLElement>) {
  const el = e.currentTarget;
  ["--rx", "--ry", "--gx", "--gy"].forEach((p) => el.style.removeProperty(p));
}

/* ------------------------------------------------------------------ */
/* الفوتر                                                              */
/* ------------------------------------------------------------------ */
export default function Footer() {
  const [waCardOpen, setWaCardOpen] = useState(false);
  const [waIconOpen, setWaIconOpen] = useState(false);
  const waCardRef = useRef<HTMLDivElement>(null);
  const waIconRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!waCardOpen && !waIconOpen) return;
    const onDown = (e: MouseEvent) => {
      const target = e.target as Node;
      if (waCardOpen && waCardRef.current && !waCardRef.current.contains(target)) {
        setWaCardOpen(false);
      }
      if (waIconOpen && waIconRef.current && !waIconRef.current.contains(target)) {
        setWaIconOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setWaCardOpen(false);
        setWaIconOpen(false);
      }
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [waCardOpen, waIconOpen]);

  const scrollToTop = () => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
  };

  return (
    <footer
      dir="rtl"
      className="wj-ft"
      aria-label="تذييل موقع واجهة للتسويق العقاري"
      itemScope
      itemType="https://schema.org/WPFooter"
    >
      <style>{css}</style>

      {/* خلفية الشبكة المعمارية الـ 3D والليزر الذهبي */}
      <div className="wj-ft-stage" aria-hidden="true">
        <div className="wj-ft-grid3d" />
        <div className="wj-ft-orb wj-ft-orb-1" />
        <div className="wj-ft-orb wj-ft-orb-2" />
      </div>
      <div className="wj-ft-beam" aria-hidden="true" />

      <div className="wj-ft-in">
        {/* ============================================================
            1. البطاقة المعمارية الطائرة 3D (VIP CTA)
        ============================================================ */}
        <section
          className="wj-ft-cta"
          aria-labelledby="wj-ft-cta-heading"
          onPointerMove={(e) => tiltMove(e, 6)}
          onPointerLeave={tiltReset}
        >
          <span className="wj-ft-cta-glare" aria-hidden="true" />

          <div className="wj-ft-cta-copy">
            <p className="wj-ft-eyebrow">
              <i aria-hidden="true" />
              WAJIHA INVESTMENT DESK
            </p>
            <h2 id="wj-ft-cta-heading" className="wj-ft-cta-title">
              ابحث بذكاء.. وامتلك وحدتك <span className="wj-ft-gold">بسعر المطور الرسمي</span>
            </h2>
            <div className="wj-ft-badges">
              <span>
                <FaCheck aria-hidden="true" /> عمولة 0% على المشتري
              </span>
              <span>
                <FaCheck aria-hidden="true" /> مقارنات محايدة بالأرقام
              </span>
              <span>
                <FaCheck aria-hidden="true" /> أولوية طروحات 2026 (EOIs)
              </span>
            </div>
          </div>

          <div className="wj-ft-cta-actions">
            {/* زر واتساب مع القائمة المنسدلة للرقمين بدون إظهار الأرقام */}
            <div className="wj-ft-wa-box" ref={waCardRef} data-open={waCardOpen}>
              <button
                type="button"
                className="wj-ft-btn-wa"
                aria-haspopup="menu"
                aria-expanded={waCardOpen}
                aria-label="تواصل عبر واتساب واختر خط المبيعات"
                title="تواصل عبر واتساب واختر خط المبيعات"
                onClick={() => setWaCardOpen((v) => !v)}
              >
                <FaWhatsapp aria-hidden="true" focusable="false" />
                <span>تواصل عبر واتساب الآن</span>
              </button>

              <div className="wj-ft-wa-menu" role="menu" aria-label="اختر خط واتساب">
                <p className="wj-ft-wa-title">اختر مستشار واتساب</p>
                {WHATSAPP_LINES.map((line) => (
                  <a
                    key={line.id}
                    role="menuitem"
                    href={`https://wa.me/${line.number}?text=${WHATSAPP_MSG}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    title={line.title}
                    aria-label={line.title}
                    className="wj-ft-wa-opt"
                    onClick={() => setWaCardOpen(false)}
                  >
                    <span className="wj-ft-wa-ico" aria-hidden="true">
                      <FaWhatsapp focusable="false" />
                    </span>
                    <span className="wj-ft-wa-txt">
                      <strong>{line.label}</strong>
                      <small>{line.sub}</small>
                    </span>
                  </a>
                ))}
              </div>
            </div>

            <Link
              href="/contact"
              className="wj-ft-btn-gold"
              title="احجز استشارة عقارية مجانية مع فريق واجهة"
              aria-label="احجز استشارة عقارية مجانية مع فريق واجهة"
            >
              <span>احجز استشارة مجانية</span>
              <FaArrowLeft aria-hidden="true" focusable="false" />
            </Link>
          </div>
        </section>

        {/* ============================================================
            2. الشبكة الرئيسية للفوتر (4 أعمدة)
        ============================================================ */}
        <div className="wj-ft-cols">
          {/* العمود الأول: الهوية والسوشيال الـ 3D */}
          <div className="wj-ft-brand">
            <Link
              href="/"
              className="wj-ft-logo"
              title={`${SITE_NAME} - الصفحة الرئيسية`}
              aria-label={`${SITE_NAME} - الصفحة الرئيسية`}
              onPointerMove={(e) => tiltMove(e, 14)}
              onPointerLeave={tiltReset}
            >
              <Image
                src="/logo.jpeg"
                alt={LOGO_ALT}
                title={LOGO_ALT}
                width={200}
                height={84}
                style={{ width: "auto", height: "64px" }}
              />
            </Link>

            <p className="wj-ft-desc">
              منصتك العقارية المتخصصة في مشاريع المدن الجديدة بمصر. نجمع لك أقوى المطورين
              وأحدث أسعار 2026 في واجهة واحدة مع استشارة محايدة وعمولة 0% على المشتري.
            </p>

            {/* معلومات الثقة السريعة */}
            <ul className="wj-ft-info">
              <li>
                <FaMapMarkerAlt aria-hidden="true" focusable="false" />
                <span>تغطية شاملة لجميع المدن الجديدة في مصر</span>
              </li>
              <li>
                <FaClock aria-hidden="true" focusable="false" />
                <span>خدمة المستشارين يومياً من 10 صباحاً حتى 10 مساءً</span>
              </li>
              <li>
                <FaEnvelope aria-hidden="true" focusable="false" />
                <a
                  href={`mailto:${CONTACT_EMAIL}`}
                  title="راسل واجهة للتسويق العقاري عبر البريد الإلكتروني"
                  aria-label="راسل واجهة للتسويق العقاري عبر البريد الإلكتروني"
                  dir="ltr"
                >
                  {CONTACT_EMAIL}
                </a>
              </li>
            </ul>

            {/* أيقونات السوشيال الـ 3D + أيقونة الواتساب المنسدلة */}
            <div className="wj-ft-socials" aria-label="حساباتنا الرسمية على مواقع التواصل">
              {SOCIALS.map((s) => {
                const Icon = s.Icon;
                return (
                  <a
                    key={s.key}
                    href={s.href}
                    target={s.external ? "_blank" : undefined}
                    rel={s.external ? "noopener noreferrer me" : undefined}
                    title={s.title}
                    aria-label={s.title}
                    className="wj-ft-3d"
                    style={vars({ "--brand": s.brand })}
                    onPointerMove={(e) => tiltMove(e, 26)}
                    onPointerLeave={tiltReset}
                  >
                    <Icon aria-hidden="true" focusable="false" />
                    <span className="wj-ft-sr">{s.label}</span>
                  </a>
                );
              })}

              {/* أيقونة واتساب 3D بقايمة منسدلة لأعلى */}
              <div className="wj-ft-wa-box is-up" ref={waIconRef} data-open={waIconOpen}>
                <button
                  type="button"
                  className="wj-ft-3d"
                  style={vars({ "--brand": "#25d366" })}
                  aria-haspopup="menu"
                  aria-expanded={waIconOpen}
                  aria-label="تواصل عبر واتساب - اختر خط المبيعات"
                  title="تواصل عبر واتساب - اختر خط المبيعات"
                  onClick={() => setWaIconOpen((v) => !v)}
                  onPointerMove={(e) => tiltMove(e, 26)}
                  onPointerLeave={tiltReset}
                >
                  <FaWhatsapp aria-hidden="true" focusable="false" />
                  <span className="wj-ft-sr">واتساب</span>
                </button>

                <div className="wj-ft-wa-menu" role="menu" aria-label="اختر خط واتساب للتواصل">
                  <p className="wj-ft-wa-title">اختر مستشار واتساب</p>
                  {WHATSAPP_LINES.map((line) => (
                    <a
                      key={`icon-${line.id}`}
                      role="menuitem"
                      href={`https://wa.me/${line.number}?text=${WHATSAPP_MSG}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      title={line.title}
                      aria-label={line.title}
                      className="wj-ft-wa-opt"
                      onClick={() => setWaIconOpen(false)}
                    >
                      <span className="wj-ft-wa-ico" aria-hidden="true">
                        <FaWhatsapp focusable="false" />
                      </span>
                      <span className="wj-ft-wa-txt">
                        <strong>{line.label}</strong>
                        <small>{line.sub}</small>
                      </span>
                    </a>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* العمود الثاني: روابط سريعة */}
          <nav className="wj-ft-col" aria-label="روابط سريعة">
            <h3 className="wj-ft-col-title">روابط سريعة</h3>
            <ul>
              {QUICK_LINKS.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} title={item.title} aria-label={item.title}>
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* العمود الثالث: أهم المدن الجديدة */}
          <nav className="wj-ft-col" aria-label="أهم المدن الجديدة">
            <h3 className="wj-ft-col-title">أهم المدن الجديدة</h3>
            <ul>
              {CITIES_LINKS.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} title={item.title} aria-label={item.title}>
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* العمود الرابع: قطاعات الاستثمار وبطاقة الثقة */}
          <div className="wj-ft-col">
            <h3 className="wj-ft-col-title">قطاعات الاستثمار</h3>
            <ul>
              {SECTORS_LINKS.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} title={item.title} aria-label={item.title}>
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>

            <div className="wj-ft-trust-pill">
              <span className="wj-ft-trust-ico" aria-hidden="true">
                <FaShieldAlt focusable="false" />
              </span>
              <div>
                <strong>استثمارك بأمان كامل</strong>
                <small>جميع التعاقدات والمدفوعات تتم مباشرة مع المطور العقاري</small>
              </div>
            </div>
          </div>
        </div>

        {/* ============================================================
            3. العلامة المائية المجسمة 3D في الخلفية
        ============================================================ */}
        <div className="wj-ft-monolith" aria-hidden="true">
          <span className="wj-ft-word3d">WAJIHA</span>
          <span className="wj-ft-subword">
            <FaBuilding /> REAL ESTATE ADVISORY • EGYPT NEW CITIES
          </span>
        </div>

        {/* ============================================================
            4. الشريط السفلي + توقيع المصمم + زر العودة للأعلى 3D
        ============================================================ */}
        <div className="wj-ft-bottom">
          <p className="wj-ft-copy">
            © {new Date().getFullYear()}{" "}
            <Link
              href="/"
              title="الموقع الرسمي لشركة واجهة للتسويق العقاري"
              aria-label="الموقع الرسمي لشركة واجهة للتسويق العقاري"
            >
              {SITE_NAME} ({SITE_DOMAIN})
            </Link>{" "}
            — جميع الحقوق محفوظة.
          </p>

          {/* توقيع التصميم والتطوير */}
          <a
            href="https://amrsalm.com"
            target="_blank"
            rel="noopener noreferrer"
            title="تصميم وتطوير amr salem — زيارة amrsalm.com"
            aria-label="تصميم وتطوير amr salem — زيارة موقع amrsalm.com"
            className="wj-ft-credit"
          >
            <FaCode aria-hidden="true" focusable="false" />
            <span>تصميم وتطوير</span>
            <strong dir="ltr">amr salem</strong>
          </a>

          <div className="wj-ft-legal">
            <Link
              href="/privacy-policy"
              title="سياسة الخصوصية وحماية البيانات - واجهة للتسويق العقاري"
              aria-label="سياسة الخصوصية وحماية البيانات"
            >
              سياسة الخصوصية
            </Link>
            <span aria-hidden="true">•</span>
            <Link
              href="/about"
              title="تعرّف على واجهة للتسويق العقاري"
              aria-label="تعرّف على واجهة للتسويق العقاري"
            >
              من نحن
            </Link>
            <span aria-hidden="true">•</span>
            <Link
              href="/contact"
              title="تواصل مع فريق واجهة للتسويق العقاري"
              aria-label="تواصل مع فريق واجهة للتسويق العقاري"
            >
              اتصل بنا
            </Link>

            <button
              type="button"
              className="wj-ft-top"
              onClick={scrollToTop}
              title="العودة إلى أعلى الصفحة"
              aria-label="العودة إلى أعلى الصفحة"
              onPointerMove={(e) => tiltMove(e, 22)}
              onPointerLeave={tiltReset}
            >
              <FaArrowUp aria-hidden="true" focusable="false" />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}

/* ------------------------------------------------------------------ */
/* الستايل الـ 3D المعماري الفاخر                                       */
/* ------------------------------------------------------------------ */
const css = `
.wj-ft{--gold:#d4a63c;--gold-light:#f2d48a;--gold-dark:#8a6a1f;--silver:#e8e8ee;--muted:#a8a8b3;
  position:relative;isolation:isolate;overflow:clip;color:#fff;
  background:linear-gradient(180deg,#080a0d 0%,#050608 45%,#030406 100%);
  padding:clamp(56px,7vw,92px) 0 28px;
  font-family:var(--font-cairo),var(--wj-body),system-ui,sans-serif}
.wj-ft-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
.wj-ft-in{position:relative;z-index:2;max-width:1360px;margin:0 auto;padding:0 clamp(16px,3vw,32px)}
.wj-ft-gold{background:linear-gradient(100deg,#b8892a,#f2d48a 45%,#d4a63c 70%,#f7e3a8);
  -webkit-background-clip:text;background-clip:text;color:transparent}

/* ---------- خط الليزر العلوي والخلفية الـ 3D ---------- */
.wj-ft-beam{position:absolute;top:0;inset-inline:0;height:2px;pointer-events:none;z-index:3;
  background:linear-gradient(90deg,transparent 5%,rgba(212,166,60,.4) 25%,#f7e3a8 50%,rgba(212,166,60,.4) 75%,transparent 95%);
  box-shadow:0 0 24px 2px rgba(212,166,60,.55)}

.wj-ft-stage{position:absolute;inset:0;z-index:0;pointer-events:none;overflow:hidden;perspective:680px}
.wj-ft-grid3d{position:absolute;left:-30%;right:-30%;bottom:-120px;height:460px;
  transform:rotateX(68deg);transform-origin:bottom center;
  background-image:
    linear-gradient(to right,rgba(212,166,60,.16) 1px,transparent 1px),
    linear-gradient(to bottom,rgba(212,166,60,.16) 1px,transparent 1px);
  background-size:64px 64px;
  -webkit-mask-image:radial-gradient(ellipse 68% 72% at 50% 80%,#000 20%,transparent 78%);
  mask-image:radial-gradient(ellipse 68% 72% at 50% 80%,#000 20%,transparent 78%);
  opacity:.7}
.wj-ft-orb{position:absolute;border-radius:50%;filter:blur(90px);opacity:.26}
.wj-ft-orb-1{width:520px;height:280px;top:-80px;inset-inline-start:12%;
  background:radial-gradient(circle,#d4a63c,transparent 70%)}
.wj-ft-orb-2{width:440px;height:260px;bottom:40px;inset-inline-end:8%;
  background:radial-gradient(circle,#1e3a5f,transparent 72%)}

/* ---------- 1. بطاقة VIP الطائرة 3D ---------- */
.wj-ft-cta{position:relative;z-index:10;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:24px;
  padding:clamp(24px,3.6vw,40px);margin-bottom:clamp(44px,6vw,72px);border-radius:26px;
  border:1px solid rgba(212,166,60,.45);
  background:
    radial-gradient(55% 90% at 10% 10%,rgba(212,166,60,.18),transparent 70%),
    linear-gradient(145deg,rgba(32,27,15,.92),rgba(10,12,16,.96));
  box-shadow:
    0 1px 0 rgba(255,255,255,.12) inset,
    0 6px 0 rgba(90,67,19,.8),
    0 34px 64px -26px rgba(0,0,0,.95);
  transform-style:preserve-3d;
  transform:perspective(1200px) rotateX(var(--rx,0deg)) rotateY(var(--ry,0deg));
  transition:transform .24s ease-out,border-color .3s,box-shadow .3s}
.wj-ft-cta:hover{border-color:var(--gold-light);
  box-shadow:0 1px 0 rgba(255,255,255,.18) inset,0 6px 0 rgba(90,67,19,.85),0 0 44px -14px rgba(212,166,60,.45),0 38px 70px -24px #000}
.wj-ft-cta-glare{position:absolute;inset:0;border-radius:inherit;pointer-events:none;opacity:0;transition:opacity .3s;
  background:radial-gradient(circle at var(--gx,50%) var(--gy,20%),rgba(242,212,138,.16),transparent 52%)}
.wj-ft-cta:hover .wj-ft-cta-glare{opacity:1}

.wj-ft-cta-copy{flex:1 1 420px;transform:translateZ(18px)}
.wj-ft-eyebrow{display:inline-flex;align-items:center;gap:10px;margin:0 0 10px;color:var(--gold-light);
  font-size:.76rem;font-weight:800;letter-spacing:.26em}
.wj-ft-eyebrow i{width:8px;height:8px;border-radius:50%;background:var(--gold-light);
  box-shadow:0 0 12px var(--gold-light)}
.wj-ft-cta-title{margin:0 0 14px;font-size:clamp(1.45rem,2.7vw,2.2rem);font-weight:900;line-height:1.3}
.wj-ft-badges{display:flex;flex-wrap:wrap;gap:10px 20px}
.wj-ft-badges span{display:inline-flex;align-items:center;gap:7px;font-size:.86rem;font-weight:700;color:var(--silver)}
.wj-ft-badges svg{color:var(--gold-light);font-size:.8rem}

.wj-ft-cta-actions{display:flex;flex-wrap:wrap;align-items:center;gap:12px;transform:translateZ(26px)}
.wj-ft-btn-gold{display:inline-flex;align-items:center;justify-content:center;gap:10px;padding:14px 24px;border-radius:14px;
  border:1px solid #f2d48a;color:#1a1204;font-weight:800;font-size:.94rem;text-decoration:none;white-space:nowrap;
  background:linear-gradient(180deg,#f7dc96,#d4a63c 60%,#b8892a);
  box-shadow:inset 0 1px 0 rgba(255,255,255,.55),0 4px 0 #7a5d1b,0 14px 24px -8px rgba(212,166,60,.55);
  transition:transform .2s,box-shadow .2s}
.wj-ft-btn-gold:hover{transform:translateY(-2px);box-shadow:inset 0 1px 0 rgba(255,255,255,.65),0 6px 0 #7a5d1b,0 18px 28px -8px rgba(212,166,60,.7)}
.wj-ft-btn-gold:active{transform:translateY(2px);box-shadow:0 1px 0 #7a5d1b}

.wj-ft-btn-wa{display:inline-flex;align-items:center;justify-content:center;gap:10px;padding:14px 22px;border-radius:14px;
  border:1px solid rgba(52,211,153,.5);color:#bbf7d0;font:inherit;font-weight:800;font-size:.94rem;cursor:pointer;white-space:nowrap;
  background:linear-gradient(180deg,rgba(16,185,129,.24),rgba(6,78,59,.35));
  box-shadow:inset 0 1px 0 rgba(255,255,255,.15),0 4px 0 rgba(6,78,59,.9),0 14px 24px -10px rgba(16,185,129,.45);
  transition:transform .2s,background .2s,border-color .2s}
.wj-ft-btn-wa:hover{transform:translateY(-2px);background:rgba(16,185,129,.32);border-color:#6ee7b7}
.wj-ft-btn-wa svg{font-size:1.15rem}

/* ---------- قائمة الواتساب المنسدلة (مخفية الأرقام) ---------- */
.wj-ft-wa-box{position:relative;display:inline-flex}
.wj-ft-wa-menu{position:absolute;inset-inline-end:0;top:calc(100% + 12px);z-index:60;width:258px;padding:10px;border-radius:16px;
  border:1px solid rgba(212,166,60,.5);
  background:linear-gradient(160deg,rgba(26,22,12,.98),rgba(8,10,14,.98));
  -webkit-backdrop-filter:blur(16px);backdrop-filter:blur(16px);
  box-shadow:0 20px 44px -10px rgba(0,0,0,.95),0 0 26px -10px rgba(37,211,102,.35);
  display:grid;gap:6px;opacity:0;visibility:hidden;pointer-events:none;
  transform:translateY(-8px) scale(.96);
  transition:opacity .22s ease,transform .24s cubic-bezier(.22,1,.36,1),visibility .22s}
.wj-ft-wa-box.is-up .wj-ft-wa-menu{top:auto;bottom:calc(100% + 12px);inset-inline-end:auto;inset-inline-start:0;
  transform:translateY(8px) scale(.96)}
.wj-ft-wa-box[data-open="true"] .wj-ft-wa-menu{opacity:1;visibility:visible;pointer-events:auto;transform:translateY(0) scale(1)}

.wj-ft-wa-title{margin:0;padding:4px 8px 8px;border-bottom:1px solid rgba(212,166,60,.22);
  font-size:.78rem;font-weight:800;color:var(--gold-light);text-align:right}
.wj-ft-wa-opt{display:flex;align-items:center;gap:10px;padding:10px 11px;border-radius:12px;
  border:1px solid rgba(255,255,255,.07);background:rgba(255,255,255,.03);
  color:#fff;text-decoration:none;transition:background .2s,border-color .2s,transform .18s}
.wj-ft-wa-opt:hover{background:rgba(37,211,102,.15);border-color:rgba(37,211,102,.52);transform:translateX(-2px)}
.wj-ft-wa-ico{flex:none;width:34px;height:34px;border-radius:10px;display:grid;place-items:center;
  font-size:1rem;color:#86efac;background:rgba(37,211,102,.18);border:1px solid rgba(37,211,102,.42)}
.wj-ft-wa-txt{display:flex;flex-direction:column;gap:2px;min-width:0;text-align:right}
.wj-ft-wa-txt strong{font-size:.85rem;font-weight:700;color:#fff;line-height:1.3}
.wj-ft-wa-txt small{font-size:.72rem;color:var(--muted)}

/* ---------- 2. الأعمدة الرئيسية ---------- */
.wj-ft-cols{display:grid;grid-template-columns:1.45fr .85fr .95fr 1.1fr;gap:clamp(28px,4vw,44px);
  padding-bottom:clamp(36px,5vw,56px);border-bottom:1px solid rgba(212,166,60,.2)}

.wj-ft-logo{display:inline-block;margin-bottom:16px;border-radius:12px;
  transform:perspective(600px) rotateX(var(--rx,0deg)) rotateY(var(--ry,0deg));
  transition:transform .2s ease-out}
.wj-ft-logo img{display:block;mix-blend-mode:lighten;filter:drop-shadow(0 6px 16px rgba(212,166,60,.3))}
.wj-ft-desc{margin:0 0 18px;max-width:44ch;color:var(--muted);font-size:.92rem;line-height:1.9}

.wj-ft-info{list-style:none;margin:0 0 22px;padding:0;display:grid;gap:10px}
.wj-ft-info li{display:flex;align-items:center;gap:10px;color:var(--silver);font-size:.86rem}
.wj-ft-info svg{flex:none;color:var(--gold-light);font-size:.9rem}
.wj-ft-info a{color:var(--gold-light);text-decoration:none;font-weight:600}
.wj-ft-info a:hover{text-decoration:underline}

/* أيقونات السوشيال الـ 3D */
.wj-ft-socials{display:flex;flex-wrap:wrap;align-items:center;gap:10px}
.wj-ft-3d{--s:42px;position:relative;display:grid;place-items:center;width:var(--s);height:var(--s);padding:0;
  border-radius:12px;border:1px solid rgba(212,166,60,.52);color:var(--gold-light);
  font:inherit;font-size:1.05rem;text-decoration:none;cursor:pointer;
  background:
    radial-gradient(circle at var(--gx,30%) var(--gy,18%),rgba(255,255,255,.16),transparent 55%),
    linear-gradient(145deg,#2c2517,#0c0b08);
  transform-style:preserve-3d;
  transform:perspective(500px) translateY(var(--lift,0px)) rotateX(var(--rx,0deg)) rotateY(var(--ry,0deg));
  transition:transform .18s ease-out,box-shadow .25s,color .25s,border-color .25s;
  box-shadow:0 1px 0 #8a6a1f,0 2px 0 #7a5d1b,0 3px 0 #6a5017,0 4px 0 #5a4313,
    0 10px 16px -4px rgba(0,0,0,.78),inset 0 1px 0 rgba(255,255,255,.2),inset 0 -8px 12px rgba(0,0,0,.45)}
.wj-ft-3d svg{transform:translateZ(14px);filter:drop-shadow(0 3px 3px rgba(0,0,0,.7));transition:transform .25s}
.wj-ft-3d:hover,.wj-ft-wa-box[data-open="true"] .wj-ft-3d{--lift:-4px;color:#fff;border-color:var(--brand);
  background:
    radial-gradient(circle at var(--gx,30%) var(--gy,18%),rgba(255,255,255,.22),transparent 55%),
    radial-gradient(circle at 50% 130%,color-mix(in srgb,var(--brand) 70%,transparent),transparent 70%),
    linear-gradient(145deg,#2c2517,#0c0b08);
  box-shadow:0 1px 0 #8a6a1f,0 2px 0 #7a5d1b,0 3px 0 #6a5017,0 4px 0 #5a4313,
    0 0 22px -2px var(--brand),0 16px 20px -6px rgba(0,0,0,.85)}
.wj-ft-3d:hover svg{transform:translateZ(20px) scale(1.1)}
.wj-ft-3d:active{--lift:0px;box-shadow:0 1px 0 #6a5017,0 4px 8px -2px rgba(0,0,0,.7)}

/* قوائم الأعمدة */
.wj-ft-col-title{position:relative;margin:0 0 18px;padding-bottom:10px;font-size:1.05rem;font-weight:800;color:var(--gold-light)}
.wj-ft-col-title::after{content:"";position:absolute;bottom:0;inset-inline-start:0;width:36px;height:2px;border-radius:2px;
  background:linear-gradient(270deg,transparent,var(--gold-light))}
.wj-ft-col ul{list-style:none;margin:0;padding:0;display:grid;gap:10px}
.wj-ft-col li a{position:relative;display:inline-flex;align-items:center;gap:8px;color:var(--muted);
  font-size:.9rem;font-weight:500;text-decoration:none;transition:color .2s,transform .2s}
.wj-ft-col li a::before{content:"";width:6px;height:6px;border-radius:50%;background:rgba(212,166,60,.45);
  transition:background .2s,transform .2s,box-shadow .2s}
.wj-ft-col li a:hover{color:var(--gold-light);transform:translateX(-4px)}
.wj-ft-col li a:hover::before{background:var(--gold-light);box-shadow:0 0 10px var(--gold-light);transform:scale(1.25)}

.wj-ft-trust-pill{margin-top:20px;padding:14px 16px;border-radius:16px;display:flex;align-items:flex-start;gap:12px;
  border:1px solid rgba(212,166,60,.3);
  background:linear-gradient(145deg,rgba(212,166,60,.11),rgba(255,255,255,.02));
  box-shadow:inset 0 1px 0 rgba(255,255,255,.08)}
.wj-ft-trust-ico{flex:none;width:36px;height:36px;border-radius:10px;display:grid;place-items:center;
  color:#1a1204;background:linear-gradient(145deg,#f7dc96,#d4a63c)}
.wj-ft-trust-pill strong{display:block;font-size:.88rem;color:#fff;margin-bottom:2px}
.wj-ft-trust-pill small{display:block;font-size:.77rem;color:var(--muted);line-height:1.6}

/* ---------- 3. الشعار المعماري المجسم 3D في الخلفية ---------- */
.wj-ft-monolith{display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;
  padding:clamp(20px,3vw,36px) 0 16px;user-select:none}
.wj-ft-word3d{font-size:clamp(3.2rem,11vw,8.2rem);font-weight:900;letter-spacing:.22em;line-height:.95;
  color:#14120c;
  -webkit-text-stroke:1px rgba(242,212,138,.28);
  text-shadow:
    0 1px 0 rgba(212,166,60,.26),
    0 2px 0 rgba(168,125,36,.22),
    0 3px 0 rgba(122,93,27,.19),
    0 4px 0 rgba(90,67,19,.16),
    0 5px 0 rgba(58,43,12,.14),
    0 18px 34px rgba(0,0,0,.95)}
.wj-ft-subword{margin-top:8px;display:inline-flex;align-items:center;gap:8px;
  font-size:.72rem;font-weight:700;letter-spacing:.34em;color:rgba(242,212,138,.45)}

/* ---------- 4. الشريط السفلي + توقيع المصمم + زر العودة للأعلى 3D ---------- */
.wj-ft-bottom{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:16px;
  padding-top:20px;border-top:1px solid rgba(255,255,255,.07)}
.wj-ft-copy{margin:0;color:var(--muted);font-size:.84rem}
.wj-ft-copy a{color:var(--gold-light);font-weight:700;text-decoration:none}
.wj-ft-copy a:hover{text-decoration:underline}

/* توقيع التصميم */
.wj-ft-credit{display:inline-flex;align-items:center;gap:8px;padding:7px 15px;border-radius:999px;
  border:1px solid rgba(212,166,60,.32);
  background:linear-gradient(145deg,rgba(212,166,60,.1),rgba(14,18,26,.85));
  color:var(--muted);font-size:.8rem;font-weight:600;text-decoration:none;
  box-shadow:inset 0 1px 0 rgba(255,255,255,.08),0 6px 16px -8px rgba(0,0,0,.85);
  transition:transform .2s,border-color .25s,box-shadow .25s,color .25s}
.wj-ft-credit svg{color:var(--gold-light);font-size:.82rem;transition:transform .25s}
.wj-ft-credit strong{font-weight:800;letter-spacing:.04em;
  background:linear-gradient(100deg,#f2d48a,#d4a63c 60%,#f7e3a8);
  -webkit-background-clip:text;background-clip:text;color:transparent}
.wj-ft-credit:hover{transform:translateY(-2px);border-color:var(--gold-light);color:var(--silver);
  box-shadow:inset 0 1px 0 rgba(255,255,255,.16),0 0 22px -6px rgba(212,166,60,.45)}
.wj-ft-credit:hover svg{transform:scale(1.12)}

.wj-ft-legal{display:flex;flex-wrap:wrap;align-items:center;gap:12px;font-size:.84rem;color:var(--muted)}
.wj-ft-legal a{color:var(--silver);text-decoration:none;transition:color .2s}
.wj-ft-legal a:hover{color:var(--gold-light)}

.wj-ft-top{margin-inline-start:8px;width:44px;height:44px;border-radius:12px;display:grid;place-items:center;
  border:1px solid #f2d48a;color:#1a1204;font-size:.95rem;cursor:pointer;
  background:linear-gradient(180deg,#f7dc96,#d4a63c 60%,#b8892a);
  transform:perspective(500px) rotateX(var(--rx,0deg)) rotateY(var(--ry,0deg));
  box-shadow:inset 0 1px 0 rgba(255,255,255,.6),0 4px 0 #7a5d1b,0 12px 22px -6px rgba(212,166,60,.55);
  transition:transform .2s,box-shadow .2s}
.wj-ft-top:hover{transform:translateY(-3px);box-shadow:inset 0 1px 0 rgba(255,255,255,.65),0 6px 0 #7a5d1b,0 16px 26px -6px rgba(212,166,60,.7)}
.wj-ft-top:active{transform:translateY(2px);box-shadow:0 1px 0 #7a5d1b}

.wj-ft a:focus-visible,.wj-ft button:focus-visible{outline:2px solid var(--gold-light);outline-offset:3px}

/* ---------- التجاوب ---------- */
@media (max-width:1080px){
  .wj-ft-cols{grid-template-columns:repeat(2,minmax(0,1fr))}
  .wj-ft-bottom{justify-content:center;text-align:center}
}
@media (max-width:640px){
  .wj-ft-cols{grid-template-columns:1fr}
  .wj-ft-cta-actions{width:100%}
  .wj-ft-btn-gold,.wj-ft-btn-wa,.wj-ft-wa-box{width:100%}
  .wj-ft-wa-menu{inset-inline-end:0;width:100%}
  .wj-ft-bottom{flex-direction:column;text-align:center}
  .wj-ft-word3d{letter-spacing:.12em}
}
@media (hover:none){
  .wj-ft-cta,.wj-ft-3d,.wj-ft-logo,.wj-ft-top{transform:none!important}
}
@media (prefers-reduced-motion:reduce){
  .wj-ft *,.wj-ft-wa-menu{transition:none!important}
}
`;