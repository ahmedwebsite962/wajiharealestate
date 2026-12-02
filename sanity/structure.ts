import type { StructureResolver } from "sanity/structure";

const UNIT_GROUPS = [
  { title: "مشاريع سكنية", value: "residential" },
  { title: "مشاريع إدارية", value: "administrative" },
  { title: "مشاريع طبية", value: "medical" },
  { title: "مشاريع تجارية", value: "commercial" },
  { title: "مشاريع ساحلية / فندقية", value: "coastal" },
];

export const structure: StructureResolver = (S) =>
  S.list()
    .title("لوحة تحكم واجهة العقارية")
    .items([
      S.documentTypeListItem("project").title("كل المشاريع العقارية"),

      S.listItem()
        .title("المشاريع حسب المنطقة")
        .child(
          S.documentTypeList("area")
            .title("اختر المنطقة")
            .child((areaId) =>
              S.documentList()
                .title("مشاريع هذه المنطقة")
                .filter('_type == "project" && area._ref == $areaId')
                .params({ areaId })
            )
        ),

      S.listItem()
        .title("المشاريع حسب نوع الوحدات")
        .child(
          S.list()
            .title("اختر التصنيف")
            .items(
              UNIT_GROUPS.map((cat) =>
                S.listItem()
                  .title(cat.title)
                  .child(
                    S.documentList()
                      .title(cat.title)
                      .filter('_type == "project" && $cat in unitCategories')
                      .params({ cat: cat.value })
                  )
              )
            )
        ),

      S.listItem()
        .title("المشاريع حسب المطور")
        .child(
          S.documentTypeList("developer")
            .title("اختر المطور العقاري")
            .child((devId) =>
              S.documentList()
                .title("مشاريع هذا المطور")
                .filter('_type == "project" && developer._ref == $devId')
                .params({ devId })
            )
        ),

      S.divider(),

      S.documentTypeListItem("developer").title("المطورون العقاريون (المقالات)"),
      S.documentTypeListItem("area").title("المناطق والمدن الجديدة"),

      S.divider(),

      S.documentTypeListItem("mediaLibrary").title("مكتبة الصور والفيديوهات (روابط جاهزة)"),
    ]);