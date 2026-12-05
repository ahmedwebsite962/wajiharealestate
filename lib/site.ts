/* ------------------------------------------------------------------ */
/* رابط الموقع — مصدر واحد لكل الـ canonical والـ sitemap والـ JSON-LD  */
/* ------------------------------------------------------------------ */
/* الترتيب:
   1) الدومين الأساسي اللي Vercel شغّال عليه فعلاً (Vercel بيحطه تلقائياً،
      ولو ربطت wajiharealestate.com بالمشروع في Vercel هيتغير لوحده)
   2) NEXT_PUBLIC_SITE_URL — للتشغيل خارج Vercel بس
   3) رابط vercel.app الحالي
   ⚠️ NEXT_PUBLIC_SITE_URL في Vercel متظبط على wajiharealestate.com، والدومين ده
   حالياً صفحة Parking من Namecheap ومش موصّل بالموقع — عشان كده مبقاش ليه الأولوية. */
const raw =
  process.env.NEXT_PUBLIC_VERCEL_PROJECT_PRODUCTION_URL ||
  process.env.VERCEL_PROJECT_PRODUCTION_URL ||
  process.env.NEXT_PUBLIC_SITE_URL ||
  "wajiharealestate.vercel.app";

export const SITE_URL = (/^https?:\/\//.test(raw) ? raw : `https://${raw}`).replace(/\/+$/, "");
export const SITE_DOMAIN = new URL(SITE_URL).host;
