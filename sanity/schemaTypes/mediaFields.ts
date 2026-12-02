import { defineArrayMember, defineField, defineType } from "sanity";
import { MediaItemInput } from "@/sanity/components/MediaItemInput";

/* عنصر صورة أو فيديو واحد مع استخراج الرابط تلقائياً */
export const mediaAssetItem = defineArrayMember({
  type: "object",
  name: "mediaAssetItem",
  title: "صورة أو فيديو",
  components: {
    input: MediaItemInput,
  },
  fields: [
    defineField({
      name: "mediaType",
      title: "نوع الملف",
      type: "string",
      initialValue: "image",
      options: {
        list: [
          { title: "صورة (Image)", value: "image" },
          { title: "فيديو (Video)", value: "video" },
        ],
        layout: "radio",
        direction: "horizontal",
      },
    }),
    defineField({
      name: "alt",
      title: "وصف الصورة أو عنوان الفيديو (Alt للسيو)",
      type: "string",
      description: "يُضاف تلقائياً داخل كود <img> الجاهز للنسخ",
    }),
    defineField({
      name: "image",
      title: "ارفع الصورة",
      type: "image",
      options: { hotspot: true },
      hidden: ({ parent }) => parent?.mediaType === "video",
    }),
    defineField({
      name: "video",
      title: "ارفع الفيديو (MP4 / WebM)",
      type: "file",
      options: { accept: "video/*" },
      hidden: ({ parent }) => parent?.mediaType !== "video",
    }),
  ],
  preview: {
    select: {
      alt: "alt",
      mediaType: "mediaType",
      media: "image",
    },
    prepare({ alt, mediaType, media }) {
      const label = mediaType === "video" ? "فيديو (Video)" : "صورة (Image)";
      return {
        title: alt || label,
        subtitle: `${label} — اضغط لفتح ونسخ الرابط`,
        media,
      };
    },
  },
});

/* حقول اختيار نوع المحرر + الـ HTML + رفع الوسائط داخل أي مقال */
export function buildHtmlArticleFields(group?: string) {
  return [
    defineField({
      name: "contentMode",
      title: "طريقة كتابة المقال",
      type: "string",
      initialValue: "richText",
      group,
      options: {
        list: [
          { title: "المحرر العادي", value: "richText" },
          { title: "كود HTML مخصص", value: "html" },
          { title: "المحرر العادي + كود HTML إضافي", value: "both" },
        ],
        layout: "radio",
        direction: "horizontal",
      },
    }),
    defineField({
      name: "articleMedia",
      title: "رفع صور وفيديوهات للمقال (مع استخراج الروابط تلقائياً)",
      description:
        "ارفع أي عدد من الصور أو الفيديوهات هنا، وسيظهر لك الرابط المباشر وكود HTML جاهز للنسخ فوراً.",
      type: "array",
      of: [mediaAssetItem],
      group,
    }),
    defineField({
      name: "htmlContent",
      title: "كود المقال بصيغة HTML",
      description:
        "اكتب أو الصق كود HTML هنا (عناوين، فقرات، جداول، صور، فيديوهات...). سيتنسق تلقائياً بألوان الموقع.",
      type: "text",
      rows: 18,
      group,
      hidden: ({ document }) =>
        !document?.contentMode || document.contentMode === "richText",
    }),
  ];
}

/* قسم مستقل في القائمة الجانبية: مكتبة الصور والفيديوهات العامة */
export const mediaLibraryType = defineType({
  name: "mediaLibrary",
  title: "مكتبة الصور والفيديوهات (روابط جاهزة)",
  type: "document",
  fields: [
    defineField({
      name: "folderName",
      title: "اسم المجلد / المشروع",
      type: "string",
      description: "مثال: صور وفيديوهات العاصمة الإدارية، أو كمبوند بالم هيلز",
      validation: (Rule) => Rule.required().error("اكتب اسماً للمجلد"),
    }),
    defineField({
      name: "items",
      title: "الصور والفيديوهات",
      description:
        "أضف أي عدد من الصور أو الفيديوهات، ثم اضغط على أي ملف لنسخ رابطه المباشر أو كود HTML الخاص به.",
      type: "array",
      of: [mediaAssetItem],
    }),
  ],
  preview: {
    select: {
      title: "folderName",
      items: "items",
    },
    prepare({ title, items }) {
      const count = Array.isArray(items) ? items.length : 0;
      return {
        title: title || "مجلد وسائط",
        subtitle: `${count} ملف مرفوع`,
      };
    },
  },
});