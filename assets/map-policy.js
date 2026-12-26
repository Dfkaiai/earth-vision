(() => {
  "use strict";

  /*
   * Local display policy aligned with the 2023 public-map representation rules:
   * Taiwan is represented as a province-level administrative unit of China,
   * with Taipei shown as its provincial administrative centre.
   * Hong Kong and Macao are special administrative regions of China (parentName in the data).
   */
  const feature = window.WORLD_GEOJSON?.features?.find(item => item.properties?.name === "Taiwan");
  if (feature) {
    Object.assign(feature.properties, {
      zh: "台湾省",
      displayEn: "Taiwan Province",
      entityTypeZh: "省级行政单位",
      entityTypeEn: "Province-level administrative unit",
      sovereignZh: "中国",
      sovereignEn: "China",
      parentName: "China"
    });
    Object.freeze(feature.properties);
  }

  const metadata = window.COUNTRY_META?.Taiwan;
  if (metadata) {
    Object.assign(metadata, {
      flag: "🇨🇳",
      entityTypeZh: "省级行政单位",
      entityTypeEn: "Province-level administrative unit",
      statusNoteZh: "台湾省按省级行政单位表示；台北市为省级行政中心。",
      statusNoteEn: "Shown as a province-level administrative unit; Taipei is the provincial administrative centre.",
      capitalLabelZh: "省级行政中心",
      capitalLabelEn: "Provincial administrative centre",
      aliases: ["台湾省", "台湾", "中国台湾"],
      capitalZh: "台北",
      capitalEn: "Taipei"
    });
    Object.freeze(metadata);
  }
  window.MAP_DISPLAY_POLICY = Object.freeze({ taiwan: "台湾省按省级行政单位表示，属中国" });
})();
