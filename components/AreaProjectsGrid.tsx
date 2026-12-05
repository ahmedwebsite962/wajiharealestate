"use client";

import { useMemo, useState } from "react";
import type { PointerEvent as ReactPointerEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { FaArrowLeft, FaBuilding, FaCalendarAlt, FaLayerGroup, FaMapMarkerAlt, FaTag } from "react-icons/fa";
import "./area-projects-grid.css";

export type AreaProjectCard = {
  _id: string;
  title: string;
  titleEn?: string;
  slug: string;
  unitCategories?: string[];
  imageUrl?: string | null;
  imageAlt?: string;
  pricing?: {
    startingPrice?: number;
    priceDisplay?: string;
    downPayment?: string;
    installmentYears?: number;
    deliveryStatus?: string;
  };
  developer?: {
    name: string;
    slug: string;
  } | null;
  /* بيظهر في صفحة كل المشاريع بس */
  area?: { name: string; slug: string } | null;
};

const CATEGORY_LABELS: Record<string, string> = {
  residential: "سكني",
  administrative: "إداري",
  medical: "طبي",
  commercial: "تجاري",
  coastal: "ساحلي",
};

const FILTER_OPTIONS = [
  { key: "all", label: "كل المشاريع" },
  { key: "residential", label: "سكني" },
  { key: "administrative", label: "إداري" },
  { key: "medical", label: "طبي" },
  { key: "commercial", label: "تجاري" },
  { key: "coastal", label: "ساحلي" },
];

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

function formatPrice(pricing?: AreaProjectCard["pricing"]) {
  if (!pricing) return "تواصل لمعرفة السعر";
  if (pricing.priceDisplay) return pricing.priceDisplay;
  if (typeof pricing.startingPrice === "number") {
    return `تبدأ من ${pricing.startingPrice.toLocaleString("en-US")} ج.م`;
  }
  return "تواصل لمعرفة السعر";
}

export default function AreaProjectsGrid({
  areaName,
  projects,
  initialCategory = "all",
  emptyText,
}: {
  areaName: string;
  projects: AreaProjectCard[];
  initialCategory?: string;
  emptyText?: string;
}) {
  const [activeCat, setActiveCat] = useState(() =>
    FILTER_OPTIONS.some((f) => f.key === initialCategory) ? initialCategory : "all"
  );

  const filtered = useMemo(() => {
    if (activeCat === "all") return projects;
    return projects.filter((p) => p.unitCategories?.includes(activeCat));
  }, [projects, activeCat]);

  return (
    <div className="wj-apg wj-apg-root">
      {/* شريط الفلاتر حسب نوع الوحدات */}
      <div className="wj-apg-bar">
        <div className="wj-apg-tabs" role="radiogroup" aria-label="تصنيف المشاريع حسب نوع الوحدات">
          {FILTER_OPTIONS.map((f) => (
            <button
              key={f.key}
              type="button"
              role="radio"
              aria-checked={activeCat === f.key}
              className="wj-apg-tab"
              onClick={() => setActiveCat(f.key)}
            >
              {f.label}
            </button>
          ))}
        </div>
        <p className="wj-apg-count">
          عدد النتائج: <strong>{filtered.length}</strong> مشروع
        </p>
      </div>

      {/* شبكة كروت المشاريع */}
      {filtered.length > 0 ? (
        <ul className="wj-apg-grid">
          {filtered.map((p) => {
            const projectHref = `/projects/${p.slug}`;
            return (
              <li key={p._id} className="wj-apg-li">
                <article
                  className="wj-apg-card"
                  onPointerMove={tiltMove}
                  onPointerLeave={tiltReset}
                >
                  <Link
                    href={projectHref}
                    className="wj-apg-media"
                    title={`تفاصيل وأسعار ${p.title}`}
                    aria-label={`تفاصيل وأسعار ${p.title}`}
                  >
                    {p.imageUrl ? (
                      <Image
                        src={p.imageUrl}
                        alt={p.imageAlt || `صورة ${p.title} في ${areaName}`}
                        title={`${p.title} - ${areaName}`}
                        fill
                        sizes="(max-width:640px) 94vw, (max-width:1024px) 48vw, 32vw"
                        className="wj-apg-img"
                      />
                    ) : (
                      <span className="wj-apg-fallback" aria-hidden="true">
                        <FaBuilding />
                      </span>
                    )}
                    <span className="wj-apg-shade" aria-hidden="true" />

                    {/* شارات نوع الوحدات */}
                    {p.unitCategories && p.unitCategories.length > 0 && (
                      <div className="wj-apg-cats">
                        {p.unitCategories.slice(0, 3).map((cat) => (
                          <span key={cat} className="wj-apg-cat">
                            {CATEGORY_LABELS[cat] || cat}
                          </span>
                        ))}
                      </div>
                    )}
                  </Link>

                  <div className="wj-apg-body">
                    {p.developer?.slug && (
                      <Link
                        href={`/developers/${p.developer.slug}`}
                        className="wj-apg-dev"
                        title={`مشاريع ومقال المطور ${p.developer.name}`}
                        aria-label={`مشاريع ومقال المطور ${p.developer.name}`}
                      >
                        <FaLayerGroup aria-hidden="true" />
                        <span>{p.developer.name}</span>
                      </Link>
                    )}

                    {p.area?.slug && (
                      <Link
                        href={`/areas/${p.area.slug}`}
                        className="wj-apg-dev"
                        title={`مشاريع وكمبوندات ${p.area.name}`}
                      >
                        <FaMapMarkerAlt aria-hidden="true" />
                        <span>{p.area.name}</span>
                      </Link>
                    )}

                    <h3 className="wj-apg-title">
                      <Link
                        href={projectHref}
                        title={`استعراض مشروع ${p.title}`}
                        aria-label={`استعراض مشروع ${p.title}`}
                      >
                        {p.title}
                      </Link>
                    </h3>
                    {p.titleEn && <small className="wj-apg-en">{p.titleEn}</small>}

                    {/* معلومات السعر والتقسيط */}
                    <div className="wj-apg-price-box">
                      <span className="wj-apg-price">
                        <FaTag aria-hidden="true" />
                        {formatPrice(p.pricing)}
                      </span>
                      {(p.pricing?.downPayment || p.pricing?.installmentYears) && (
                        <small className="wj-apg-plan">
                          <FaCalendarAlt aria-hidden="true" />
                          {p.pricing?.downPayment ? `مقدم ${p.pricing.downPayment}` : ""}
                          {p.pricing?.downPayment && p.pricing?.installmentYears ? " • " : ""}
                          {p.pricing?.installmentYears ? `تقسيط حتى ${p.pricing.installmentYears} سنوات` : ""}
                        </small>
                      )}
                    </div>

                    <Link
                      href={projectHref}
                      className="wj-apg-cta"
                      title={`عرض أسعار وتفاصيل ${p.title}`}
                      aria-label={`عرض أسعار وتفاصيل ${p.title}`}
                    >
                      <span>تفاصيل المشروع والأسعار</span>
                      <FaArrowLeft aria-hidden="true" />
                    </Link>
                  </div>
                </article>
              </li>
            );
          })}
        </ul>
      ) : (
        <div className="wj-apg-empty">
          <FaBuilding aria-hidden="true" />
          <h3>لا توجد مشاريع منشورة في هذا التصنيف حالياً</h3>
          <p>
            {emptyText ?? (
              <>
                أضف مشروعاً جديداً من لوحة التحكم واختر منطقة <strong>{areaName}</strong> وسيظهر هنا تلقائياً فور النشر.
              </>
            )}
          </p>
        </div>
      )}
    </div>
  );
}