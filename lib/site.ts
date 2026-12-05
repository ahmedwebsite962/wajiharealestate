/* ------------------------------------------------------------------ */
/* رابط الموقع — مصدر واحد لكل الـ canonical والـ sitemap والـ JSON-LD  */
/* ------------------------------------------------------------------ */
/* الترتيب:
   1) NEXT_PUBLIC_SITE_URL لو اتحط في Vercel (حطه بس لما الدومين يكون شغال فعلاً على الموقع)
   2) الدومين الأساسي اللي Vercel بيديه للمشروع تلقائياً (بيتغير لوحده لو ربطت دومين في Vercel)
   3) رابط vercel.app الحالي
   ⚠️ wajiharealestate.com حالياً صفحة Parking من Namecheap ومش موصّل بالموقع،
   فأي canonical عليه بيقول لجوجل "ما تأرشفش الصفحة دي". */
const raw =
  process.env.NEXT_PUBLIC_SITE_URL ||
  process.env.NEXT_PUBLIC_VERCEL_PROJECT_PRODUCTION_URL ||
  "wajiharealestate.vercel.app";

export const SITE_URL = (/^https?:\/\//.test(raw) ? raw : `https://${raw}`).replace(/\/+$/, "");
export const SITE_DOMAIN = new URL(SITE_URL).host;
