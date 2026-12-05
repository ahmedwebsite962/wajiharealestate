import { groq } from "next-sanity";

export const ALL_AREAS_QUERY = groq`
  *[_type == "area"] | order(name asc) {
    _id,
    name,
    nameEn,
    "slug": slug.current,
    tagline,
    coverImage,
    "projectsCount": count(*[_type == "project" && area._ref == ^._id])
  }
`;

export const AREA_BY_SLUG_QUERY = groq`
  *[_type == "area" && slug.current == $slug][0] {
    _id,
    name,
    nameEn,
    "slug": slug.current,
    tagline,
    coverImage,
    contentMode,
    htmlContent,
    description,
    seoTitle,
    seoDescription,
    "projects": *[_type == "project" && area._ref == ^._id] | order(_createdAt desc) {
      _id,
      title,
      titleEn,
      "slug": slug.current,
      unitCategories,
      mainImage,
      pricing,
      "developer": developer->{ name, "slug": slug.current }
    }
  }
`;

export const DEVELOPER_BY_SLUG_QUERY = groq`
  *[_type == "developer" && slug.current == $slug][0] {
    _id,
    name,
    nameEn,
    "slug": slug.current,
    logo,
    foundedYear,
    summary,
    contentMode,
    htmlContent,
    article,
    seoTitle,
    seoDescription,
    "projects": *[_type == "project" && developer._ref == ^._id] | order(_createdAt desc) {
      _id,
      title,
      titleEn,
      "slug": slug.current,
      unitCategories,
      mainImage,
      pricing,
      "area": area->{ name, "slug": slug.current }
    }
  }
`;

export const ALL_DEVELOPERS_QUERY = groq`
  *[_type == "developer"] | order(name asc) {
    _id,
    name,
    nameEn,
    "slug": slug.current,
    logo,
    summary,
    "projectsCount": count(*[_type == "project" && developer._ref == ^._id])
  }
`;

export const PROJECT_BY_SLUG_QUERY = groq`
  *[_type == "project" && slug.current == $slug][0] {
    _id,
    title,
    titleEn,
    "slug": slug.current,
    unitCategories,
    mainImage,
    gallery,
    pricing,
    unitPricesTable,
    hotOffer,
    highlights,
    contentMode,
    htmlContent,
    body,
    seoTitle,
    seoDescription,
    "area": area->{ name, "slug": slug.current },
    "developer": developer->{ name, "slug": slug.current, logo, summary }
  }
`;
/* الصفحة الرئيسية: كل مدينة + أحدث مشاريعها (شريط الأخبار) */
export const HOME_AREAS_PROJECTS_QUERY = groq`
  *[_type == "area" && defined(slug.current)] | order(name asc) {
    _id,
    name,
    nameEn,
    "slug": slug.current,
    tagline,
    "projectsCount": count(*[_type == "project" && area._ref == ^._id && defined(slug.current)]),
    "projects": *[_type == "project" && area._ref == ^._id && defined(slug.current)] | order(_createdAt desc)[0...12] {
      _id,
      title,
      "slug": slug.current,
      unitCategories,
      mainImage,
      "startingPrice": pricing.startingPrice,
      "priceDisplay": pricing.priceDisplay,
      "deliveryStatus": pricing.deliveryStatus,
      "developer": developer->name
    }
  }
`;

/* خريطة الموقع */
export const SITEMAP_QUERY = groq`{
  "areas": *[_type == "area" && defined(slug.current)]{ "slug": slug.current, _updatedAt },
  "projects": *[_type == "project" && defined(slug.current)]{ "slug": slug.current, _updatedAt },
  "developers": *[_type == "developer" && defined(slug.current)]{ "slug": slug.current, _updatedAt }
}`;

/* العروض الساخنة: المشاريع المفعّل لها العرض الأول، وبعدها أحدث المشاريع بشروطها الحقيقية */
export const HOT_OFFERS_QUERY = groq`
  *[_type == "project" && defined(slug.current)] | order(coalesce(hotOffer.enabled, false) desc, _createdAt desc)[0...8] {
    _id,
    title,
    "slug": slug.current,
    mainImage,
    "hot": coalesce(hotOffer.enabled, false),
    "kind": hotOffer.kind,
    "headline": hotOffer.headline,
    "endsAt": hotOffer.endsAt,
    "startingPrice": pricing.startingPrice,
    "downPayment": pricing.downPayment,
    "installmentYears": pricing.installmentYears,
    "cashDiscount": pricing.cashDiscount,
    "deliveryStatus": pricing.deliveryStatus,
    "area": area->name,
    "developer": developer->name
  }
`;

/* صفحة كل المشاريع (/projects) مع الفلاتر */
export const ALL_PROJECTS_QUERY = groq`
  *[_type == "project" && defined(slug.current)] | order(_createdAt desc) {
    _id,
    title,
    titleEn,
    "slug": slug.current,
    unitCategories,
    mainImage,
    pricing,
    "hot": coalesce(hotOffer.enabled, false),
    "area": area->{ name, "slug": slug.current },
    "developer": developer->{ name, "slug": slug.current }
  }
`;
