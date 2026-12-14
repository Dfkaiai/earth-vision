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

  const entries = data.features
    .filter(feature => feature.properties && feature.properties.name)
    .map(feature => {
      const props = feature.properties;
      const meta = metadata[props.name] || {};
      const aliases = commonAliases[props.name] || [];
      const capitals = Array.isArray(meta.capitals) ? meta.capitals : [];
      const tokens = [
        props.zh,
        props.name,
        props.capital,
        meta.capitalZh,
        meta.capitalEn,
        props.iso3,
        meta.iso3,
        ...aliases,
        ...capitals.flatMap(item => [item.zh, item.en, item.roleZh]),
        ...(Array.isArray(meta.aliases) ? meta.aliases : [])
      ].filter(Boolean).map(value => String(value).toLocaleLowerCase("zh-CN"));
      return { feature, props, meta, tokens, displayZh: aliases[0] || props.zh || props.name, displayEn: props.displayEn || props.name };
    });

  let matches = [];
  let activeIndex = -1;

  function closeResults() {
    matches = [];
    activeIndex = -1;
    results.hidden = true;
    results.replaceChildren();
    input.setAttribute("aria-expanded", "false");
    input.removeAttribute("aria-activedescendant");
  }

  function refreshActiveOption() {
    Array.from(results.querySelectorAll(".search-option")).forEach((option, index) => {
      const active = index === activeIndex;
      option.classList.toggle("is-active", active);
      option.setAttribute("aria-selected", String(active));
      if (active) {
        input.setAttribute("aria-activedescendant", option.id);
        option.scrollIntoView({ block: "nearest" });
      }
    });
  }

  function choose(index) {
    const entry = matches[index];
    if (!entry) return;
    input.value = entry.displayZh;
    closeResults();
    window.dispatchEvent(new CustomEvent("earthvision:focus", { detail: { name: entry.props.name } }));
  }

  function render(query) {
    const normalized = query.trim().toLocaleLowerCase("zh-CN");
    if (!normalized) {
      closeResults();
      return;
    }

    matches = entries
      .map(entry => {
        const exact = entry.tokens.some(token => token === normalized);
        const prefix = entry.tokens.some(token => token.startsWith(normalized));
        const includes = entry.tokens.some(token => token.includes(normalized));
        return { entry, score: exact ? 3 : prefix ? 2 : includes ? 1 : 0 };
      })
      .filter(item => item.score > 0)
      .sort((a, b) => b.score - a.score || (b.entry.props.name.length - a.entry.props.name.length))
      .slice(0, 8)
      .map(item => item.entry);

    results.replaceChildren();
    activeIndex = matches.length ? 0 : -1;

    if (!matches.length) {
      const empty = document.createElement("li");
      empty.className = "search-empty";
      empty.textContent = "没有找到匹配的国家、地区或首都";
      results.append(empty);
    } else {
      matches.forEach((entry, index) => {
        const option = document.createElement("button");
        option.type = "button";
        option.id = "country-option-" + index;
        option.className = "search-option";
        option.setAttribute("role", "option");
        option.setAttribute("aria-selected", String(index === activeIndex));

        const flag = document.createElement("span");
        flag.className = "search-option-flag";
        flag.textContent = entry.meta.flag || entry.props.flag || "◌";

        const copy = document.createElement("span");
        copy.className = "search-option-copy";
        const primary = document.createElement("strong");
        primary.textContent = entry.displayZh;
        const secondary = document.createElement("span");
        const capital = entry.meta.capitalZh || entry.props.capital || "不适用";
        secondary.textContent = entry.displayEn + " · " + capital;
        copy.append(primary, secondary);

        const code = document.createElement("span");
        code.className = "search-option-code";
        code.textContent = entry.meta.iso3 || (entry.props.iso3 !== "-99" ? entry.props.iso3 : "");

        option.append(flag, copy, code);
        option.addEventListener("click", () => choose(index));
        results.append(option);
      });
    }

    results.hidden = false;
    input.setAttribute("aria-expanded", "true");
    refreshActiveOption();
  }

  input.addEventListener("input", event => render(event.currentTarget.value));
  input.addEventListener("focus", event => {
    if (event.currentTarget.value.trim()) render(event.currentTarget.value);
  });
  input.addEventListener("keydown", event => {
    if (event.key === "ArrowDown" && matches.length) {
      event.preventDefault();
      activeIndex = (activeIndex + 1) % matches.length;
      refreshActiveOption();
    } else if (event.key === "ArrowUp" && matches.length) {
      event.preventDefault();
      activeIndex = (activeIndex - 1 + matches.length) % matches.length;
      refreshActiveOption();
    } else if (event.key === "Enter") {
      event.preventDefault();
      if (matches.length) choose(Math.max(0, activeIndex));
      else render(event.currentTarget.value);
    } else if (event.key === "Escape") {
      closeResults();
    }
  });

  document.addEventListener("pointerdown", event => {
    if (!event.target.closest(".search-shell")) closeResults();
  });
})();
