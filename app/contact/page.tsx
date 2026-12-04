import type { Metadata } from "next";
import Link from "next/link";
import {
  FaArrowLeft,
  FaEnvelope,
  FaFacebookF,
  FaHandshake,
  FaInstagram,
  FaRegClock,
  FaShieldAlt,
  FaTiktok,
  FaWhatsapp,
} from "react-icons/fa";
import ContactForm, { type ContactLine } from "@/components/contact-form";
import { sanityClient } from "@/sanity/lib/client";
import { ALL_AREAS_QUERY } from "@/sanity/lib/queries";

export const revalidate = 300;

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://wajiharealestate.com";
const SITE_NAME = "واجهة للتسويق العقاري";
const CONTACT_EMAIL = "ahmedwebsite962@gmail.com";

/* نفس رقم الهيدر والفوتر (صيغة دولية بدون + أو مسافات) */
const LINES: (ContactLine & { sub: string })[] = [
  { id: "sales-1", label: "مستشار المبيعات", sub: "رد فوري وشيت أسعار 2026", number: "201063077976" },
];

const SOCIALS = [
  { key: "facebook", Icon: FaFacebookF, label: "فيسبوك", href: "https://www.facebook.com/profile.php?id=61591062786205" },
  { key: "instagram", Icon: FaInstagram, label: "إنستجرام", href: "https://www.instagram.com/wajiha.for.real.estate/" },
  { key: "tiktok", Icon: FaTiktok, label: "تيك توك", href: "https://www.tiktok.com/@wajiha.real.estate" },
];

const FALLBACK_CITIES = ["العاصمة الإدارية الجديدة", "القاهرة الجديدة", "العلمين الجديدة"];

const WA_TEXT = encodeURIComponent("مرحباً فريق واجهة للتسويق العقاري، أرغب في الاستفسار عن أحدث المشاريع المتاحة.");

const TITLE = "اتصل بنا | واجهة للتسويق العقاري — استشارة عقارية مجانية";
const DESCRIPTION =
  "تواصل مع مستشاري واجهة للتسويق العقاري عبر واتساب أو البريد الإلكتروني واحصل على استشارة مجانية وشيت أسعار 2026 لمشروعات العاصمة الإدارية والقاهرة الجديدة والعلمين الجديدة.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/contact" },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: `${SITE_URL}/contact`,
    siteName: SITE_NAME,
    locale: "ar_EG",
    type: "website",
    images: [{ url: "/logo.jpeg", alt: `شعار ${SITE_NAME}` }],
  },
};

async function getCities(): Promise<string[]> {
  try {
    const areas = await sanityClient.fetch<{ name: string }[]>(ALL_AREAS_QUERY, {}, { next: { revalidate: 300 } });
    const names = (areas || []).map((a) => a.name).filter(Boolean);
    return names.length ? names : FALLBACK_CITIES;
  } catch {
    return FALLBACK_CITIES;
  }
}

export default async function ContactPage() {
  const cities = await getCities();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ContactPage",
    name: TITLE,
    url: `${SITE_URL}/contact`,
    inLanguage: "ar",
    mainEntity: {
      "@type": "RealEstateAgent",
      name: SITE_NAME,
      alternateName: "WAJIHA Real Estate",
      url: SITE_URL,
      logo: `${SITE_URL}/logo.jpeg`,
      email: CONTACT_EMAIL,
      areaServed: cities.map((c) => ({ "@type": "City", name: c })),
      contactPoint: LINES.map((l) => ({
        "@type": "ContactPoint",
        telephone: `+${l.number}`,
        contactType: "sales",
        availableLanguage: ["Arabic", "English"],
      })),
      sameAs: SOCIALS.map((s) => s.href),
    },
  };

  return (
    <main className="wj-ct" dir="rtl">
      <style>{css}</style>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />

      <section className="wj-ct-hero" aria-labelledby="wj-ct-h1">
        <div className="wj-ct-in">
          <nav className="wj-ct-bread" aria-label="مسار التنقل">
            <Link href="/" title="الصفحة الرئيسية - واجهة للتسويق العقاري">
              الرئيسية
            </Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page">اتصل بنا</span>
          </nav>
          <p className="wj-ct-eyebrow">CONTACT US</p>
          <h1 id="wj-ct-h1" className="wj-ct-h1">
            خلّينا <span className="wj-ct-gold">نساعدك تختار صح</span>
          </h1>
          <p className="wj-ct-lead">
            ابعت لنا طلبك وهيرد عليك مستشار عقاري متخصص في المدينة اللي بتدور فيها — استشارة مجانية ومن غير أي
            التزام.
          </p>
        </div>
      </section>

      <section className="wj-ct-sec" aria-label="طرق التواصل">
        <div className="wj-ct-in wj-ct-layout">
          <div className="wj-ct-card">
            <h2 className="wj-ct-h2">ابعت طلبك</h2>
            <p className="wj-ct-sub">املا البيانات وهنجهّز لك الرسالة جاهزة على واتساب أو الإيميل.</p>
            <ContactForm
              lines={LINES.map(({ id, label, number }) => ({ id, label, number }))}
              cities={cities}
              email={CONTACT_EMAIL}
            />
          </div>

          <aside className="wj-ct-side" aria-label="بيانات التواصل">
            <div className="wj-ct-card">
              <h2 className="wj-ct-h2">تواصل مباشر</h2>
              <ul className="wj-ct-list">
                {LINES.map((l) => (
                  <li key={l.id}>
                    <a
                      href={`https://wa.me/${l.number}?text=${WA_TEXT}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="wj-ct-row"
                      title={`تواصل عبر واتساب - ${l.label}`}
                    >
                      <span className="wj-ct-ico wj-ct-ico-wa">
                        <FaWhatsapp aria-hidden="true" focusable="false" />
                      </span>
                      <span className="wj-ct-row-txt">
                        <strong>{l.label}</strong>
                        <small>{l.sub}</small>
                      </span>
                      <FaArrowLeft className="wj-ct-go" aria-hidden="true" focusable="false" />
                    </a>
                  </li>
                ))}
                <li>
                  <a href={`mailto:${CONTACT_EMAIL}`} className="wj-ct-row" title="راسلنا عبر البريد الإلكتروني">
                    <span className="wj-ct-ico">
                      <FaEnvelope aria-hidden="true" focusable="false" />
                    </span>
                    <span className="wj-ct-row-txt">
                      <strong>البريد الإلكتروني</strong>
                      <small dir="ltr">{CONTACT_EMAIL}</small>
                    </span>
                    <FaArrowLeft className="wj-ct-go" aria-hidden="true" focusable="false" />
                  </a>
                </li>
              </ul>

              <p className="wj-ct-follow">تابعنا</p>
              <ul className="wj-ct-socials">
                {SOCIALS.map((s) => (
                  <li key={s.key}>
                    <a
                      href={s.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      title={`تابع ${SITE_NAME} على ${s.label}`}
                      aria-label={`${s.label} - ${SITE_NAME}`}
                    >
                      <s.Icon aria-hidden="true" focusable="false" />
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <ul className="wj-ct-perks">
              <li>
                <FaHandshake aria-hidden="true" focusable="false" />
                <span>
                  <strong>استشارة مجانية</strong>
                  <small>بأسعار المطور الرسمية ومن غير عمولة على المشتري</small>
                </span>
              </li>
              <li>
                <FaRegClock aria-hidden="true" focusable="false" />
                <span>
                  <strong>رد سريع</strong>
                  <small>بنرد على رسائل واتساب في أسرع وقت</small>
                </span>
              </li>
              <li>
                <FaShieldAlt aria-hidden="true" focusable="false" />
                <span>
                  <strong>خصوصية بياناتك</strong>
                  <small>
                    اطّلع على{" "}
                    <Link href="/privacy-policy" title="سياسة الخصوصية - واجهة للتسويق العقاري">
                      سياسة الخصوصية
                    </Link>
                  </small>
                </span>
              </li>
            </ul>
          </aside>
        </div>
      </section>
    </main>
  );
}

const css = `
.wj-ct{--gold:#d4a63c;--gold-light:#f2d48a;--muted:#b4b4bd;background:#0b0d10;color:#fff;min-height:100vh;
  font-family:var(--font-cairo),system-ui,sans-serif}
.wj-ct-in{width:100%;max-width:1240px;margin:0 auto;padding:0 clamp(16px,3vw,32px)}
.wj-ct-hero{position:relative;padding:150px 0 40px;margin-top:-80px;overflow:hidden;
  background:radial-gradient(60% 80% at 80% 0%,rgba(212,166,60,.16),transparent 70%),linear-gradient(180deg,#050506,#0b0d10)}
.wj-ct-bread{display:flex;gap:8px;align-items:center;font-size:.88rem;color:var(--muted);margin-bottom:18px}
.wj-ct-bread a{color:var(--gold-light);text-decoration:none}
.wj-ct-bread a:hover{text-decoration:underline}
.wj-ct-eyebrow{margin:0 0 8px;color:var(--gold-light);font-size:.8rem;font-weight:700;letter-spacing:.3em}
.wj-ct-h1{margin:0 0 12px;font-size:clamp(2rem,4.4vw,3.4rem);font-weight:800;line-height:1.3}
.wj-ct-gold{background:linear-gradient(100deg,#b8892a 0%,#f2d48a 45%,#d4a63c 70%,#f7e3a8 100%);
  -webkit-background-clip:text;background-clip:text;color:transparent}
.wj-ct-lead{margin:0;max-width:62ch;color:var(--muted);font-size:1.05rem;line-height:1.9}

.wj-ct-sec{padding:20px 0 80px}
.wj-ct-layout{display:grid;grid-template-columns:minmax(0,1.5fr) minmax(0,1fr);gap:24px;align-items:start}
.wj-ct-card{padding:clamp(18px,3vw,28px);border-radius:22px;border:1px solid rgba(212,166,60,.3);
  background:linear-gradient(180deg,rgba(34,28,14,.45),rgba(12,12,14,.8));
  box-shadow:inset 0 1px 0 rgba(255,255,255,.08),0 26px 44px -26px rgba(0,0,0,.9)}
.wj-ct-h2{margin:0 0 6px;font-size:1.3rem;font-weight:800}
.wj-ct-sub{margin:0 0 18px;color:var(--muted);font-size:.95rem}

.wj-ct-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
.wj-ct-wide{grid-column:1/-1}
.wj-ct-fld{display:flex;flex-direction:column;gap:4px;padding:9px 14px;border-radius:14px;
  background:rgba(0,0,0,.38);border:1px solid rgba(255,255,255,.1);transition:border-color .2s,box-shadow .2s}
.wj-ct-fld:focus-within{border-color:var(--gold-light);box-shadow:0 0 0 3px rgba(212,166,60,.16)}
.wj-ct-fld span{font-size:.78rem;color:var(--muted)}
.wj-ct-fld input,.wj-ct-fld select,.wj-ct-fld textarea{width:100%;border:0;outline:0;background:transparent;color:#fff;
  font:inherit;font-size:1rem;font-weight:600;resize:vertical}
.wj-ct-fld input::placeholder,.wj-ct-fld textarea::placeholder{color:rgba(255,255,255,.35);font-weight:400}
.wj-ct-fld select option{color:#111}
.wj-ct-lines{display:flex;flex-wrap:wrap;gap:10px;margin:0;padding:0;border:0}
.wj-ct-lines legend{width:100%;margin-bottom:6px;font-size:.78rem;color:var(--muted)}
.wj-ct-radio{display:inline-flex;align-items:center;gap:8px;padding:8px 14px;border-radius:12px;cursor:pointer;
  border:1px solid rgba(255,255,255,.12);background:rgba(0,0,0,.3);font-size:.9rem}
.wj-ct-radio:has(input:checked){border-color:var(--gold-light);background:rgba(212,166,60,.12)}
.wj-ct-radio input{accent-color:#d4a63c}
.wj-ct-err{margin:12px 0 0;color:#ff8a80;font-weight:700}
.wj-ct-actions{display:flex;flex-wrap:wrap;gap:10px;margin-top:16px}
.wj-ct-btn{display:inline-flex;align-items:center;justify-content:center;gap:10px;min-height:52px;padding:0 24px;border-radius:14px;
  border:1px solid #f2d48a;color:#1a1204;font:inherit;font-weight:800;font-size:1rem;cursor:pointer;
  background:linear-gradient(180deg,#f7dc96,#d4a63c 60%,#b8892a);
  box-shadow:inset 0 1px 0 rgba(255,255,255,.55),0 4px 0 #7a5d1b;transition:transform .2s}
.wj-ct-btn:hover{transform:translateY(-2px)}
.wj-ct-btn-ghost{color:#fff;background:rgba(255,255,255,.05);border-color:rgba(232,232,238,.35);box-shadow:none}
.wj-ct-btn:focus-visible,.wj-ct-row:focus-visible,.wj-ct-socials a:focus-visible{outline:2px solid var(--gold-light);outline-offset:3px}
.wj-ct-note{margin:14px 0 0;color:var(--muted);font-size:.85rem;line-height:1.8}

.wj-ct-side{display:flex;flex-direction:column;gap:16px}
.wj-ct-list{list-style:none;margin:12px 0 0;padding:0;display:flex;flex-direction:column;gap:10px}
.wj-ct-row{display:flex;align-items:center;gap:14px;padding:12px;border-radius:16px;text-decoration:none;color:inherit;
  border:1px solid rgba(255,255,255,.08);background:rgba(0,0,0,.3);transition:border-color .2s,background .2s}
.wj-ct-row:hover{border-color:rgba(212,166,60,.6);background:rgba(212,166,60,.07)}
.wj-ct-ico{flex:none;display:grid;place-items:center;width:46px;height:46px;border-radius:14px;font-size:1.2rem;color:#1a1204;
  background:linear-gradient(145deg,#f7dc96,#d4a63c 60%,#b8892a)}
.wj-ct-ico-wa{background:linear-gradient(145deg,#4ade80,#16a34a);color:#fff}
.wj-ct-row-txt{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}
.wj-ct-row-txt strong{font-size:.95rem}
.wj-ct-row-txt small{color:var(--muted);font-size:.8rem;overflow-wrap:anywhere;text-align:start}
.wj-ct-go{color:var(--gold);flex:none}
.wj-ct-follow{margin:18px 0 8px;color:var(--muted);font-size:.85rem}
.wj-ct-socials{list-style:none;margin:0;padding:0;display:flex;gap:10px}
.wj-ct-socials a{display:grid;place-items:center;width:44px;height:44px;border-radius:12px;color:var(--gold-light);
  border:1px solid rgba(212,166,60,.4);background:rgba(212,166,60,.06);transition:background .2s,color .2s}
.wj-ct-socials a:hover{background:linear-gradient(135deg,#f2d48a,#d4a63c);color:#1a1204}
.wj-ct-perks{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:10px}
.wj-ct-perks li{display:flex;gap:14px;align-items:flex-start;padding:14px 16px;border-radius:16px;
  border:1px solid rgba(212,166,60,.18);background:rgba(255,255,255,.02)}
.wj-ct-perks svg{flex:none;margin-top:4px;color:var(--gold-light);font-size:1.25rem}
.wj-ct-perks span{display:flex;flex-direction:column;gap:2px}
.wj-ct-perks small{color:var(--muted);font-size:.84rem}
.wj-ct-perks a{color:var(--gold-light)}

@media (max-width:900px){.wj-ct-layout{grid-template-columns:1fr}}
@media (max-width:560px){.wj-ct-grid{grid-template-columns:1fr}.wj-ct-btn{flex:1}}
`;
