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