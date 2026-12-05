import { defineField, defineType } from "sanity";
import { buildHtmlArticleFields } from "./mediaFields";

export const developerType = defineType({
  name: "developer",
  title: "المطورون العقاريون (مقالات المطورين)",
  type: "document",
  groups: [
    { name: "info", title: "بيانات المطور", default: true },
    { name: "article", title: "مقال المطور" },
    { name: "seo", title: "السيو (SEO)" },
  ],
  fields: [
    defineField({
      name: "name",
      title: "اسم المطور العقاري (بالعربي)",
      type: "string",
      group: "info",
      description: "مثال: إعمار مصر، طلعت مصطفى، بالم هيلز",
      validation: (Rule) => Rule.required().error("اسم المطور مطلوب"),
    }),
    defineField({
      name: "nameEn",
      title: "اسم المطور (بالإنجليزي)",
      type: "string",
      group: "info",
      description: "مثال: Emaar Misr",
    }),
    defineField({
      name: "slug",
      title: "رابط صفحة المطور (Slug)",
      type: "slug",
      group: "info",
      options: {
        source: "nameEn",
        maxLength: 96,
      },
      description: "مثال: emaar-misr ليصبح الرابط /developers/emaar-misr",
      validation: (Rule) => Rule.required().error("الرابط مطلوب"),
    }),
    defineField({
      name: "logo",
      title: "لوجو / الصورة البارزة للمطور",
      type: "image",
      group: "info",
      options: { hotspot: true },
      fields: [
        defineField({
          name: "alt",
          title: "وصف اللوجو (Alt)",
          type: "string",
        }),
      ],
    }),
    defineField({
      name: "foundedYear",
      title: "سنة التأسيس (اختياري)",
      type: "string",
      group: "info",
      description: "مثال: 1997",
    }),
    defineField({
      name: "summary",
      title: "نبذة مختصرة تظهر في الكارت",
      type: "text",
      rows: 3,
      group: "info",
    }),

    /* اختيار طريقة الكتابة + رفع صور وفيديوهات + كود HTML */
    ...buildHtmlArticleFields("article"),

    defineField({
      name: "article",
      title: "مقال شامل عن المطور وسابقة أعماله (المحرر العادي)",
      description:
        "اكتب هنا المقال الكامل عن الشركة. كل المشاريع التي تختار فيها هذا المطور ستُضاف أسفل المقال تلقائياً.",
      type: "array",
      group: "article",
      hidden: ({ document }) => document?.contentMode === "html",
      of: [
        { type: "block" },
        {
          type: "image",
          options: { hotspot: true },
          fields: [
            defineField({
              name: "alt",
              title: "وصف الصورة (Alt)",
              type: "string",
            }),
          ],
        },
      ],
    }),
    defineField({
      name: "seoTitle",
      title: "عنوان السيو (Meta Title)",
      type: "string",
      group: "seo",
      description: "يُفضّل ما يزيدش عن 60 حرف عشان يظهر كامل في جوجل",
      validation: (Rule) => Rule.max(60).warning("العنوان أطول من 60 حرف — جوجل هيقصّه في نتائج البحث"),
    }),
    defineField({
      name: "seoDescription",
      title: "وصف السيو (Meta Description)",
      type: "text",
      rows: 3,
      group: "seo",
    }),
  ],
  preview: {
    select: {
      title: "name",
      subtitle: "nameEn",
      media: "logo",
    },
  },
});