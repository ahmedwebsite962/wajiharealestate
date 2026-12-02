export const apiVersion = "2026-01-01";

export const dataset = (
  process.env.NEXT_PUBLIC_SANITY_DATASET || "production"
).trim();

export const projectId = (
  process.env.NEXT_PUBLIC_SANITY_PROJECT_ID || ""
).trim();

if (!projectId) {
  throw new Error(
    "NEXT_PUBLIC_SANITY_PROJECT_ID غير موجود — تأكد من إضافته في .env.local بجذر المشروع ثم أعد تشغيل npm run dev."
  );
}