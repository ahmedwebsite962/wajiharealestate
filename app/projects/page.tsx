import type { Metadata } from "next";
import Link from "next/link";
import { FaFire, FaTimes } from "react-icons/fa";
import AreaProjectsGrid, { type AreaProjectCard } from "@/components/AreaProjectsGrid";
import { sanityClient } from "@/sanity/lib/client";
import { urlFor } from "@/sanity/lib/image";
import { ALL_AREAS_QUERY, ALL_PROJECTS_QUERY } from "@/sanity/lib/queries";
import { SITE_URL } from "@/lib/site";

const SITE_NAME = "واجهة للتسويق العقاري";

const CATEGORIES: Record<string, { label: string; title: string }> = {
  residential: { label: "سكني", title: "كمبوندات ومشاريع سكنية (شقق وفيلات)" },
  administrative: { label: "إداري", title: "مكاتب إدارية للبيع بالتقسيط" },
  medical: { label: "طبي", title: "عيادات ومراكز طبية للبيع" },
  commercial: { label: "تجاري", title: "مولات ومحلات تجارية للاستثمار" },
  coastal: { label: "ساحلي", title: "قرى وشاليهات ساحلية" },
};

const BUDGETS: Record<string, { label: string; min: number; max: number }> = {
  "0-3": { label: "حتى 3 مليون", min: 0, max: 3_000_000 },
  "3-6": { label: "من 3 إلى 6 مليون", min: 3_000_000, max: 6_000_000 },
  "6-10": { label: "من 6 إلى 10 مليون", min: 6_000_000, max: 10_000_000 },
  "10+": { label: "أكثر من 10 مليون", min: 10_000_000, max: Infinity },
};

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

type ProjectRow = {
  _id: string;
  title: string;
  titleEn?: string;
  slug: string;
  unitCategories?: string[];
  mainImage?: { asset?: unknown; alt?: string };
  pricing?: AreaProjectCard["pricing"] & { cashDiscount?: string };
  hot?: boolean;
  area?: { name: string; slug: string } | null;
  developer?: { name: string; slug: string } | null;
};

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) || "";

function readFilters(sp: Record<string, string | string[] | undefined>) {
  const category = one(sp.category);
  const budget = one(sp.budget);
  return {
    category: CATEGORIES[category] ? category : "",
    area: one(sp.area),
    budget: BUDGETS[budget] ? budget : "",
    offers: one(sp.offers) === "1",
  };
}

export async function generateMetadata({ searchParams }: { searchParams: SearchParams }): Promise<Metadata> {
  const f = readFilters(await searchParams);
  const cat = f.category ? CATEGORIES[f.category] : null;
  const title = f.offers
    ? `عروض وخصومات المشاريع العقارية | ${SITE_NAME}`
    : cat
      ? `${cat.title} | ${SITE_NAME}`
      : `كل المشاريع العقارية في المدن الجديدة | ${SITE_NAME}`;
  const description = cat
    ? `تصفح ${cat.title} في العاصمة الإدارية والقاهرة الجديدة والشيخ زايد والعلمين الجديدة بأسعار المطور الرسمية وأنظمة سداد مرنة.`
    : "تصفح كل المشاريع السكنية والتجارية والإدارية والطبية والساحلية في المدن الجديدة بمصر بأسعار المطور الرسمية وأنظمة سداد مرنة.";
  /* الفلاتر التانية (منطقة/ميزانية) بتشاور على الصفحة الأساسية عشان ما يبقاش فيه محتوى مكرر */
  const canonical = cat && !f.offers ? `/projects?category=${f.category}` : "/projects";

  return {
    title,
    description,
    alternates: { canonical },
    robots: { index: !(f.area || f.budget), follow: true },
    openGraph: {
      title,
      description,
      url: `${SITE_URL}${canonical}`,
      siteName: SITE_NAME,
      locale: "ar_EG",
      type: "website",
    },
  };
}

async function getData() {
  try {
    const [projects, areas] = await Promise.all([
      sanityClient.fetch<ProjectRow[]>(ALL_PROJECTS_QUERY, {}, { next: { revalidate: 60 } }),
      sanityClient.fetch<{ name: string; slug: string; projectsCount: number }[]>(
        ALL_AREAS_QUERY,
        {},
        { next: { revalidate: 60 } }
      ),
    ]);
    return { projects: projects || [], areas: areas || [] };
  } catch (err) {
    console.error("[projects] failed to load", err);
    return { projects: [] as ProjectRow[], areas: [] as { name: string; slug: string; projectsCount: number }[] };
  }
}

function href(f: ReturnType<typeof readFilters>, patch: Partial<ReturnType<typeof readFilters>>) {
  const n = { ...f, ...patch };
  const p = new URLSearchParams();
  if (n.category) p.set("category", n.category);
  if (n.area) p.set("area", n.area);
  if (n.budget) p.set("budget", n.budget);
  if (n.offers) p.set("offers", "1");
  const q = p.toString();
  return q ? `/projects?${q}` : "/projects";
}

export default async function ProjectsPage({ searchParams }: { searchParams: SearchParams }) {
  const f = readFilters(await searchParams);
  const { projects, areas } = await getData();
  const areaObj = areas.find((a) => a.slug === f.area);

  const rows = projects.filter((p) => {
    if (f.area && p.area?.slug !== f.area) return false;
    if (f.offers && !(p.hot || p.pricing?.cashDiscount)) return false;
    if (f.budget) {
      const b = BUDGETS[f.budget];
      const price = p.pricing?.startingPrice;
      if (typeof price !== "number" || price < b.min || price >= b.max) return false;
    }
    return true;
  });

  const cards: AreaProjectCard[] = rows.map((p) => ({
    _id: p._id,
    title: p.title,
    titleEn: p.titleEn,
    slug: p.slug,
    unitCategories: p.unitCategories,
    imageUrl: p.mainImage?.asset
      ? urlFor(p.mainImage).width(800).height(520).fit("crop").auto("format").quality(75).url()
      : null,
    imageAlt: p.mainImage?.alt || `صورة ${p.title}${p.area ? ` في ${p.area.name}` : ""}`,
    pricing: p.pricing,
    developer: p.developer,
    area: p.area,
  }));

  const cat = f.category ? CATEGORIES[f.category] : null;
  const heading = f.offers ? "عروض وخصومات المشاريع" : cat ? cat.title : "كل المشاريع العقارية";
  const active = [
    areaObj && { label: areaObj.name, clear: href(f, { area: "" }) },
    f.budget && { label: BUDGETS[f.budget].label, clear: href(f, { budget: "" }) },
    f.offers && { label: "عليها عروض", clear: href(f, { offers: false }) },
  ].filter(Boolean) as { label: string; clear: string }[];

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: heading,
    itemListElement: rows.slice(0, 30).map((p, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: p.title,
      url: `${SITE_URL}/projects/${p.slug}`,
    })),
  };

  return (
    <main className="wj-pj" dir="rtl">
      <style>{css}</style>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />

      <section className="wj-pj-hero" aria-labelledby="wj-pj-h1">
        <div className="wj-pj-in">
          <nav className="wj-pj-bread" aria-label="مسار التنقل">
            <Link href="/" title="الصفحة الرئيسية - واجهة للتسويق العقاري">
              الرئيسية
            </Link>
            <span aria-hidden="true">/</span>
            {cat || f.offers ? (
              <>
                <Link href="/projects" title="كل المشاريع العقارية">
                  المشاريع
                </Link>
                <span aria-hidden="true">/</span>
                <span aria-current="page">{f.offers ? "العروض" : cat?.label}</span>
              </>
            ) : (
              <span aria-current="page">المشاريع</span>
            )}
          </nav>
          <p className="wj-pj-eyebrow">{f.offers ? "HOT OFFERS" : "ALL PROJECTS"}</p>
          <h1 id="wj-pj-h1" className="wj-pj-h1">
            {f.offers && <FaFire aria-hidden="true" focusable="false" className="wj-pj-fire" />}
            <span className="wj-pj-gold">{heading}</span>
          </h1>
          <p className="wj-pj-lead">
            مشروعات المدن الجديدة بأسعار المطور الرسمية — اختار المدينة ونوع الوحدة والميزانية المناسبة ليك.
          </p>

          {areas.length > 0 && (
            <ul className="wj-pj-chips" aria-label="فلترة حسب المدينة">
              <li>
                <Link href={href(f, { area: "" })} aria-current={!f.area || undefined} title="كل المدن">
                  كل المدن
                </Link>
              </li>
              {areas
                .filter((a) => a.projectsCount > 0)
                .map((a) => (
                  <li key={a.slug}>
                    <Link
                      href={href(f, { area: a.slug })}
                      aria-current={f.area === a.slug || undefined}
                      title={`مشاريع ${a.name}`}
                      rel="nofollow"
                    >
                      {a.name} <small>{a.projectsCount}</small>
                    </Link>
                  </li>
                ))}
            </ul>
          )}

          {active.length > 0 && (
            <ul className="wj-pj-active" aria-label="الفلاتر المختارة">
              {active.map((a) => (
                <li key={a.label}>
                  <Link href={a.clear} title={`إلغاء فلتر ${a.label}`} rel="nofollow">
                    {a.label}
                    <FaTimes aria-hidden="true" focusable="false" />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      <section className="wj-pj-sec" aria-label="نتائج المشاريع">
        <div className="wj-pj-in">
          <AreaProjectsGrid
            key={f.category || "all"}
            areaName={areaObj?.name || "المدن الجديدة"}
            projects={cards}
            initialCategory={f.category || "all"}
            emptyText="مفيش مشاريع مطابقة للفلاتر دي حالياً — جرّب تغيّر المدينة أو الميزانية، أو كلّم مستشارنا يرشّح لك المناسب."
          />
          <p className="wj-pj-help">
            مش لاقي اللي بتدور عليه؟{" "}
            <Link href="/contact" title="تواصل مع مستشار عقاري">
              كلّم مستشار عقاري
            </Link>{" "}
            وهيرشّح لك مشاريع مناسبة لميزانيتك.
          </p>
        </div>
      </section>
    </main>
  );
}

const css = `
.wj-pj{--gold:#d4a63c;--gold-light:#f2d48a;--muted:#b4b4bd;background:#0b0d10;color:#fff;min-height:100vh;
  font-family:var(--font-cairo),system-ui,sans-serif}
.wj-pj-in{width:100%;max-width:1360px;margin:0 auto;padding:0 clamp(16px,3vw,32px)}
.wj-pj-hero{padding:150px 0 34px;margin-top:-80px;border-bottom:1px solid rgba(212,166,60,.2);
  background:radial-gradient(60% 80% at 80% 0%,rgba(212,166,60,.16),transparent 70%),linear-gradient(180deg,#050506,#0b0d10)}
.wj-pj-bread{display:flex;gap:8px;align-items:center;flex-wrap:wrap;font-size:.88rem;color:var(--muted);margin-bottom:18px}
.wj-pj-bread a{color:var(--gold-light);text-decoration:none}
.wj-pj-bread a:hover{text-decoration:underline}
.wj-pj-eyebrow{margin:0 0 8px;color:var(--gold-light);font-size:.8rem;font-weight:700;letter-spacing:.3em}
.wj-pj-h1{display:flex;align-items:center;gap:12px;margin:0 0 12px;font-size:clamp(1.9rem,4vw,3.1rem);font-weight:800;line-height:1.3}
.wj-pj-fire{color:#f97316;flex:none}
.wj-pj-gold{background:linear-gradient(100deg,#b8892a 0%,#f2d48a 45%,#d4a63c 70%,#f7e3a8 100%);
  -webkit-background-clip:text;background-clip:text;color:transparent}
.wj-pj-lead{margin:0 0 22px;max-width:62ch;color:var(--muted);font-size:1.02rem;line-height:1.9}
.wj-pj-chips,.wj-pj-active{list-style:none;margin:0;padding:0;display:flex;flex-wrap:wrap;gap:8px}
.wj-pj-chips a{display:inline-flex;align-items:center;gap:8px;padding:8px 16px;border-radius:999px;text-decoration:none;
  color:#e8e8ee;font-size:.9rem;font-weight:700;border:1px solid rgba(212,166,60,.32);background:rgba(255,255,255,.04);
  transition:border-color .2s,color .2s}
.wj-pj-chips a:hover{border-color:var(--gold-light);color:var(--gold-light)}
.wj-pj-chips a[aria-current]{color:#1a1204;border-color:#f2d48a;background:linear-gradient(180deg,#f7dc96,#d4a63c 60%,#b8892a)}
.wj-pj-chips small{display:inline-grid;place-items:center;min-width:22px;height:22px;padding:0 6px;border-radius:999px;
  background:rgba(0,0,0,.35);font-size:.74rem}
.wj-pj-active{margin-top:12px}
.wj-pj-active a{display:inline-flex;align-items:center;gap:8px;padding:6px 12px;border-radius:10px;text-decoration:none;
  color:var(--gold-light);font-size:.85rem;border:1px dashed rgba(212,166,60,.5)}
.wj-pj-active a:hover{background:rgba(212,166,60,.1)}
.wj-pj-chips a:focus-visible,.wj-pj-active a:focus-visible{outline:2px solid var(--gold-light);outline-offset:3px}
.wj-pj-sec{padding:clamp(32px,5vw,60px) 0 80px}
.wj-pj-help{margin:32px 0 0;text-align:center;color:var(--muted)}
.wj-pj-help a{color:var(--gold-light);font-weight:700}
`;
