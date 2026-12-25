/* Earth Vision · languages
 * Two versions of the same page: Chinese (zh) and English (en), switched in place.
 * Order of preference: ?lang= in the address, the visitor's last choice, the browser language.
 * Static text in index.html carries data-i18n* keys; scripts use L('中文', 'English').
 */
(() => {
  "use strict";
  const KEY = "earthvision-lang", root = document.documentElement;
  let lang = root.dataset.lang === "en" ? "en" : "zh";

  const text = {
    loading: ["正在载入本地地球影像", "Loading Earth imagery"],
    brand: ["地球视野", "Earth Vision"],
    brandSub: ["EARTH VISION", ""],
    seek: ["搜索国家、地区、首都", "Search countries, regions, capitals"],
    solarTime: ["当地太阳时", "Solar time"],
    sunHeight: ["太阳高度", "Sun height"],
    dayLength: ["昼长", "Daylight"],
    riseSet: ["日出 · 日落", "Sunrise · Sunset"],
    zRegion: ["区域", "Region"], zCountry: ["国家", "Country"], zContinent: ["大洲", "Continent"], zGlobal: ["全球", "World"],
    h0: ["0时", "00:00"], h12: ["12时", "12:00"], h24: ["24时", "24:00"],
    backToNow: ["回到现在", "Back to now"],
    partOf: ["所属", "Part of"], location: ["位置", "Location"], coordinates: ["坐标", "Coordinates"],
    zoomTo: ["靠近查看", "Zoom in"], measureFrom: ["从这里测距", "Measure from here"],
    empty: ["把指针移到陆地上，这里会同步显示资料；点击可固定。", "Point at land to see its details here. Click to pin a place."],
    tLayers: ["图层", "Layers"], tMeasure: ["测距", "Measure"], tPlaces: ["图集", "Places"], tHome: ["回中国", "China"], tAbout: ["来源", "About"], tTheme: ["主题", "Theme"], tView: ["投影", "View"],
    try: ["试试", "Try"], q1: ["台北", "Taipei"], q2: ["东京", "Tokyo"], q3: ["也门", "Yemen"], q4: ["巴西", "Brazil"], q5: ["巴黎", "Paris"],
    hDrag: ["拖动平移 · 滚轮缩放 · 双击靠近 ·", "Drag to pan · Scroll to zoom · Double-click to approach ·"],
    hSearch: ["搜索 ·", "search ·"], hTheme: ["主题 ·", "theme ·"], hView: ["投影", "projection"],
    aStage: ["互动地图", "Interactive map"],
    aGlobe: ["互动地图。拖动平移，滚轮或双指缩放，方向键平移，加减键缩放。", "Interactive map. Drag or use the arrow keys to pan; scroll, pinch or press plus and minus to zoom."],
    aView: ["视图：主题 × 投影（T / G）", "View: theme × projection (T / G)"],
    aClock: ["世界时钟（时区时间）", "World clock (local civil time)"],
    aZoom: ["缩放与方向", "Zoom and orientation"], aIn: ["放大", "Zoom in"], aOut: ["缩小", "Zoom out"], aLevel: ["缩放级别", "Zoom level"], aNorth: ["北向朝上", "North up"],
    aPlace: ["地点资料", "Place details"], aBand: ["拖动预览当地太阳时", "Drag to preview the local solar time"],
    aSheet: ["展开或收起资料", "Expand or collapse details"], aDeselect: ["取消选择", "Clear selection"], aTools: ["地图工具", "Map tools"], aClose: ["关闭", "Close"],
    aSearch: ["搜索", "Search"], searchLabel: ["搜索国家、地区或首都", "Search for a country, region or capital"], searchHolder: ["国家、地区、首都，中文或 English", "Country, region or capital"]
  };
  const pick = pair => pair[lang === "en" ? 1 : 0];
  const attributes = { i18nLabel: "aria-label", i18nTitle: "title", i18nPlaceholder: "placeholder", i18nQ: "data-q" };

  function apply() {
    root.dataset.lang = lang; root.lang = lang === "en" ? "en" : "zh-CN";
    document.querySelectorAll("[data-i18n]").forEach(e => { e.textContent = pick(text[e.dataset.i18n]); });
    for (const [key, attr] of Object.entries(attributes)) {
      const selector = "[data-" + key.replace(/[A-Z]/g, c => "-" + c.toLowerCase()) + "]";
      document.querySelectorAll(selector).forEach(e => e.setAttribute(attr, pick(text[e.dataset[key]])));
    }
  }
  function set(next) {
    next = next === "en" ? "en" : "zh"; if (next === lang) return;
    lang = next;
    try { localStorage.setItem(KEY, lang); } catch {}
    try { const u = new URL(location.href); u.searchParams.set("lang", lang); history.replaceState(null, "", u); } catch {}
    apply(); window.dispatchEvent(new Event("earthvision:lang"));
  }
  window.EARTH_I18N = { get lang() { return lang; }, set, L: (zh, en) => lang === "en" ? en : zh, keys: Object.freeze(text) };
  apply();
})();
