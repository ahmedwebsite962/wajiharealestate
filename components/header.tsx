"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Reem_Kufi, Tajawal } from "next/font/google";
import type { CSSProperties, PointerEvent as ReactPointerEvent } from "react";
import type { IconType } from "react-icons";
import {
  FaEnvelope,
  FaFacebookF,
  FaInstagram,
  FaTiktok,
  FaWhatsapp,
} from "react-icons/fa";

const reem = Reem_Kufi({ subsets: ["arabic", "latin"], variable: "--wj-head", display: "swap" });
const tajawal = Tajawal({
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "700"],
  variable: "--wj-body",
  display: "swap",
});

/* ------------------------------------------------------------------ */
/* إعدادات الموقع وبيانات التواصل                                      */
/* ------------------------------------------------------------------ */
const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://wajiharealestate.com";
const SITE_NAME = "واجهة للتسويق العقاري";
const SITE_NAME_EN = "Wajiha Real Estate";
const LOGO_ALT = `شعار ${SITE_NAME} - ${SITE_NAME_EN}`;
const CONTACT_EMAIL = "ahmedwebsite962@gmail.com";

/* ⚠️ حط رقمين الواتساب الحقيقيين هنا بصيغة دولية بدون + أو مسافات (مثال: 201012345678) */
const WHATSAPP_MSG = encodeURIComponent(
  "مرحباً فريق واجهة للتسويق العقاري، أرغب في الاستفسار عن أحدث المشاريع المتاحة."
);

const WHATSAPP_LINES = [
  {
    id: "sales-1",
    label: "مستشار المبيعات — الخط الأول",
    sub: "تواصل فوري عبر واتساب",
    number: "201000000001", // ← استبدل بالرقم الأول
    title: "تواصل عبر واتساب مع مستشار المبيعات الأول - واجهة للتسويق العقاري",
  },
  {
    id: "sales-2",
    label: "مستشار المبيعات — الخط الثاني",
    sub: "تواصل فوري عبر واتساب",
    number: "201000000002", // ← استبدل بالرقم الثاني
    title: "تواصل عبر واتساب مع مستشار المبيعات الثاني - واجهة للتسويق العقاري",
  },
];

/* العناصر + السلج (slug) بتاع كل صفحة */
const NAV = [
  { label: "الرئيسية", slug: "", title: "الصفحة الرئيسية - واجهة للتسويق العقاري" },
  { label: "المناطق", slug: "areas", title: "تصفح المناطق العقارية - واجهة للتسويق العقاري" },
  { label: "المطورين", slug: "developers", title: "المطورون العقاريون ومشروعاتهم - واجهة" },
  { label: "من نحن", slug: "about", title: "تعرّف على واجهة للتسويق العقاري" },
  { label: "اتصل بنا", slug: "contact", title: "تواصل مع فريق واجهة للتسويق العقاري" },
  { label: "سياسة الخصوصية", slug: "privacy-policy", title: "سياسة الخصوصية - واجهة للتسويق العقاري" },
].map((n) => ({ ...n, href: `/${n.slug}` }));

type SocialItem = {
  key: string;
  Icon: IconType;
  href: string;
  label: string;
  title: string;
  brand: string;
  external?: boolean;
};

/* بيسمح بتمرير CSS variables في style من غير أخطاء TypeScript */
const vars = (o: Record<string, string | number>) => o as CSSProperties;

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

/* ------------------------------------------------------------------ */
/* تأثير الميلان 3D مع الماوس                                           */
/* ------------------------------------------------------------------ */
function tiltMove(e: ReactPointerEvent<HTMLElement>, max = 26) {
  if (e.pointerType && e.pointerType !== "mouse") return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const el = e.currentTarget;
  const r = el.getBoundingClientRect();
  const x = (e.clientX - r.left) / r.width;
  const y = (e.clientY - r.top) / r.height;
  el.style.setProperty("--ry", `${((x - 0.5) * max).toFixed(1)}deg`);
  el.style.setProperty("--rx", `${((0.5 - y) * max).toFixed(1)}deg`);
  el.style.setProperty("--gx", `${(x * 100).toFixed(0)}%`);
  el.style.setProperty("--gy", `${(y * 100).toFixed(0)}%`);
}
function tiltReset(e: ReactPointerEvent<HTMLElement>) {
  const el = e.currentTarget;
  ["--rx", "--ry", "--gx", "--gy"].forEach((p) => el.style.removeProperty(p));
}

function Social({ s }: { s: SocialItem }) {
  const { Icon } = s;
  return (
    <a
      href={s.href}
      target={s.external ? "_blank" : undefined}
      rel={s.external ? "noopener noreferrer me" : undefined}
      aria-label={s.title}
      title={s.title}
      className="wj-3d"
      style={vars({ "--brand": s.brand })}
      onPointerMove={tiltMove}
      onPointerLeave={tiltReset}
    >
      <Icon aria-hidden="true" focusable="false" />
      <span className="wj-sr">{s.label}</span>
    </a>
  );
}

/* ------------------------------------------------------------------ */
/* قائمة الواتساب المنسدلة (دون إظهار الأرقام)                          */
/* ------------------------------------------------------------------ */
function WhatsAppMenu({
  open,
  onToggle,
  onSelect,
  placement = "down",
  containerRef,
}: {
  open: boolean;
  onToggle: () => void;
  onSelect: () => void;
  placement?: "down" | "up";
  containerRef: React.RefObject<HTMLDivElement | null>;
}) {
  return (
    <div className="wj-wa-wrap" ref={containerRef} data-open={open} data-place={placement}>
      <button
        type="button"
        className="wj-3d"
        style={vars({ "--brand": "#25d366" })}
        aria-label="تواصل معنا عبر واتساب - اختر خط المبيعات"
        title="تواصل معنا عبر واتساب - اختر خط المبيعات"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={onToggle}
        onPointerMove={tiltMove}
        onPointerLeave={tiltReset}
      >
        <FaWhatsapp aria-hidden="true" focusable="false" />
        <span className="wj-sr">واتساب</span>
      </button>

      <div className="wj-wa-pop" role="menu" aria-label="اختر خط واتساب للتواصل">
        <p className="wj-wa-head">اختر مستشار واتساب</p>
        {WHATSAPP_LINES.map((line) => (
          <a
            key={line.id}
            role="menuitem"
            href={`https://wa.me/${line.number}?text=${WHATSAPP_MSG}`}
            target="_blank"
            rel="noopener noreferrer"
            title={line.title}
            aria-label={line.title}
            className="wj-wa-item"
            onClick={onSelect}
          >
            <span className="wj-wa-ico" aria-hidden="true">
              <FaWhatsapp focusable="false" />
            </span>
            <span className="wj-wa-txt">
              <strong>{line.label}</strong>
              <small>{line.sub}</small>
            </span>
          </a>
        ))}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* الهيدر                                                              */
/* ------------------------------------------------------------------ */
export default function Header() {
  const pathname = usePathname() || "/";
  const [open, setOpen] = useState(false);
  const [waDesktopOpen, setWaDesktopOpen] = useState(false);
  const [waMobileOpen, setWaMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const burgerRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const waDesktopRef = useRef<HTMLDivElement>(null);
  const waMobileRef = useRef<HTMLDivElement>(null);

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  const close = useCallback(() => {
    setOpen(false);
    setWaMobileOpen(false);
    burgerRef.current?.focus();
  }, []);

  /* ظل/حجم الهيدر عند السكرول */
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  /* إغلاق قائمة الواتساب عند الضغط خارجها أو الضغط على Escape */
  useEffect(() => {
    if (!waDesktopOpen && !waMobileOpen) return;
    const onPointerDown = (e: MouseEvent) => {
      const target = e.target as Node;
      if (waDesktopOpen && waDesktopRef.current && !waDesktopRef.current.contains(target)) {
        setWaDesktopOpen(false);
      }
      if (waMobileOpen && waMobileRef.current && !waMobileRef.current.contains(target)) {
        setWaMobileOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setWaDesktopOpen(false);
        setWaMobileOpen(false);
      }
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [waDesktopOpen, waMobileOpen]);

  /* قفل السكرول + Escape + تركيز للقائمة الجانبية */
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open, close]);

  /* اقفل القوائم لما الصفحة تتغير أو الشاشة تكبر */
  useEffect(() => {
    setOpen(false);
    setWaDesktopOpen(false);
    setWaMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1180px)");
    const fn = (e: MediaQueryListEvent) => {
      if (e.matches) {
        setOpen(false);
        setWaMobileOpen(false);
      }
    };
    mq.addEventListener("change", fn);
    return () => mq.removeEventListener("change", fn);
  }, []);

  /* بيانات منظمة للـ SEO */
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "RealEstateAgent",
        "@id": `${SITE_URL}/#organization`,
        name: SITE_NAME,
        alternateName: SITE_NAME_EN,
        url: SITE_URL,
        email: CONTACT_EMAIL,
        logo: `${SITE_URL}/logo.jpeg`,
        image: `${SITE_URL}/logo.jpeg`,
        sameAs: SOCIALS.filter((s) => s.external).map((s) => s.href),
      },
      ...NAV.map((n) => ({
        "@type": "SiteNavigationElement",
        name: n.label,
        url: `${SITE_URL}${n.href === "/" ? "" : n.href}`,
      })),
    ],
  };

  const fonts = `${reem.variable} ${tajawal.variable}`;

  return (
    <>
      <header
        dir="rtl"
        className={`wj-hd ${fonts}`}
        data-scrolled={scrolled}
        itemScope
        itemType="https://schema.org/WPHeader"
      >
        <style>{css}</style>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
        />

        <div className="wj-hd-in">
          {/* اللوجو */}
          <Link
            href="/"
            className="wj-logo"
            aria-label={`${SITE_NAME} - الصفحة الرئيسية`}
            title={`${SITE_NAME} - الصفحة الرئيسية`}
            onPointerMove={(e) => tiltMove(e, 14)}
            onPointerLeave={tiltReset}
          >
            <Image
              src="/logo.jpeg"
              alt={LOGO_ALT}
              title={LOGO_ALT}
              width={240}
              height={100}
              priority
              style={{ width: "auto", height: "100%" }}
            />
          </Link>

          {/* القائمة (ديسكتوب) */}
          <nav
            className="wj-nav"
            aria-label="القائمة الرئيسية"
            itemScope
            itemType="https://schema.org/SiteNavigationElement"
          >
            <ul>
              {NAV.map((n) => (
                <li key={n.href}>
                  <Link
                    href={n.href}
                    title={n.title}
                    aria-label={n.title}
                    aria-current={isActive(n.href) ? "page" : undefined}
                    itemProp="url"
                  >
                    <span itemProp="name">{n.label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* السوشيال + قائمة الواتساب (ديسكتوب) */}
          <div className="wj-socials" aria-label="حساباتنا وقنوات التواصل">
            {SOCIALS.map((s) => (
              <Social key={s.key} s={s} />
            ))}
            <WhatsAppMenu
              open={waDesktopOpen}
              onToggle={() => setWaDesktopOpen((v) => !v)}
              onSelect={() => setWaDesktopOpen(false)}
              placement="down"
              containerRef={waDesktopRef}
            />
          </div>

          {/* زر القائمة (موبايل) */}
          <button
            ref={burgerRef}
            type="button"
            className="wj-3d wj-burger"
            style={vars({ "--s": "46px", "--brand": "#d4a63c" })}
            aria-label={open ? "إغلاق القائمة" : "فتح القائمة"}
            title={open ? "إغلاق القائمة" : "فتح القائمة"}
            aria-expanded={open}
            aria-controls="wj-drawer"
            onClick={() => (open ? close() : setOpen(true))}
          >
            <span className="wj-bars" aria-hidden="true">
              <i />
              <i />
              <i />
            </span>
          </button>
        </div>
      </header>

      {/* القائمة الجانبية للموبايل */}
      <div className="wj-backdrop" data-open={open} onClick={close} aria-hidden="true" />
      <aside
        id="wj-drawer"
        dir="rtl"
        className={`wj-drawer ${fonts}`}
        data-open={open}
        role="dialog"
        aria-modal="true"
        aria-label="القائمة"
      >
        <div className="wj-drawer-top">
          <span className="wj-drawer-title">{SITE_NAME}</span>
          <button
            ref={closeRef}
            type="button"
            className="wj-3d wj-burger"
            style={vars({ "--s": "44px", "--brand": "#d4a63c" })}
            aria-label="إغلاق القائمة"
            title="إغلاق القائمة"
            aria-expanded="true"
            onClick={close}
          >
            <span className="wj-bars" aria-hidden="true">
              <i />
              <i />
              <i />
            </span>
          </button>
        </div>

        <nav aria-label="قائمة الموبايل">
          <ul>
            {NAV.map((n, i) => (
              <li key={n.href} style={vars({ "--i": i })}>
                <Link
                  href={n.href}
                  title={n.title}
                  aria-label={n.title}
                  aria-current={isActive(n.href) ? "page" : undefined}
                  onClick={() => setOpen(false)}
                >
                  {n.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="wj-drawer-soc">
          {SOCIALS.map((s) => (
            <Social key={s.key} s={s} />
          ))}
          <WhatsAppMenu
            open={waMobileOpen}
            onToggle={() => setWaMobileOpen((v) => !v)}
            onSelect={() => {
              setWaMobileOpen(false);
              setOpen(false);
            }}
            placement="up"
            containerRef={waMobileRef}
          />
        </div>
      </aside>
    </>
  );
}

/* ------------------------------------------------------------------ */
/* الستايل                                                             */
/* ------------------------------------------------------------------ */
const css = `
.wj-hd,.wj-drawer{--gold:#d4a63c;--gold-light:#f2d48a;--silver:#e8e8ee;--bg:#050506;
  font-family:var(--wj-body),system-ui,sans-serif;color:#fff}
.wj-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}

/* ---------- الشريط ---------- */
.wj-hd{--h:80px;position:sticky;top:0;z-index:50;
  background:linear-gradient(180deg,rgba(28,23,12,.94),rgba(6,6,7,.94));
  -webkit-backdrop-filter:blur(14px) saturate(1.2);backdrop-filter:blur(14px) saturate(1.2);
  border-bottom:1px solid rgba(212,166,60,.35);
  box-shadow:inset 0 1px 0 rgba(255,255,255,.09),0 1px 0 rgba(212,166,60,.25),0 22px 40px -22px rgba(0,0,0,.9);
  transition:box-shadow .3s}
.wj-hd[data-scrolled="true"]{--h:64px;box-shadow:inset 0 1px 0 rgba(255,255,255,.09),0 1px 0 rgba(212,166,60,.35),0 26px 46px -18px rgba(0,0,0,.95)}
.wj-hd::after{content:"";position:absolute;inset:auto 0 -1px 0;height:1px;pointer-events:none;
  background:linear-gradient(90deg,transparent,var(--gold-light),transparent);opacity:.7}
.wj-hd-in{max-width:1400px;margin:0 auto;height:var(--h);padding:0 clamp(16px,3vw,32px);
  display:flex;align-items:center;justify-content:space-between;gap:20px;transition:height .3s}

/* ---------- اللوجو ---------- */
.wj-logo{display:block;flex:none;height:calc(var(--h) - 16px);border-radius:10px;
  transform:perspective(600px) rotateX(var(--rx,0deg)) rotateY(var(--ry,0deg));
  transition:transform .2s ease-out,height .3s}
.wj-logo img{display:block;mix-blend-mode:lighten;filter:drop-shadow(0 4px 12px rgba(212,166,60,.28))}
.wj-logo:focus-visible{outline:2px solid var(--gold-light);outline-offset:4px}

/* ---------- القائمة ---------- */
.wj-nav{display:none}
.wj-nav ul{display:flex;align-items:center;gap:4px;margin:0;padding:0;list-style:none}
.wj-nav a{position:relative;display:block;padding:10px 16px;border-radius:10px;border:1px solid transparent;
  color:var(--silver);font-weight:500;font-size:.98rem;text-decoration:none;white-space:nowrap;
  transition:transform .2s,box-shadow .2s,color .2s,background .2s,border-color .2s}
.wj-nav a:hover{color:var(--gold-light);transform:translateY(-2px);
  background:linear-gradient(180deg,rgba(255,255,255,.07),rgba(255,255,255,.02));
  border-color:rgba(212,166,60,.35);
  box-shadow:inset 0 1px 0 rgba(255,255,255,.12),0 3px 0 rgba(90,67,19,.9),0 10px 14px -6px rgba(0,0,0,.8)}
.wj-nav a:active{transform:translateY(1px);box-shadow:inset 0 2px 5px rgba(0,0,0,.6)}
.wj-nav a[aria-current="page"]{color:#1a1204;font-weight:700;transform:translateY(-1px);
  background:linear-gradient(180deg,#f7dc96,#d4a63c 60%,#b8892a);border-color:#f2d48a;
  box-shadow:inset 0 1px 0 rgba(255,255,255,.55),0 3px 0 #7a5d1b,0 10px 18px -6px rgba(212,166,60,.6)}
.wj-nav a:focus-visible{outline:2px solid var(--gold-light);outline-offset:3px}

/* ---------- أيقونات 3D ---------- */
.wj-socials{display:none;align-items:center;gap:10px;flex:none}
.wj-3d{--s:40px;position:relative;display:grid;place-items:center;width:var(--s);height:var(--s);padding:0;
  border-radius:12px;border:1px solid rgba(212,166,60,.55);color:var(--gold-light);
  font:inherit;font-size:calc(var(--s) * .46);text-decoration:none;cursor:pointer;
  background:
    radial-gradient(circle at var(--gx,30%) var(--gy,18%),rgba(255,255,255,.16),transparent 55%),
    linear-gradient(145deg,#2c2517,#0c0b08);
  transform-style:preserve-3d;
  transform:perspective(500px) translateY(var(--lift,0px)) rotateX(var(--rx,0deg)) rotateY(var(--ry,0deg));
  transition:transform .18s ease-out,box-shadow .25s,color .25s,border-color .25s;
  box-shadow:0 1px 0 #8a6a1f,0 2px 0 #7a5d1b,0 3px 0 #6a5017,0 4px 0 #5a4313,
    0 10px 16px -4px rgba(0,0,0,.75),inset 0 1px 0 rgba(255,255,255,.2),inset 0 -8px 12px rgba(0,0,0,.45)}
.wj-3d svg{transform:translateZ(16px);filter:drop-shadow(0 3px 3px rgba(0,0,0,.7));transition:transform .25s}
.wj-3d:hover,.wj-wa-wrap[data-open="true"] .wj-3d{--lift:-4px;color:#fff;border-color:var(--brand);
  background:
    radial-gradient(circle at var(--gx,30%) var(--gy,18%),rgba(255,255,255,.22),transparent 55%),
    radial-gradient(circle at 50% 130%,color-mix(in srgb,var(--brand) 70%,transparent),transparent 70%),
    linear-gradient(145deg,#2c2517,#0c0b08);
  box-shadow:0 1px 0 #8a6a1f,0 2px 0 #7a5d1b,0 3px 0 #6a5017,0 4px 0 #5a4313,
    0 0 22px -2px var(--brand),0 16px 20px -6px rgba(0,0,0,.85),inset 0 1px 0 rgba(255,255,255,.25),inset 0 -8px 12px rgba(0,0,0,.4)}
.wj-3d:hover svg{transform:translateZ(22px) scale(1.1)}
.wj-3d:active{--lift:0px;
  box-shadow:0 1px 0 #6a5017,0 4px 8px -2px rgba(0,0,0,.7),inset 0 -6px 10px rgba(0,0,0,.5)}
.wj-3d:focus-visible{outline:2px solid var(--gold-light);outline-offset:3px}

/* ---------- قائمة الواتساب المنسدلة ---------- */
.wj-wa-wrap{position:relative;display:inline-flex}
.wj-wa-pop{position:absolute;inset-inline-end:0;z-index:80;width:248px;padding:10px;border-radius:16px;
  border:1px solid rgba(212,166,60,.48);
  background:linear-gradient(160deg,rgba(28,23,13,.98),rgba(8,9,12,.98));
  -webkit-backdrop-filter:blur(16px);backdrop-filter:blur(16px);
  box-shadow:0 18px 40px -10px rgba(0,0,0,.92),0 0 24px -8px rgba(37,211,102,.32),inset 0 1px 0 rgba(255,255,255,.12);
  display:grid;gap:6px;opacity:0;visibility:hidden;pointer-events:none;
  transition:opacity .22s ease,transform .24s cubic-bezier(.22,1,.36,1),visibility .22s}
.wj-wa-wrap[data-place="down"] .wj-wa-pop{top:calc(100% + 12px);transform:translateY(-8px) scale(.97)}
.wj-wa-wrap[data-place="up"] .wj-wa-pop{bottom:calc(100% + 12px);transform:translateY(8px) scale(.97)}
.wj-wa-wrap[data-open="true"] .wj-wa-pop{opacity:1;visibility:visible;pointer-events:auto;transform:translateY(0) scale(1)}

.wj-wa-head{margin:0;padding:4px 8px 8px;border-bottom:1px solid rgba(212,166,60,.22);
  font-size:.78rem;font-weight:700;color:var(--gold-light);text-align:right}
.wj-wa-item{display:flex;align-items:center;gap:10px;padding:10px 11px;border-radius:12px;
  border:1px solid rgba(255,255,255,.07);background:rgba(255,255,255,.03);
  color:#fff;text-decoration:none;transition:background .2s,border-color .2s,transform .18s}
.wj-wa-item:hover{background:rgba(37,211,102,.14);border-color:rgba(37,211,102,.5);transform:translateX(-2px)}
.wj-wa-item:focus-visible{outline:2px solid var(--gold-light);outline-offset:2px}
.wj-wa-ico{flex:none;width:34px;height:34px;border-radius:10px;display:grid;place-items:center;
  font-size:1rem;color:#86efac;background:rgba(37,211,102,.18);border:1px solid rgba(37,211,102,.4)}
.wj-wa-txt{display:flex;flex-direction:column;gap:2px;min-width:0;text-align:right}
.wj-wa-txt strong{font-size:.86rem;font-weight:700;color:#fff;line-height:1.3}
.wj-wa-txt small{font-size:.73rem;color:#b4b4bd}

/* ---------- زر الهامبرجر ---------- */
.wj-bars{position:relative;width:20px;height:14px;transform:translateZ(14px)}
.wj-bars i{position:absolute;inset-inline:0;height:2px;border-radius:2px;background:currentColor;
  transition:transform .3s,opacity .2s,top .3s}
.wj-bars i:nth-child(1){top:0}
.wj-bars i:nth-child(2){top:6px}
.wj-bars i:nth-child(3){top:12px}
[aria-expanded="true"] .wj-bars i:nth-child(1){top:6px;transform:rotate(45deg)}
[aria-expanded="true"] .wj-bars i:nth-child(2){opacity:0}
[aria-expanded="true"] .wj-bars i:nth-child(3){top:6px;transform:rotate(-45deg)}

/* ---------- القائمة الجانبية ---------- */
.wj-backdrop{position:fixed;inset:0;z-index:60;background:rgba(0,0,0,.65);
  -webkit-backdrop-filter:blur(3px);backdrop-filter:blur(3px);
  opacity:0;visibility:hidden;transition:opacity .3s,visibility .3s}
.wj-backdrop[data-open="true"]{opacity:1;visibility:visible}
.wj-drawer{position:fixed;top:0;bottom:0;right:0;z-index:61;width:min(88vw,380px);
  display:flex;flex-direction:column;padding:18px 18px 28px;overflow-y:auto;
  background:radial-gradient(80% 40% at 100% 0%,rgba(212,166,60,.18),transparent 70%),linear-gradient(180deg,#14110a,#050506);
  border-inline-start:1px solid rgba(212,166,60,.4);box-shadow:-30px 0 60px -20px rgba(0,0,0,.9);
  transform:translateX(104%);visibility:hidden;
  transition:transform .4s cubic-bezier(.22,1,.36,1),visibility .4s}
.wj-drawer[data-open="true"]{transform:none;visibility:visible}
.wj-drawer-top{display:flex;align-items:center;justify-content:space-between;margin-bottom:22px}
.wj-drawer-title{font-family:var(--wj-head),var(--wj-body),sans-serif;font-size:1.25rem;font-weight:700;color:var(--gold-light)}
.wj-drawer ul{list-style:none;margin:0;padding:0;display:grid;gap:10px}
.wj-drawer li{opacity:0;transform:translateX(24px);
  transition:opacity .4s,transform .5s cubic-bezier(.22,1,.36,1);transition-delay:0s}
.wj-drawer[data-open="true"] li{opacity:1;transform:none;transition-delay:calc(.07s * var(--i) + .15s)}
.wj-drawer li a{display:flex;align-items:center;justify-content:space-between;min-height:52px;padding:14px 18px;
  border-radius:12px;border:1px solid rgba(212,166,60,.2);color:var(--silver);font-size:1.1rem;font-weight:500;text-decoration:none;
  background:linear-gradient(180deg,rgba(255,255,255,.05),rgba(255,255,255,.01));
  box-shadow:inset 0 1px 0 rgba(255,255,255,.08),0 3px 0 rgba(90,67,19,.7);
  transition:transform .15s,box-shadow .15s}
.wj-drawer li a::after{content:"\\2039";color:var(--gold);font-size:1.5rem;line-height:1}
.wj-drawer li a:active{transform:translateY(2px);box-shadow:inset 0 2px 5px rgba(0,0,0,.6)}
.wj-drawer li a[aria-current="page"]{color:#1a1204;font-weight:700;border-color:#f2d48a;
  background:linear-gradient(180deg,#f7dc96,#d4a63c 60%,#b8892a);
  box-shadow:inset 0 1px 0 rgba(255,255,255,.55),0 3px 0 #7a5d1b}
.wj-drawer li a[aria-current="page"]::after{color:#1a1204}
.wj-drawer li a:focus-visible{outline:2px solid var(--gold-light);outline-offset:3px}
.wj-drawer-soc{margin-top:auto;padding-top:32px;display:flex;flex-wrap:wrap;justify-content:center;gap:14px}
.wj-drawer-soc .wj-3d{--s:52px}
.wj-drawer-soc .wj-wa-pop{inset-inline-end:auto;left:50%;transform:translate(-50%,8px) scale(.97)}
.wj-drawer-soc .wj-wa-wrap[data-open="true"] .wj-wa-pop{transform:translate(-50%,0) scale(1)}

/* ---------- ديسكتوب ---------- */
@media (min-width:1180px){
  .wj-nav{display:block}
  .wj-socials{display:flex}
  .wj-hd .wj-burger{display:none}
  .wj-backdrop,.wj-drawer{display:none}
}
@media (max-width:420px){
  .wj-hd-in{gap:12px}
}
@media (prefers-reduced-motion:reduce){
  .wj-hd *,.wj-drawer,.wj-drawer *,.wj-backdrop,.wj-wa-pop{transition:none!important}
}
`;