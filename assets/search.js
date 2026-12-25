/* Earth Vision · search
 * Same index as the original ui.js (names, aliases, ISO codes, capitals, map-policy aliases),
 * with match-type awareness: a capital match is labelled and flies to the capital itself. */
(() => {
  "use strict";
  const input = document.getElementById("countrySearch");
  const results = document.getElementById("searchResults");
  const data = window.WORLD_GEOJSON;
  const metadata = window.COUNTRY_META || {};
  const commonAliases = {
    China: ["中国", "中华人民共和国", "PRC"],
    "South Korea": ["韩国", "大韩民国"],
    "North Korea": ["朝鲜", "朝鲜民主主义人民共和国"],
    Taiwan: ["台湾省", "台湾", "中国台湾"],
    "United Kingdom": ["英国"],
    "United States of America": ["美国"],
    Czechia: ["捷克"],
    "Democratic Republic of the Congo": ["刚果（金）", "刚果金"],
    "Republic of the Congo": ["刚果（布）", "刚果布"]
  };
  if (!input || !results || !data || !Array.isArray(data.features)) return;
  const { L } = window.EARTH_I18N, isEn = () => window.EARTH_I18N.lang === "en";
  // accents are ignored, so "Asuncion" finds Asunción
  const low = v => String(v).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase("zh-CN");

  const entries = data.features.filter(f => f.properties && f.properties.name).map(feature => {
    const props = feature.properties, meta = metadata[props.name] || {}, aliases = commonAliases[props.name] || [];
    const capitals = Array.isArray(meta.capitals) ? meta.capitals : [{ zh: meta.capitalZh || props.capital, en: meta.capitalEn || props.capital }];
    const nameTokens = [props.zh, props.name, props.displayEn, meta.displayEn, props.iso3 !== "-99" && props.iso3, meta.iso3, ...aliases, ...(Array.isArray(meta.aliases) ? meta.aliases : [])].filter(Boolean).map(low);
    const capTokens = capitals.map((c, i) => ({ i, tokens: [c.zh, c.en, c.roleZh, c.roleEn].filter(Boolean).map(low) }));
    return {
      props, meta, nameTokens, capTokens, capitals,
      displayZh: aliases[0] || props.zh || props.name,
      displayEn: meta.displayEn || props.displayEn || props.name,
      capitalLabelZh: meta.capitalLabelZh || "首都",
      capitalLabelEn: meta.capitalLabelEn || "Capital"
    };
  });

  const capName = c => L(c.zh, c.en || c.zh);
  let matches = [], active = -1;
  const score = (tokens, q) => tokens.some(t => t === q) ? 3 : tokens.some(t => t.startsWith(q)) ? 2 : tokens.some(t => t.includes(q)) ? 1 : 0;

  function close() {
    matches = []; active = -1; results.hidden = true; results.replaceChildren();
    input.setAttribute("aria-expanded", "false"); input.removeAttribute("aria-activedescendant");
  }
  function refresh() {
    results.querySelectorAll(".opt").forEach((o, i) => {
      const on = i === active; o.classList.toggle("on", on); o.setAttribute("aria-selected", String(on));
      if (on) { input.setAttribute("aria-activedescendant", o.id); o.scrollIntoView({ block: "nearest" }); }
    });
  }
  function choose(i) {
    const m = matches[i]; if (!m) return;
    input.value = m.capital != null ? capName(m.entry.capitals[m.capital]) : L(m.entry.displayZh, m.entry.displayEn);
    close(); input.blur();
    window.dispatchEvent(new CustomEvent("earthvision:focus", { detail: { name: m.entry.props.name, capital: m.capital != null, capitalIndex: m.capital || 0 } }));
  }
  function marked(text, q) {
    const span = document.createElement("strong"), i = low(text).indexOf(q);
    if (!q || i < 0) { span.textContent = text; return span; }
    const mk = document.createElement("mark"); mk.textContent = text.slice(i, i + q.length);
    span.append(text.slice(0, i), mk, text.slice(i + q.length)); return span;
  }
  function render(query) {
    const q = low(query.trim());
    if (!q) { close(); return; }
    const found = [];
    for (const entry of entries) {
      const ns = score(entry.nameTokens, q);
      let best = null;
      for (const c of entry.capTokens) { const s = score(c.tokens, q); if (s && (!best || s > best.s)) best = { s, i: c.i }; }
      if (ns >= (best ? best.s : 1)) found.push({ entry, s: ns, capital: null });
      else if (best) found.push({ entry, s: best.s - .1, capital: best.i });
    }
    matches = found.sort((a, b) => b.s - a.s || L(a.entry.displayZh, a.entry.displayEn).length - L(b.entry.displayZh, b.entry.displayEn).length).slice(0, 8);
    results.replaceChildren(); active = matches.length ? 0 : -1;
    if (!matches.length) {
      const e = document.createElement("div"); e.className = "empty"; e.textContent = L("没有找到匹配的国家、地区或首都", "No matching country, region or capital"); results.append(e);
    } else matches.forEach((m, i) => {
      const { entry } = m, o = document.createElement("button");
      o.type = "button"; o.id = "opt-" + i; o.className = "opt"; o.setAttribute("role", "option");
      const f = document.createElement("span"); f.className = "f"; f.textContent = entry.meta.flag || entry.props.flag || "◌";
      const copy = document.createElement("span"), sub = document.createElement("span"); sub.className = "sub";
      const tag = document.createElement("span"); tag.className = "tag";
      if (m.capital != null) {
        const cap = entry.capitals[m.capital];
        copy.append(marked(capName(cap) + (!isEn() && cap.en ? "  " + cap.en : ""), q));
        const label = L(entry.capitalLabelZh, entry.capitalLabelEn);
        sub.textContent = label + " · " + (isEn() ? entry.displayEn : entry.displayZh + " " + entry.displayEn);
        tag.textContent = entry.capitalLabelZh.includes("行政") ? L("行政中心", "Admin centre") : label; tag.classList.add("cap");
      } else {
        copy.append(marked(L(entry.displayZh, entry.displayEn), q));
        const cap = entry.capitals[0], label = L(entry.capitalLabelZh, entry.capitalLabelEn);
        sub.textContent = [isEn() ? "" : entry.displayEn, cap && cap.zh ? label + " " + capName(cap) : ""].filter(Boolean).join(" · ");
        tag.textContent = L(entry.meta.entityTypeZh, entry.meta.entityTypeEn) || entry.meta.iso3 || (entry.props.iso3 !== "-99" ? entry.props.iso3 : "") || L("地区", "Region");
      }
      copy.append(sub);
      o.append(f, copy, tag);
      o.addEventListener("pointerdown", e => e.preventDefault());
      o.addEventListener("click", () => choose(i));
      o.addEventListener("pointermove", () => { if (active !== i) { active = i; refresh(); } });
      results.append(o);
    });
    results.hidden = false; input.setAttribute("aria-expanded", "true"); refresh();
  }
  input.addEventListener("input", e => render(e.currentTarget.value));
  input.addEventListener("focus", e => { if (e.currentTarget.value.trim()) render(e.currentTarget.value); });
  input.addEventListener("blur", () => setTimeout(close, 120));
  input.addEventListener("keydown", e => {
    if (e.key === "ArrowDown" && matches.length) { e.preventDefault(); active = (active + 1) % matches.length; refresh(); }
    else if (e.key === "ArrowUp" && matches.length) { e.preventDefault(); active = (active - 1 + matches.length) % matches.length; refresh(); }
    else if (e.key === "Enter") { e.preventDefault(); if (matches.length) choose(Math.max(0, active)); else render(e.currentTarget.value); }
    else if (e.key === "Escape") { e.stopPropagation(); if (!results.hidden) close(); else input.blur(); }
  });
  window.__earthSearch = q => { render(q); return matches.map(m => ({ name: m.entry.props.name, zh: m.entry.displayZh, capital: m.capital != null ? m.entry.capitals[m.capital].zh : null })); };
})();
