import { defineField, defineType } from "sanity";
import { buildHtmlArticleFields } from "./mediaFields";

export const areaType = defineType({
  name: "area",
  title: "المناطق والمدن الجديدة",
  type: "document",
  fields: [
    defineField({
      name: "name",
      title: "اسم المنطقة (بالعربي)",
      type: "string",
      description: "مثال: العاصمة الإدارية الجديدة، الشيخ زايد، القاهرة الجديدة",
      validation: (Rule) => Rule.required().error("اسم المنطقة مطلوب"),
    }),
    defineField({
      name: "nameEn",
      title: "اسم المنطقة (بالإنجليزي للسيو)",
      type: "string",
      description: "مثال: Sheikh Zayed",
    }),
    defineField({
      name: "slug",
      title: "الرابط (Slug)",
      type: "slug",
      options: {
        source: "nameEn",
        maxLength: 96,
      },
      description: "الرابط الذي ستفتح به الصفحة مثل: /areas/sheikh-zayed",
      validation: (Rule) => Rule.required().error("الرابط مطلوب"),
    }),
    defineField({
      name: "tagline",
      title: "جملة تعريفية مختصرة",
      type: "string",
      description: "مثال: قلب مصر الإداري والاستثماري",
    }),
    defineField({
      name: "coverImage",
      title: "صورة المنطقة",
      type: "image",
      options: { hotspot: true },
      fields: [
        defineField({
          name: "alt",
          title: "وصف الصورة (Alt للسيو)",
          type: "string",
        }),
      ],
    }),

    /* اختيار طريقة الكتابة + رفع صور وفيديوهات + كود HTML */
    ...buildHtmlArticleFields(),

    defineField({
      name: "description",
      title: "نبذة / مقال تعريفي عن المنطقة (المحرر العادي)",
      type: "array",
      of: [{ type: "block" }],
      hidden: ({ document }) => document?.contentMode === "html",
    }),
    defineField({
      name: "seoTitle",
      title: "عنوان السيو (Meta Title)",
      type: "string",
      description: "يُفضّل ما يزيدش عن 60 حرف عشان يظهر كامل في جوجل",
      validation: (Rule) => Rule.max(60).warning("العنوان أطول من 60 حرف — جوجل هيقصّه في نتائج البحث"),
    }),
    defineField({
      name: "seoDescription",
      title: "وصف السيو (Meta Description)",
      type: "text",
      rows: 3,
    }),
  ],
  preview: {
    select: {
      title: "name",
      subtitle: "tagline",
      media: "coverImage",
    },
  },
});