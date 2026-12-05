import { defineField, defineType } from "sanity";
import { buildHtmlArticleFields } from "./mediaFields";

export const projectType = defineType({
  name: "project",
  title: "المشاريع العقارية",
  type: "document",
  groups: [
    { name: "basic", title: "1. البيانات والتصنيفات", default: true },
    { name: "pricing", title: "2. الأسعار وأنظمة السداد" },
    { name: "content", title: "3. تفاصيل ومقال المشروع" },
    { name: "seo", title: "4. السيو (SEO)" },
  ],
  fields: [
    /* ================= 1. البيانات الأساسية والتصنيفات ================= */
    defineField({
      name: "title",
      title: "اسم المشروع (بالعربي)",
      type: "string",
      group: "basic",
      description: "مثال: كمبوند بالم هيلز التجمع الخامس",
      validation: (Rule) => Rule.required().error("اسم المشروع مطلوب"),
    }),
    defineField({
      name: "titleEn",
      title: "اسم المشروع (بالإنجليزي للسيو)",
      type: "string",
      group: "basic",
      description: "مثال: Palm Hills New Cairo",
    }),
    defineField({
      name: "slug",
      title: "رابط المشروع (Slug)",
      type: "slug",
      group: "basic",
      options: {
        source: "titleEn",
        maxLength: 96,
      },
      validation: (Rule) => Rule.required().error("الرابط مطلوب"),
    }),
    defineField({
      name: "area",
      title: "تصنيف المنطقة (المدينة)",
      type: "reference",
      to: [{ type: "area" }],
      group: "basic",
      description: "بمجرد اختيار المنطقة والنشر، سيظهر المشروع تلقائياً في صفحة هذه المنطقة.",
      validation: (Rule) => Rule.required().error("اختر المنطقة التي يقع بها المشروع"),
    }),
    defineField({
      name: "developer",
      title: "المطور العقاري (Developer)",
      type: "reference",
      to: [{ type: "developer" }],
      group: "basic",
      description: "اختر المطور من القائمة — سيُضاف هذا المشروع تلقائياً لصفحة ومقال المطور.",
      validation: (Rule) => Rule.required().error("اختر المطور العقاري"),
    }),
    defineField({
      name: "unitCategories",
      title: "تصنيف نوع الوحدات في المشروع",
      type: "array",
      of: [{ type: "string" }],
      group: "basic",
      description: "يمكنك اختيار أكثر من تصنيف إذا كان المشروع متعدد الاستخدامات.",
      options: {
        list: [
          { title: "سكني (شقق / فيلات / تاون هاوس)", value: "residential" },
          { title: "إداري (مكاتب)", value: "administrative" },
          { title: "طبي (عيادات ومراكز طبية)", value: "medical" },
          { title: "تجاري (محلات ومولات)", value: "commercial" },
          { title: "ساحلي / فندقي (شاليهات)", value: "coastal" },
        ],
        layout: "grid",
      },
      validation: (Rule) => Rule.required().min(1).error("اختر تصنيف وحدة واحد على الأقل"),
    }),
    defineField({
      name: "mainImage",
      title: "الصورة الرئيسية للمشروع",
      type: "image",
      group: "basic",
      options: { hotspot: true },
      fields: [
        defineField({
          name: "alt",
          title: "وصف الصورة (Alt للسيو)",
          type: "string",
        }),
      ],
      validation: (Rule) => Rule.required().error("الصورة الرئيسية مطلوبة"),
    }),
    defineField({
      name: "gallery",
      title: "معرض صور المشروع (اختياري)",
      type: "array",
      group: "basic",
      of: [
        {
          type: "image",
          options: { hotspot: true },
          fields: [
            defineField({ name: "alt", title: "وصف الصورة", type: "string" }),
          ],
        },
      ],
    }),

    /* ================= 2. سكشن الأسعار وأنظمة السداد ================= */
    defineField({
      name: "pricing",
      title: "بطاقة الأسعار وأنظمة السداد",
      type: "object",
      group: "pricing",
      description: "حدّث الأسعار هنا في أي وقت وسيتغير السعر فوراً في الكروت وصفحة المشروع.",
      options: {
        collapsible: false,
        columns: 2,
      },
      fields: [
        defineField({
          name: "startingPrice",
          title: "السعر المبدئي (بالرقم - جنيه مصري)",
          type: "number",
          description: "مثال: 4500000 (يُستخدم للترتيب والفلترة بدقة)",
          validation: (Rule) => Rule.required().positive().error("أدخل السعر المبدئي"),
        }),
        defineField({
          name: "priceDisplay",
          title: "النص المعروض للسعر (اختياري)",
          type: "string",
          description: "مثال: تبدأ من 4.5 مليون جنيه (لو تركته فارغاً سيُعرض الرقم تلقائياً)",
        }),
        defineField({
          name: "pricePerMeter",
          title: "متوسط سعر المتر (جنيه - اختياري)",
          type: "number",
          description: "مثال: 65000",
        }),
        defineField({
          name: "downPayment",
          title: "نسبة المقدم (%)",
          type: "string",
          description: "مثال: 5% أو 10%",
        }),
        defineField({
          name: "installmentYears",
          title: "أطول فترة تقسيط (بالسنوات)",
          type: "number",
          description: "مثال: 10",
        }),
        defineField({
          name: "cashDiscount",
          title: "خصم الكاش (إن وجد)",
          type: "string",
          description: "مثال: 30%",
        }),
        defineField({
          name: "deliveryStatus",
          title: "حالة وموعد الاستلام",
          type: "string",
          description: "مثال: استلام فوري / استلام 2028",
        }),
        defineField({
          name: "lastUpdated",
          title: "تاريخ آخر تحديث للسعر",
          type: "date",
          initialValue: () => new Date().toISOString().split("T")[0],
        }),
      ],
    }),
    defineField({
      name: "unitPricesTable",
      title: "جدول أسعار الوحدات التفصيلي (اختياري)",
      type: "array",
      group: "pricing",
      description: "أضف أنواع الوحدات وأسعارها المحدّثة داخل المشروع (شقة، فيلا، مكتب، عيادة...)",
      of: [
        {
          type: "object",
          name: "unitPriceRow",
          title: "وحدة",
          fields: [
            defineField({ name: "unitType", title: "نوع الوحدة", type: "string", description: "مثال: شقة 3 غرف / مكتب إداري" }),
            defineField({ name: "areaRange", title: "المساحة (م²)", type: "string", description: "مثال: تبدأ من 145 م²" }),
            defineField({ name: "price", title: "السعر", type: "string", description: "مثال: 6,200,000 جنيه" }),
          ],
          preview: {
            select: { title: "unitType", subtitle: "price" },
          },
        },
      ],
    }),
    defineField({
      name: "hotOffer",
      title: "إظهار المشروع في شريط العروض الساخنة (Hot Offers)",
      type: "object",
      group: "pricing",
      options: { collapsible: true, collapsed: true },
      fields: [
        defineField({
          name: "enabled",
          title: "تفعيل العرض الساخن",
          type: "boolean",
          initialValue: false,
        }),
        defineField({
          name: "kind",
          title: "نوع العرض",
          type: "string",
          options: {
            list: [
              { title: "EOI مفتوح", value: "eoi" },
              { title: "خصم كاش", value: "cash" },
              { title: "تقسيط أطول", value: "installment" },
              { title: "إطلاق جديد", value: "launch" },
            ],
          },
        }),
        defineField({
          name: "headline",
          title: "جملة العرض المختصرة",
          type: "string",
          description: "مثال: باب الـ EOI مفتوح بأسعار الإطلاق",
        }),
        defineField({
          name: "endsAt",
          title: "تاريخ انتهاء العرض (للعدّاد التنازلي)",
          type: "datetime",
        }),
      ],
    }),

    /* ================= 3. تفاصيل ومقال المشروع ================= */
    defineField({
      name: "highlights",
      title: "أبرز 3 مميزات للمشروع (نقاط سريعة)",
      type: "array",
      of: [{ type: "string" }],
      group: "content",
      validation: (Rule) => Rule.max(6),
    }),

    /* اختيار طريقة الكتابة + رفع صور وفيديوهات + كود HTML */
    ...buildHtmlArticleFields("content"),

    defineField({
      name: "body",
      title: "الشرح والمقال التفصيلي للمشروع (المحرر العادي)",
      type: "array",
      group: "content",
      hidden: ({ document }) => document?.contentMode === "html",
      of: [
        { type: "block" },
        {
          type: "image",
          options: { hotspot: true },
          fields: [
            defineField({ name: "alt", title: "وصف الصورة (Alt)", type: "string" }),
          ],
        },
      ],
    }),

    /* ================= 4. السيو (SEO) ================= */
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
      title: "title",
      areaName: "area.name",
      devName: "developer.name",
      price: "pricing.startingPrice",
      media: "mainImage",
    },
    prepare({ title, areaName, devName, price, media }) {
      const formattedPrice = price ? `${price.toLocaleString("en-US")} ج.م` : "بدون سعر";
      return {
        title: title || "مشروع جديد",
        subtitle: `${areaName || "بدون منطقة"} • ${devName || "بدون مطور"} • ${formattedPrice}`,
        media,
      };
    },
  },
});