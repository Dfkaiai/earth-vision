/*
 * Localized country and region metadata keyed by WORLD_GEOJSON.properties.name.
 *
 * `capitalZh` is always a display value, never a label placeholder. A null value
 * means that a capital is not applicable. Optional capital coordinates override
 * the corresponding values in world-countries.js. Multi-capital arrangements are
 * represented by `capitals` while the top-level capital remains the primary map
 * marker.
 */
(() => {
  "use strict";

  const capital = (capitalZh, details = {}) => ({ capitalZh, ...details });

  window.COUNTRY_META = {
    "Fiji": capital("苏瓦"),
    "United Republic of Tanzania": capital("多多马", {
      capitalEn: "Dodoma",
      capitalLon: 35.746,
      capitalLat: -6.163
    }),
    "Western Sahara": capital("阿尤恩", {
      capitalEn: "El-Aaiun",
      capitalLon: -13.2033,
      capitalLat: 27.1536,
      entityTypeZh: "争议地区",
      statusNoteZh: "该地区地位存在争议；阿尤恩为主要行政中心之一。"
    }),
    "Canada": capital("渥太华"),
    "United States of America": capital("华盛顿"),
    "Kazakhstan": capital("阿斯塔纳"),
    "Uzbekistan": capital("塔什干"),
    "Papua New Guinea": capital("莫尔兹比港"),
    "Indonesia": capital("雅加达"),
    "Argentina": capital("布宜诺斯艾利斯"),
    "Chile": capital("圣地亚哥"),
    "Democratic Republic of the Congo": capital("金沙萨"),
    "Somalia": capital("摩加迪沙"),
    "Kenya": capital("内罗毕"),
    "Sudan": capital("喀土穆"),
    "Chad": capital("恩贾梅纳"),
    "Haiti": capital("太子港"),
    "Dominican Republic": capital("圣多明各"),
    "Russia": capital("莫斯科"),
    "The Bahamas": capital("拿骚"),
    "Falkland Islands": capital("斯坦利", {
      capitalEn: "Stanley",
      capitalLon: -57.8517,
      capitalLat: -51.6977,
      entityTypeZh: "海外领地（主权有争议）",
      statusNoteZh: "现由英国实际管辖，阿根廷主张主权；本标注不代表对主权争议的立场。"
    }),
    "Norway": capital("奥斯陆", {
      capitalEn: "Oslo",
      capitalLon: 10.7522,
      capitalLat: 59.9139,
      flag: "🇳🇴",
      iso3: "NOR"
    }),
    "Greenland": capital("努克", {
      capitalEn: "Nuuk",
      capitalLon: -51.7216,
      capitalLat: 64.1835,
      entityTypeZh: "自治地区",
      statusNoteZh: "丹麦王国内的自治地区。"
    }),
    "French Southern and Antarctic Lands": capital("法兰西港", {
      capitalEn: "Port-aux-Français",
      capitalLon: 70.2167,
      capitalLat: -49.35,
      entityTypeZh: "海外领地",
      statusNoteZh: "法国海外领地；法兰西港为主要行政驻地。"
    }),
    "East Timor": capital("帝力"),
    "South Africa": capital("比勒陀利亚", {
      capitalEn: "Pretoria",
      capitalLon: 28.2293,
      capitalLat: -25.7479,
      statusNoteZh: "南非按国家职能设有三个首都。",
      capitals: [
        { zh: "比勒陀利亚", en: "Pretoria", roleZh: "行政首都", lon: 28.2293, lat: -25.7479 },
        { zh: "开普敦", en: "Cape Town", roleZh: "立法首都", lon: 18.4241, lat: -33.9249 },
        { zh: "布隆方丹", en: "Bloemfontein", roleZh: "司法首都", lon: 26.1596, lat: -29.0852 }
      ]
    }),
    "Lesotho": capital("马塞卢"),
    "Mexico": capital("墨西哥城"),
    "Uruguay": capital("蒙得维的亚"),
    "Brazil": capital("巴西利亚"),
    "Bolivia": capital("苏克雷", {
      capitalEn: "Sucre",
      capitalLon: -65.2619,
      capitalLat: -19.0196,
      statusNoteZh: "苏克雷为宪法首都，拉巴斯为政府所在地。",
      capitals: [
        { zh: "苏克雷", en: "Sucre", roleZh: "宪法首都", lon: -65.2619, lat: -19.0196 },
        { zh: "拉巴斯", en: "La Paz", roleZh: "政府所在地", lon: -68.1193, lat: -16.4897 }
      ]
    }),
    "Peru": capital("利马"),
    "Colombia": capital("波哥大"),
    "Panama": capital("巴拿马城"),
    "Costa Rica": capital("圣何塞"),
    "Nicaragua": capital("马那瓜"),
    "Honduras": capital("特古西加尔巴"),
    "El Salvador": capital("圣萨尔瓦多"),
    "Guatemala": capital("危地马拉城"),
    "Belize": capital("贝尔莫潘"),
    "Venezuela": capital("加拉加斯"),
    "Guyana": capital("乔治敦"),
    "Suriname": capital("帕拉马里博"),
    "France": capital("巴黎", {
      capitalEn: "Paris",
      capitalLon: 2.3522,
      capitalLat: 48.8566,
      flag: "🇫🇷",
      iso3: "FRA"
    }),
    "Ecuador": capital("基多"),
    "Puerto Rico": capital("圣胡安", {
      capitalEn: "San Juan",
      capitalLon: -66.1057,
      capitalLat: 18.4655,
      entityTypeZh: "非建制领地",
      statusNoteZh: "美国非建制领地。"
    }),
    "Jamaica": capital("金斯敦"),
    "Cuba": capital("哈瓦那"),
    "Zimbabwe": capital("哈拉雷"),
    "Botswana": capital("哈博罗内"),
    "Namibia": capital("温得和克"),
    "Senegal": capital("达喀尔"),
    "Mali": capital("巴马科"),
    "Mauritania": capital("努瓦克肖特"),
    "Benin": capital("波多诺伏"),
    "Niger": capital("尼亚美"),
    "Nigeria": capital("阿布贾"),
    "Cameroon": capital("雅温得"),
    "Togo": capital("洛美"),
    "Ghana": capital("阿克拉"),
    "Ivory Coast": capital("亚穆苏克罗", {
      capitalEn: "Yamoussoukro",
      capitalLon: -5.2893,
      capitalLat: 6.8276,
      statusNoteZh: "亚穆苏克罗为首都；阿比让仍承担重要行政与经济职能。",
      capitals: [
        { zh: "亚穆苏克罗", en: "Yamoussoukro", roleZh: "首都", lon: -5.2893, lat: 6.8276 },
        { zh: "阿比让", en: "Abidjan", roleZh: "主要行政与经济中心", lon: -4.0083, lat: 5.36 }
      ]
    }),
    "Guinea": capital("科纳克里"),
    "Guinea-Bissau": capital("比绍"),
    "Liberia": capital("蒙罗维亚"),
    "Sierra Leone": capital("弗里敦"),
    "Burkina Faso": capital("瓦加杜古"),
    "Central African Republic": capital("班吉"),
    "Republic of the Congo": capital("布拉柴维尔"),
    "Gabon": capital("利伯维尔"),
    "Equatorial Guinea": capital("拉帕斯", {
      capitalEn: "Ciudad de la Paz",
      capitalLon: 10.8268,
      capitalLat: 1.5995,
      statusNoteZh: "2026 年 1 月正式由马拉博迁都至拉帕斯。"
    }),
    "Zambia": capital("卢萨卡"),
    "Malawi": capital("利隆圭"),
    "Mozambique": capital("马普托"),
    "eSwatini": capital("姆巴巴内", {
      statusNoteZh: "姆巴巴内为行政首都，洛班巴为王室与立法首都。",
      capitals: [
        { zh: "姆巴巴内", en: "Mbabane", roleZh: "行政首都", lon: 31.1333, lat: -26.3167 },
        { zh: "洛班巴", en: "Lobamba", roleZh: "王室与立法首都", lon: 31.1995, lat: -26.4667 }
      ]
    }),
    "Angola": capital("罗安达"),
    "Burundi": capital("基特加", {
      capitalEn: "Gitega",
      capitalLon: 29.9246,
      capitalLat: -3.4264,
      statusNoteZh: "基特加为政治首都，布琼布拉为经济首都。",
      capitals: [
        { zh: "基特加", en: "Gitega", roleZh: "政治首都", lon: 29.9246, lat: -3.4264 },
        { zh: "布琼布拉", en: "Bujumbura", roleZh: "经济首都", lon: 29.3611, lat: -3.3822 }
      ]
    }),
    "Israel": capital("耶路撒冷", {
      entityTypeZh: "国家",
      statusNoteZh: "耶路撒冷的地位存在国际争议；本标注不代表对相关主张的立场。"
    }),
    "Lebanon": capital("贝鲁特"),
    "Madagascar": capital("塔那那利佛"),
    "Palestine": capital("东耶路撒冷", {
      capitalEn: "East Jerusalem",
      capitalLon: 35.23,
      capitalLat: 31.78,
      entityTypeZh: "联合国观察员国",
      statusNoteZh: "东耶路撒冷为其宣称首都，拉姆安拉为主要行政中心；本标注不代表对相关争议的立场。",
      capitals: [
        { zh: "东耶路撒冷", en: "East Jerusalem", roleZh: "宣称首都", lon: 35.23, lat: 31.78 },
        { zh: "拉姆安拉", en: "Ramallah", roleZh: "主要行政中心", lon: 35.2062, lat: 31.9038 }
      ]
    }),
    "Gambia": capital("班珠尔"),
    "Tunisia": capital("突尼斯"),
    "Algeria": capital("阿尔及尔"),
    "Jordan": capital("安曼"),
    "United Arab Emirates": capital("阿布扎比"),
    "Qatar": capital("多哈"),
    "Kuwait": capital("科威特城"),
    "Iraq": capital("巴格达"),
    "Oman": capital("马斯喀特"),
    "Vanuatu": capital("维拉港"),
    "Cambodia": capital("金边"),
    "Thailand": capital("曼谷"),
    "Laos": capital("万象"),
    "Myanmar": capital("内比都"),
    "Vietnam": capital("河内"),
    "North Korea": capital("平壤"),
    "South Korea": capital("首尔"),
    "Mongolia": capital("乌兰巴托", { capitalEn: "Ulaanbaatar" }),
    "India": capital("新德里"),
    "Bangladesh": capital("达卡"),
    "Bhutan": capital("廷布"),
    "Nepal": capital("加德满都"),
    "Pakistan": capital("伊斯兰堡"),
    "Afghanistan": capital("喀布尔"),
    "Tajikistan": capital("杜尚别"),
    "Kyrgyzstan": capital("比什凯克"),
    "Turkmenistan": capital("阿什哈巴德"),
    "Iran": capital("德黑兰"),
    "Syria": capital("大马士革"),
    "Armenia": capital("埃里温"),
    "Sweden": capital("斯德哥尔摩"),
    "Belarus": capital("明斯克"),
    "Ukraine": capital("基辅"),
    "Poland": capital("华沙"),
    "Austria": capital("维也纳"),
    "Hungary": capital("布达佩斯"),
    "Moldova": capital("基希讷乌"),
    "Romania": capital("布加勒斯特"),
    "Lithuania": capital("维尔纽斯"),
    "Latvia": capital("里加"),
    "Estonia": capital("塔林"),
    "Germany": capital("柏林"),
    "Bulgaria": capital("索非亚"),
    "Greece": capital("雅典"),
    "Turkey": capital("安卡拉"),
    "Albania": capital("地拉那"),
    "Croatia": capital("萨格勒布"),
    "Switzerland": capital("伯尔尼"),
    "Luxembourg": capital("卢森堡"),
    "Belgium": capital("布鲁塞尔"),
    "Netherlands": capital("阿姆斯特丹", {
      statusNoteZh: "阿姆斯特丹为宪法首都，政府与议会所在地为海牙。",
      capitals: [
        { zh: "阿姆斯特丹", en: "Amsterdam", roleZh: "宪法首都", lon: 4.9041, lat: 52.3676 },
        { zh: "海牙", en: "The Hague", roleZh: "政府与议会所在地", lon: 4.3007, lat: 52.0705 }
      ]
    }),
    "Portugal": capital("里斯本"),
    "Spain": capital("马德里"),
    "Ireland": capital("都柏林"),
    "New Caledonia": capital("努美阿", {
      capitalEn: "Nouméa",
      capitalLon: 166.458,
      capitalLat: -22.2758,
      entityTypeZh: "特殊地位地区",
      statusNoteZh: "法国具有特殊地位的海外地区。"
    }),
    "Solomon Islands": capital("霍尼亚拉"),
    "New Zealand": capital("惠灵顿"),
    "Australia": capital("堪培拉"),
    "Sri Lanka": capital("科伦坡", {
      statusNoteZh: "科伦坡承担行政与商业职能，斯里贾亚瓦德纳普拉科特为立法首都。",
      capitals: [
        { zh: "科伦坡", en: "Colombo", roleZh: "行政与商业中心", lon: 79.8578, lat: 6.932 },
        { zh: "斯里贾亚瓦德纳普拉科特", en: "Sri Jayawardenepura Kotte", roleZh: "立法首都", lon: 79.9417, lat: 6.8941 }
      ]
    }),
    "China": capital("北京"),
    "Taiwan": capital("台北", {
      capitalEn: "Taipei",
      flag: "🇨🇳",
      entityTypeZh: "省级行政单位",
      statusNoteZh: "台湾省按省级行政单位表示；台北市为省级行政中心。",
      capitalLabelZh: "省级行政中心",
      capitalLabelEn: "Provincial administrative centre",
      aliases: ["台湾省", "台湾", "中国台湾"]
    }),
    "Italy": capital("罗马"),
    "Denmark": capital("哥本哈根"),
    "United Kingdom": capital("伦敦"),
    "Iceland": capital("雷克雅未克"),
    "Azerbaijan": capital("巴库"),
    "Georgia": capital("第比利斯"),
    "Philippines": capital("马尼拉"),
    "Malaysia": capital("吉隆坡", {
      statusNoteZh: "吉隆坡为国家首都，布城为联邦行政中心。",
      capitals: [
        { zh: "吉隆坡", en: "Kuala Lumpur", roleZh: "国家首都", lon: 101.6869, lat: 3.139 },
        { zh: "布城", en: "Putrajaya", roleZh: "联邦行政中心", lon: 101.6964, lat: 2.9264 }
      ]
    }),
    "Brunei": capital("斯里巴加湾市"),
    "Slovenia": capital("卢布尔雅那"),
    "Finland": capital("赫尔辛基"),
    "Slovakia": capital("布拉迪斯拉发"),
    "Czechia": capital("布拉格"),
    "Eritrea": capital("阿斯马拉"),
    "Japan": capital("东京"),
    "Paraguay": capital("亚松森"),
    "Yemen": capital("萨那", {
      capitalEn: "Sana'a",
      capitalLon: 44.2075,
      capitalLat: 15.3694,
      statusNoteZh: "萨那为法定首都；持续冲突下部分政府机构在亚丁办公。"
    }),
    "Saudi Arabia": capital("利雅得"),
    "Antarctica": capital(null, {
      capitalEn: null,
      entityTypeZh: "洲",
      statusNoteZh: "南极洲不是主权国家，不设首都。"
    }),
    "Northern Cyprus": capital("北尼科西亚", {
      capitalEn: "North Nicosia",
      capitalLon: 33.363,
      capitalLat: 35.1856,
      entityTypeZh: "有限承认地区",
      statusNoteZh: "仅获有限国际承认；本标注不代表对相关争议的立场。"
    }),
    "Cyprus": capital("尼科西亚"),
    "Morocco": capital("拉巴特"),
    "Egypt": capital("开罗"),
    "Libya": capital("的黎波里", { capitalEn: "Tripoli" }),
    "Ethiopia": capital("亚的斯亚贝巴"),
    "Djibouti": capital("吉布提市"),
    "Somaliland": capital("哈尔格萨", {
      capitalEn: "Hargeisa",
      capitalLon: 44.064,
      capitalLat: 9.56,
      entityTypeZh: "有限承认地区",
      statusNoteZh: "自行治理但未获广泛国际承认；本标注不代表对相关争议的立场。"
    }),
    "Uganda": capital("坎帕拉"),
    "Rwanda": capital("基加利"),
    "Bosnia and Herzegovina": capital("萨拉热窝"),
    "North Macedonia": capital("斯科普里"),
    "Republic of Serbia": capital("贝尔格莱德"),
    "Montenegro": capital("波德戈里察"),
    "Kosovo": capital("普里什蒂纳", {
      capitalEn: "Pristina",
      capitalLon: 21.1655,
      capitalLat: 42.6629,
      flag: "🇽🇰",
      entityTypeZh: "有限承认地区",
      statusNoteZh: "其地位与承认范围存在争议；本标注不代表对相关争议的立场。"
    }),
    "Trinidad and Tobago": capital("西班牙港"),
    "South Sudan": capital("朱巴", {
      capitalEn: "Juba",
      capitalLon: 31.5825,
      capitalLat: 4.8517
    })
  };
})();
