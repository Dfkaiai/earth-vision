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
      capitalEn: "Laayoune",
      capitalLon: -13.2033,
      capitalLat: 27.1536,
      entityTypeZh: "争议地区", entityTypeEn: "Disputed territory",
      capitalLabelZh: "主要城市",
      capitalLabelEn: "Main city",
      statusNoteZh: "联合国列为非自治领土，最终地位未定；阿尤恩为最大城市。", statusNoteEn: "Listed by the UN as a non-self-governing territory; its final status is undecided. Laayoune is the largest city."
    }),
    "Canada": capital("渥太华"),
    "United States of America": capital("华盛顿", { capitalEn: "Washington, D.C." }),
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
      entityTypeZh: "海外领地（主权有争议）", entityTypeEn: "Overseas territory (sovereignty disputed)",
      capitalLabelZh: "首府",
      statusNoteZh: "现由英国实际管辖，阿根廷主张主权；本标注不代表对主权争议的立场。", statusNoteEn: "Administered by the United Kingdom and claimed by Argentina. This label takes no position on the dispute."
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
      entityTypeZh: "自治地区", entityTypeEn: "Autonomous territory",
      sovereignZh: "丹麦",
      sovereignEn: "Denmark",
      capitalLabelZh: "首府",
      statusNoteZh: "丹麦王国内的自治地区。", statusNoteEn: "A self-governing territory within the Kingdom of Denmark."
    }),
    "French Southern and Antarctic Lands": capital("法兰西港", {
      capitalEn: "Port-aux-Français",
      capitalLon: 70.2167,
      capitalLat: -49.35,
      entityTypeZh: "海外领地", entityTypeEn: "Overseas territory",
      sovereignZh: "法国",
      sovereignEn: "France",
      capitalLabelZh: "行政驻地",
      capitalLabelEn: "Administrative base",
      statusNoteZh: "法国海外领地；法兰西港为主要行政驻地。", statusNoteEn: "A French overseas territory; Port-aux-Français is the main base."
    }),
    "East Timor": capital("帝力"),
    "South Africa": capital("比勒陀利亚", {
      capitalEn: "Pretoria",
      capitalLon: 28.2293,
      capitalLat: -25.7479,
      statusNoteZh: "南非按国家职能设有三个首都。", statusNoteEn: "South Africa divides its capital functions among three cities.",
      capitals: [
        { zh: "比勒陀利亚", en: "Pretoria", roleZh: "行政首都", roleEn: "Administrative capital", lon: 28.2293, lat: -25.7479 },
        { zh: "开普敦", en: "Cape Town", roleZh: "立法首都", roleEn: "Legislative capital", lon: 18.4241, lat: -33.9249 },
        { zh: "布隆方丹", en: "Bloemfontein", roleZh: "司法首都", roleEn: "Judicial capital", lon: 26.1596, lat: -29.0852 }
      ]
    }),
    "Lesotho": capital("马塞卢"),
    "Mexico": capital("墨西哥城", { capitalEn: "Mexico City" }),
    "Uruguay": capital("蒙得维的亚"),
    "Brazil": capital("巴西利亚", { capitalEn: "Brasília" }),
    "Bolivia": capital("苏克雷", {
      capitalEn: "Sucre",
      capitalLon: -65.2619,
      capitalLat: -19.0196,
      statusNoteZh: "苏克雷为宪法首都，拉巴斯为政府所在地。", statusNoteEn: "Sucre is the constitutional capital; La Paz is the seat of government.",
      capitals: [
        { zh: "苏克雷", en: "Sucre", roleZh: "宪法首都", roleEn: "Constitutional capital", lon: -65.2619, lat: -19.0196 },
        { zh: "拉巴斯", en: "La Paz", roleZh: "政府所在地", roleEn: "Seat of government", lon: -68.1193, lat: -16.4897 }
      ]
    }),
    "Peru": capital("利马"),
    "Colombia": capital("波哥大"),
    "Panama": capital("巴拿马城"),
    "Costa Rica": capital("圣何塞", { capitalEn: "San José" }),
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
      entityTypeZh: "海外领地", entityTypeEn: "Overseas territory",
      sovereignZh: "美国",
      sovereignEn: "United States",
      capitalLabelZh: "首府",
      statusNoteZh: "美国的自由邦，属于未并入领土，不是美国的一个州。", statusNoteEn: "A US commonwealth and unincorporated territory; it is not a US state."
    }),
    "Jamaica": capital("金斯敦"),
    "Cuba": capital("哈瓦那"),
    "Zimbabwe": capital("哈拉雷"),
    "Botswana": capital("哈博罗内"),
    "Namibia": capital("温得和克"),
    "Senegal": capital("达喀尔"),
    "Mali": capital("巴马科"),
    "Mauritania": capital("努瓦克肖特"),
    "Benin": capital("波多诺伏", { statusNoteZh: "波多诺伏为法定首都，政府多数机构设在科托努。", statusNoteEn: "Porto-Novo is the official capital; most government bodies are in Cotonou." }),
    "Niger": capital("尼亚美"),
    "Nigeria": capital("阿布贾"),
    "Cameroon": capital("雅温得", { capitalEn: "Yaoundé" }),
    "Togo": capital("洛美", { capitalEn: "Lomé" }),
    "Ghana": capital("阿克拉"),
    "Ivory Coast": capital("亚穆苏克罗", {
      capitalEn: "Yamoussoukro",
      capitalLon: -5.2893,
      capitalLat: 6.8276,
      statusNoteZh: "亚穆苏克罗为首都；阿比让仍承担重要行政与经济职能。", statusNoteEn: "Yamoussoukro is the capital; Abidjan keeps major administrative and economic functions.",
      capitals: [
        { zh: "亚穆苏克罗", en: "Yamoussoukro", roleZh: "首都", roleEn: "Capital", lon: -5.2893, lat: 6.8276 },
        { zh: "阿比让", en: "Abidjan", roleZh: "主要行政与经济中心", roleEn: "Main administrative and economic centre", lon: -4.0083, lat: 5.36 }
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
      statusNoteZh: "2026 年 1 月正式由马拉博迁都至拉帕斯，也称“和平城”。", statusNoteEn: "The capital officially moved from Malabo to Ciudad de la Paz in January 2026."
    }),
    "Zambia": capital("卢萨卡"),
    "Malawi": capital("利隆圭"),
    "Mozambique": capital("马普托"),
    "eSwatini": capital("姆巴巴内", {
      statusNoteZh: "姆巴巴内为行政首都，洛班巴为王室与立法首都。", statusNoteEn: "Mbabane is the administrative capital; Lobamba is the royal and legislative capital.",
      capitals: [
        { zh: "姆巴巴内", en: "Mbabane", roleZh: "行政首都", roleEn: "Administrative capital", lon: 31.1333, lat: -26.3167 },
        { zh: "洛班巴", en: "Lobamba", roleZh: "王室与立法首都", roleEn: "Royal and legislative capital", lon: 31.2064, lat: -26.4465 }
      ]
    }),
    "Angola": capital("罗安达"),
    "Burundi": capital("基特加", {
      capitalEn: "Gitega",
      capitalLon: 29.9246,
      capitalLat: -3.4264,
      statusNoteZh: "基特加为政治首都，布琼布拉为经济首都。", statusNoteEn: "Gitega is the political capital; Bujumbura is the economic capital.",
      capitals: [
        { zh: "基特加", en: "Gitega", roleZh: "政治首都", roleEn: "Political capital", lon: 29.9246, lat: -3.4264 },
        { zh: "布琼布拉", en: "Bujumbura", roleZh: "经济首都", roleEn: "Economic capital", lon: 29.3611, lat: -3.3822 }
      ]
    }),
    "Israel": capital("耶路撒冷", {
      entityTypeZh: "国家", entityTypeEn: "Country",
      statusNoteZh: "耶路撒冷的地位存在国际争议；本标注不代表对相关主张的立场。", statusNoteEn: "The status of Jerusalem is disputed internationally. This label takes no position on the competing claims."
    }),
    "Lebanon": capital("贝鲁特"),
    "Madagascar": capital("塔那那利佛"),
    "Palestine": capital("东耶路撒冷", {
      capitalEn: "East Jerusalem",
      capitalLon: 35.23,
      capitalLat: 31.78,
      entityTypeZh: "联合国观察员国", entityTypeEn: "UN observer state",
      statusNoteZh: "东耶路撒冷为其宣称首都，拉姆安拉为主要行政中心；本标注不代表对相关争议的立场。", statusNoteEn: "East Jerusalem is the proclaimed capital; Ramallah is the main administrative centre. No position is taken on the dispute.",
      capitals: [
        { zh: "东耶路撒冷", en: "East Jerusalem", roleZh: "宣称首都", roleEn: "Proclaimed capital", lon: 35.23, lat: 31.78 },
        { zh: "拉姆安拉", en: "Ramallah", roleZh: "主要行政中心", roleEn: "Main administrative centre", lon: 35.2062, lat: 31.9038 }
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
    "Myanmar": capital("内比都", { capitalEn: "Naypyidaw" }),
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
    "Moldova": capital("基希讷乌", { capitalEn: "Chișinău" }),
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
      statusNoteZh: "阿姆斯特丹为宪法首都，政府与议会所在地为海牙。", statusNoteEn: "Amsterdam is the constitutional capital; the government and parliament sit in The Hague.",
      capitals: [
        { zh: "阿姆斯特丹", en: "Amsterdam", roleZh: "宪法首都", roleEn: "Constitutional capital", lon: 4.9041, lat: 52.3676 },
        { zh: "海牙", en: "The Hague", roleZh: "政府与议会所在地", roleEn: "Seat of government and parliament", lon: 4.3007, lat: 52.0705 }
      ]
    }),
    "Portugal": capital("里斯本"),
    "Spain": capital("马德里"),
    "Ireland": capital("都柏林"),
    "New Caledonia": capital("努美阿", {
      capitalEn: "Nouméa",
      capitalLon: 166.458,
      capitalLat: -22.2758,
      entityTypeZh: "特殊地位地区", entityTypeEn: "Special-status territory",
      sovereignZh: "法国",
      sovereignEn: "France",
      capitalLabelZh: "首府",
      statusNoteZh: "法国具有特殊地位的海外地区。", statusNoteEn: "A French overseas territory with its own special status."
    }),
    "Solomon Islands": capital("霍尼亚拉"),
    "New Zealand": capital("惠灵顿"),
    "Australia": capital("堪培拉"),
    "Sri Lanka": capital("科伦坡", {
      statusNoteZh: "科伦坡承担行政与商业职能，斯里贾亚瓦德纳普拉科特为立法首都。", statusNoteEn: "Colombo has executive and commercial functions; Sri Jayawardenepura Kotte is the legislative capital.",
      capitals: [
        { zh: "科伦坡", en: "Colombo", roleZh: "行政与商业中心", roleEn: "Executive and commercial centre", lon: 79.8578, lat: 6.932 },
        { zh: "斯里贾亚瓦德纳普拉科特", en: "Sri Jayawardenepura Kotte", roleZh: "立法首都", roleEn: "Legislative capital", lon: 79.8878, lat: 6.9108 }
      ]
    }),
    "China": capital("北京"),
    "Taiwan": capital("台北", {
      capitalEn: "Taipei",
      flag: "🇨🇳",
      entityTypeZh: "省级行政单位", entityTypeEn: "Province-level administrative unit",
      statusNoteZh: "台湾省按省级行政单位表示；台北市为省级行政中心。", statusNoteEn: "Shown as a province-level administrative unit; Taipei is the provincial administrative centre.",
      capitalLabelZh: "省级行政中心",
      capitalLabelEn: "Provincial administrative centre",
      aliases: ["台湾省", "台湾", "中国台湾"]
    }),
    "Italy": capital("罗马"),
    "Denmark": capital("哥本哈根"),
    "United Kingdom": capital("伦敦"),
    "Iceland": capital("雷克雅未克", { capitalEn: "Reykjavík" }),
    "Azerbaijan": capital("巴库"),
    "Georgia": capital("第比利斯"),
    "Philippines": capital("马尼拉"),
    "Malaysia": capital("吉隆坡", {
      statusNoteZh: "吉隆坡为国家首都，布城为联邦行政中心。", statusNoteEn: "Kuala Lumpur is the national capital; Putrajaya is the federal administrative centre.",
      capitals: [
        { zh: "吉隆坡", en: "Kuala Lumpur", roleZh: "国家首都", roleEn: "National capital", lon: 101.6869, lat: 3.139 },
        { zh: "布城", en: "Putrajaya", roleZh: "联邦行政中心", roleEn: "Federal administrative centre", lon: 101.6964, lat: 2.9264 }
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
      statusNoteZh: "萨那为法定首都；持续冲突下部分政府机构在亚丁办公。", statusNoteEn: "Sana'a is the constitutional capital; some government bodies work from Aden because of the conflict."
    }),
    "Saudi Arabia": capital("利雅得"),
    "Antarctica": capital(null, {
      capitalEn: null,
      entityTypeZh: "洲", entityTypeEn: "Continent",
      statusNoteZh: "南极洲不是主权国家，不设首都。", statusNoteEn: "Antarctica is not a sovereign state and has no capital."
    }),
    "Cyprus": capital("尼科西亚"),
    "Morocco": capital("拉巴特"),
    "Egypt": capital("开罗"),
    "Libya": capital("的黎波里", { capitalEn: "Tripoli" }),
    "Ethiopia": capital("亚的斯亚贝巴"),
    "Djibouti": capital("吉布提市"),
    "Uganda": capital("坎帕拉"),
    "Rwanda": capital("基加利"),
    "Bosnia and Herzegovina": capital("萨拉热窝"),
    "North Macedonia": capital("斯科普里"),
    "Republic of Serbia": capital("贝尔格莱德"),
    "Montenegro": capital("波德戈里察"),
    "Trinidad and Tobago": capital("西班牙港"),
    "South Sudan": capital("朱巴", {
      capitalEn: "Juba",
      capitalLon: 31.5825,
      capitalLat: 4.8517
    }),
    /* small states and territories */
    "Singapore": capital("新加坡"),
    "Bahrain": capital("麦纳麦"),
    "Maldives": capital("马累"),
    "Malta": capital("瓦莱塔"),
    "Monaco": capital("摩纳哥城"),
    "Liechtenstein": capital("瓦杜兹"),
    "San Marino": capital("圣马力诺"),
    "Andorra": capital("安道尔城"),
    "Vatican": capital("梵蒂冈城", { displayEn: "Vatican City", aliases: ["Holy See", "教廷"] }),
    "Seychelles": capital("维多利亚"),
    "Mauritius": capital("路易港"),
    "Comoros": capital("莫罗尼"),
    "São Tomé and Príncipe": capital("圣多美"),
    "Cabo Verde": capital("普拉亚", { aliases: ["Cape Verde"] }),
    "Grenada": capital("圣乔治"),
    "Saint Vincent and the Grenadines": capital("金斯敦", { displayEn: "St Vincent & the Grenadines", aliases: ["Saint Vincent"] }),
    "Barbados": capital("布里奇敦"),
    "Saint Lucia": capital("卡斯特里"),
    "Dominica": capital("罗索"),
    "Antigua and Barbuda": capital("圣约翰"),
    "Saint Kitts and Nevis": capital("巴斯特尔"),
    "Kiribati": capital("塔拉瓦"),
    "Marshall Islands": capital("马朱罗"),
    "Federated States of Micronesia": capital("帕利基尔", { displayEn: "Micronesia" }),
    "Palau": capital("恩吉鲁穆德", { statusNoteZh: "首都恩吉鲁穆德位于梅莱凯奥克州，最大城市是科罗尔。", statusNoteEn: "Ngerulmud, in Melekeok State, is the capital; Koror is the largest town." }),
    "Nauru": capital("亚伦", { statusNoteZh: "瑙鲁没有正式首都，政府设在亚伦区。", statusNoteEn: "Nauru has no official capital; the government sits in Yaren District." }),
    "Tonga": capital("努库阿洛法"),
    "Samoa": capital("阿皮亚"),
    "Tuvalu": capital("富纳富提"),
    "Cook Islands": capital("阿瓦鲁阿", { entityTypeZh: "自由联合国家", entityTypeEn: "State in free association with New Zealand", statusNoteZh: "与新西兰自由联合的自治国家。", statusNoteEn: "A self-governing state in free association with New Zealand." }),
    "Niue": capital("阿洛菲", { entityTypeZh: "自由联合国家", entityTypeEn: "State in free association with New Zealand", statusNoteZh: "与新西兰自由联合的自治国家。", statusNoteEn: "A self-governing state in free association with New Zealand." }),
    "Hong Kong": capital(null, { entityTypeZh: "特别行政区", entityTypeEn: "Special administrative region", statusNoteZh: "中华人民共和国香港特别行政区。", statusNoteEn: "Hong Kong Special Administrative Region of the People's Republic of China.", aliases: ["香港特别行政区", "HKSAR"] }),
    "Macao": capital(null, { entityTypeZh: "特别行政区", entityTypeEn: "Special administrative region", statusNoteZh: "中华人民共和国澳门特别行政区。", statusNoteEn: "Macao Special Administrative Region of the People's Republic of China.", aliases: ["Macau", "澳门特别行政区"] }),
    "Kashmir": capital(null, { entityTypeZh: "争议地区", entityTypeEn: "Disputed territory", statusNoteZh: "印度和巴基斯坦的争议地区，虚线为印巴停火线；本标注不代表对争议的立场。", statusNoteEn: "Disputed between India and Pakistan; the dashed line is the ceasefire line. No position is taken on the dispute." }),
    "Gibraltar": capital("直布罗陀", { entityTypeZh: "海外领地（主权有争议）", entityTypeEn: "Overseas territory (sovereignty disputed)", capitalLabelZh: "首府", capitalLabelEn: "Capital", statusNoteZh: "现由英国管辖，西班牙主张主权；本标注不代表对争议的立场。", statusNoteEn: "Administered by the United Kingdom and claimed by Spain. No position is taken on the dispute." }),
    "Akrotiri and Dhekelia": capital(null, { entityTypeZh: "海外领地", entityTypeEn: "Overseas territory", sovereignZh: "英国", sovereignEn: "United Kingdom", statusNoteZh: "英国在塞浦路斯岛上的两处军事基地区。", statusNoteEn: "Two British military base areas on the island of Cyprus." }),
    "Bir Tawil": capital(null, { entityTypeZh: "无国家主张的地区", entityTypeEn: "Area claimed by no country", statusNoteZh: "埃及和苏丹之间的无人区，两国都没有提出主张。", statusNoteEn: "An uninhabited area between Egypt and Sudan that neither country claims." }),
    "Saint Martin": capital("马里戈特", { entityTypeZh: "海外领地", entityTypeEn: "Overseas territory", capitalLabelZh: "首府", capitalLabelEn: "Capital", sovereignZh: "法国", sovereignEn: "France" }),
    "Sint Maarten": capital("菲利普斯堡", { entityTypeZh: "自治地区", entityTypeEn: "Autonomous territory", capitalLabelZh: "首府", capitalLabelEn: "Capital", sovereignZh: "荷兰", sovereignEn: "Netherlands" }),
    "Saint Barthélemy": capital("古斯塔维亚", { entityTypeZh: "海外领地", entityTypeEn: "Overseas territory", capitalLabelZh: "首府", capitalLabelEn: "Capital", sovereignZh: "法国", sovereignEn: "France" }),
    "Curaçao": capital("威廉斯塔德", { entityTypeZh: "自治地区", entityTypeEn: "Autonomous territory", capitalLabelZh: "首府", capitalLabelEn: "Capital", sovereignZh: "荷兰", sovereignEn: "Netherlands" }),
    "Aruba": capital("奥拉涅斯塔德", { entityTypeZh: "自治地区", entityTypeEn: "Autonomous territory", capitalLabelZh: "首府", capitalLabelEn: "Capital", sovereignZh: "荷兰", sovereignEn: "Netherlands" }),
    "Turks and Caicos Islands": capital("科伯恩城", { entityTypeZh: "海外领地", entityTypeEn: "Overseas territory", capitalLabelZh: "首府", capitalLabelEn: "Capital", sovereignZh: "英国", sovereignEn: "United Kingdom" }),
    "Montserrat": capital("布莱兹", { entityTypeZh: "海外领地", entityTypeEn: "Overseas territory", capitalLabelZh: "首府", capitalLabelEn: "Capital", sovereignZh: "英国", sovereignEn: "United Kingdom", statusNoteZh: "原首府普利茅斯毁于火山喷发，政府现设在布莱兹。", statusNoteEn: "The former capital, Plymouth, was destroyed by a volcano; the government now works from Brades." }),
    "Anguilla": capital("瓦利", { entityTypeZh: "海外领地", entityTypeEn: "Overseas territory", capitalLabelZh: "首府", capitalLabelEn: "Capital", sovereignZh: "英国", sovereignEn: "United Kingdom" }),
    "British Virgin Islands": capital("罗德城", { entityTypeZh: "海外领地", entityTypeEn: "Overseas territory", capitalLabelZh: "首府", capitalLabelEn: "Capital", sovereignZh: "英国", sovereignEn: "United Kingdom" }),
    "Cayman Islands": capital("乔治敦", { entityTypeZh: "海外领地", entityTypeEn: "Overseas territory", capitalLabelZh: "首府", capitalLabelEn: "Capital", sovereignZh: "英国", sovereignEn: "United Kingdom" }),
    "United States Virgin Islands": capital("夏洛特阿马利亚", { entityTypeZh: "海外领地", entityTypeEn: "Overseas territory", capitalLabelZh: "首府", capitalLabelEn: "Capital", sovereignZh: "美国", sovereignEn: "United States", displayEn: "US Virgin Islands" }),
    "Saint Pierre and Miquelon": capital("圣皮埃尔", { entityTypeZh: "海外领地", entityTypeEn: "Overseas territory", capitalLabelZh: "首府", capitalLabelEn: "Capital", sovereignZh: "法国", sovereignEn: "France" }),
    "Bermuda": capital("哈密尔顿", { entityTypeZh: "海外领地", entityTypeEn: "Overseas territory", capitalLabelZh: "首府", capitalLabelEn: "Capital", sovereignZh: "英国", sovereignEn: "United Kingdom" }),
    "Jersey": capital("圣赫利尔", { entityTypeZh: "英国皇家属地", entityTypeEn: "British Crown Dependency", capitalLabelZh: "首府", capitalLabelEn: "Capital", statusNoteZh: "自治的英国皇家属地，不属于联合王国本土。", statusNoteEn: "A self-governing Crown Dependency, not part of the United Kingdom itself." }),
    "Guernsey": capital("圣彼得港", { entityTypeZh: "英国皇家属地", entityTypeEn: "British Crown Dependency", capitalLabelZh: "首府", capitalLabelEn: "Capital", statusNoteZh: "自治的英国皇家属地，不属于联合王国本土。", statusNoteEn: "A self-governing Crown Dependency, not part of the United Kingdom itself." }),
    "Isle of Man": capital("道格拉斯", { entityTypeZh: "英国皇家属地", entityTypeEn: "British Crown Dependency", capitalLabelZh: "首府", capitalLabelEn: "Capital", statusNoteZh: "自治的英国皇家属地，不属于联合王国本土。", statusNoteEn: "A self-governing Crown Dependency, not part of the United Kingdom itself." }),
    "Åland Islands": capital("玛丽港", { entityTypeZh: "自治地区", entityTypeEn: "Autonomous territory", capitalLabelZh: "首府", capitalLabelEn: "Capital", sovereignZh: "芬兰", sovereignEn: "Finland" }),
    "Faroe Islands": capital("托尔斯港", { entityTypeZh: "自治地区", entityTypeEn: "Autonomous territory", capitalLabelZh: "首府", capitalLabelEn: "Capital", sovereignZh: "丹麦", sovereignEn: "Denmark" }),
    "Saint Helena": capital("詹姆斯敦", { entityTypeZh: "海外领地", entityTypeEn: "Overseas territory", capitalLabelZh: "首府", capitalLabelEn: "Capital", sovereignZh: "英国", sovereignEn: "United Kingdom", displayEn: "Saint Helena, Ascension & Tristan da Cunha", aliases: ["Ascension", "Tristan da Cunha", "阿森松", "特里斯坦-达库尼亚"], statusNoteZh: "全称为圣赫勒拿、阿森松和特里斯坦-达库尼亚。", statusNoteEn: "Full name: Saint Helena, Ascension and Tristan da Cunha." }),
    "South Georgia and the Islands": capital(null, { entityTypeZh: "海外领地（主权有争议）", entityTypeEn: "Overseas territory (sovereignty disputed)", statusNoteZh: "现由英国管辖，阿根廷主张主权；本标注不代表对争议的立场。", statusNoteEn: "Administered by the United Kingdom and claimed by Argentina. No position is taken on the dispute.", displayEn: "South Georgia & South Sandwich Islands" }),
    "British Indian Ocean Territory": capital(null, { entityTypeZh: "海外领地（主权有争议）", entityTypeEn: "Overseas territory (sovereignty disputed)", statusNoteZh: "现由英国管辖，毛里求斯主张主权；本标注不代表对争议的立场。", statusNoteEn: "Administered by the United Kingdom and claimed by Mauritius. No position is taken on the dispute.", displayEn: "Chagos Archipelago (BIOT)", aliases: ["Chagos", "查戈斯"] }),
    "Indian Ocean Territories": capital(null, { entityTypeZh: "海外领地", entityTypeEn: "Overseas territory", sovereignZh: "澳大利亚", sovereignEn: "Australia", displayEn: "Christmas & Cocos Islands", aliases: ["Christmas Island", "Cocos Islands"] }),
    "Heard Island and McDonald Islands": capital(null, { entityTypeZh: "海外领地", entityTypeEn: "Overseas territory", sovereignZh: "澳大利亚", sovereignEn: "Australia" }),
    "Norfolk Island": capital("金斯敦", { entityTypeZh: "海外领地", entityTypeEn: "Overseas territory", capitalLabelZh: "首府", capitalLabelEn: "Capital", sovereignZh: "澳大利亚", sovereignEn: "Australia" }),
    "Coral Sea Islands": capital(null, { entityTypeZh: "海外领地", entityTypeEn: "Overseas territory", sovereignZh: "澳大利亚", sovereignEn: "Australia" }),
    "Ashmore and Cartier Islands": capital(null, { entityTypeZh: "海外领地", entityTypeEn: "Overseas territory", sovereignZh: "澳大利亚", sovereignEn: "Australia" }),
    "French Polynesia": capital("帕皮提", { entityTypeZh: "海外领地", entityTypeEn: "Overseas territory", capitalLabelZh: "首府", capitalLabelEn: "Capital", sovereignZh: "法国", sovereignEn: "France" }),
    "Wallis and Futuna": capital("马塔乌图", { entityTypeZh: "海外领地", entityTypeEn: "Overseas territory", capitalLabelZh: "首府", capitalLabelEn: "Capital", sovereignZh: "法国", sovereignEn: "France" }),
    "Pitcairn Islands": capital("亚当斯敦", { entityTypeZh: "海外领地", entityTypeEn: "Overseas territory", capitalLabelZh: "首府", capitalLabelEn: "Capital", sovereignZh: "英国", sovereignEn: "United Kingdom" }),
    "American Samoa": capital("帕果帕果", { entityTypeZh: "海外领地", entityTypeEn: "Overseas territory", capitalLabelZh: "首府", capitalLabelEn: "Capital", sovereignZh: "美国", sovereignEn: "United States" }),
    "Guam": capital("阿加尼亚", { entityTypeZh: "海外领地", entityTypeEn: "Overseas territory", capitalLabelZh: "首府", capitalLabelEn: "Capital", sovereignZh: "美国", sovereignEn: "United States" }),
    "Northern Mariana Islands": capital("塞班", { entityTypeZh: "海外领地", entityTypeEn: "Overseas territory", capitalLabelZh: "首府", capitalLabelEn: "Capital", sovereignZh: "美国", sovereignEn: "United States", aliases: ["塞班岛"] }),
    "United States Minor Outlying Islands": capital(null, { entityTypeZh: "海外领地", entityTypeEn: "Overseas territory", sovereignZh: "美国", sovereignEn: "United States", displayEn: "US Minor Outlying Islands" }),
    "Clipperton Island": capital(null, { entityTypeZh: "海外领地", entityTypeEn: "Overseas territory", sovereignZh: "法国", sovereignEn: "France" })
  };
  /* Region shown in the place card. Broadly the UN M49 groups, with everyday names. */
  const regions = [
    ["东亚", "East Asia", ["China", "Taiwan", "Japan", "North Korea", "South Korea", "Mongolia", "Hong Kong", "Macao"]],
    ["东南亚", "Southeast Asia", ["Indonesia", "East Timor", "Cambodia", "Thailand", "Laos", "Myanmar", "Vietnam", "Philippines", "Malaysia", "Brunei", "Singapore"]],
    ["南亚", "South Asia", ["India", "Bangladesh", "Bhutan", "Nepal", "Pakistan", "Afghanistan", "Sri Lanka", "Maldives", "Kashmir"]],
    ["中亚", "Central Asia", ["Kazakhstan", "Uzbekistan", "Tajikistan", "Kyrgyzstan", "Turkmenistan"]],
    ["西亚", "Western Asia", ["Iran", "Iraq", "Israel", "Lebanon", "Palestine", "Jordan", "United Arab Emirates", "Qatar", "Kuwait", "Oman", "Syria", "Yemen", "Saudi Arabia", "Bahrain"]],
    ["西亚 · 地中海东部", "Western Asia · Eastern Mediterranean", ["Cyprus", "Akrotiri and Dhekelia"]],
    ["南高加索", "South Caucasus", ["Armenia", "Azerbaijan", "Georgia"]],
    ["西亚与东南欧", "Western Asia & Southeast Europe", ["Turkey"]],
    ["欧亚大陆北部", "Northern Eurasia", ["Russia"]],
    ["东欧", "Eastern Europe", ["Belarus", "Ukraine", "Moldova"]],
    ["中欧", "Central Europe", ["Poland", "Hungary", "Slovakia", "Czechia", "Germany", "Austria", "Switzerland", "Slovenia", "Liechtenstein"]],
    ["东南欧", "Southeast Europe", ["Romania", "Bulgaria", "Greece", "Albania", "Croatia", "Bosnia and Herzegovina", "North Macedonia", "Republic of Serbia", "Montenegro"]],
    ["西欧", "Western Europe", ["Luxembourg", "Belgium", "Netherlands", "United Kingdom", "Ireland", "Monaco", "Jersey", "Guernsey", "Isle of Man"]],
    ["西欧及海外地区", "Western Europe & overseas", ["France"]],
    ["南欧", "Southern Europe", ["Portugal", "Spain", "Italy", "Malta", "San Marino", "Andorra", "Vatican", "Gibraltar"]],
    ["北欧", "Northern Europe", ["Norway", "Sweden", "Denmark", "Finland", "Iceland", "Åland Islands", "Faroe Islands"]],
    ["波罗的海沿岸", "Baltic region", ["Lithuania", "Latvia", "Estonia"]],
    ["北非", "North Africa", ["Western Sahara", "Sudan", "Tunisia", "Algeria", "Morocco", "Egypt", "Libya", "Bir Tawil"]],
    ["西非", "West Africa", ["Senegal", "Mali", "Mauritania", "Benin", "Niger", "Nigeria", "Togo", "Ghana", "Ivory Coast", "Guinea", "Guinea-Bissau", "Liberia", "Sierra Leone", "Burkina Faso", "Gambia", "Cabo Verde"]],
    ["中非", "Central Africa", ["Democratic Republic of the Congo", "Chad", "Cameroon", "Central African Republic", "Republic of the Congo", "Gabon", "Equatorial Guinea", "Angola", "São Tomé and Príncipe"]],
    ["东非", "East Africa", ["United Republic of Tanzania", "Somalia", "Kenya", "Burundi", "Eritrea", "Ethiopia", "Djibouti", "Uganda", "Rwanda", "South Sudan"]],
    ["南部非洲", "Southern Africa", ["South Africa", "Lesotho", "Botswana", "Namibia", "eSwatini", "Zimbabwe", "Zambia", "Malawi", "Mozambique"]],
    ["非洲东南 · 印度洋", "Southeast Africa · Indian Ocean", ["Madagascar"]],
    ["北美洲", "North America", ["Canada", "United States of America", "Mexico", "Greenland", "Saint Pierre and Miquelon", "Bermuda"]],
    ["中美洲", "Central America", ["Panama", "Costa Rica", "Nicaragua", "Honduras", "El Salvador", "Guatemala", "Belize"]],
    ["加勒比地区", "Caribbean", ["Haiti", "Dominican Republic", "The Bahamas", "Puerto Rico", "Jamaica", "Cuba", "Trinidad and Tobago", "Grenada", "Saint Vincent and the Grenadines", "Barbados", "Saint Lucia", "Dominica", "Antigua and Barbuda", "Saint Kitts and Nevis", "Saint Martin", "Sint Maarten", "Saint Barthélemy", "Curaçao", "Aruba", "Turks and Caicos Islands", "Montserrat", "Anguilla", "British Virgin Islands", "Cayman Islands", "United States Virgin Islands"]],
    ["南美洲", "South America", ["Argentina", "Chile", "Uruguay", "Brazil", "Bolivia", "Peru", "Colombia", "Venezuela", "Guyana", "Suriname", "Ecuador", "Paraguay"]],
    ["南大西洋", "South Atlantic", ["Falkland Islands", "Saint Helena", "South Georgia and the Islands"]],
    ["大洋洲", "Oceania", ["Australia", "New Zealand", "Norfolk Island", "Coral Sea Islands", "Ashmore and Cartier Islands"]],
    ["大洋洲 · 美拉尼西亚", "Oceania · Melanesia", ["Fiji", "Papua New Guinea", "Vanuatu", "New Caledonia", "Solomon Islands"]],
    ["南印度洋", "Southern Indian Ocean", ["French Southern and Antarctic Lands", "Heard Island and McDonald Islands"]],
    ["东非 · 印度洋", "East Africa · Indian Ocean", ["Seychelles", "Mauritius", "Comoros"]],
    ["大洋洲 · 密克罗尼西亚", "Oceania · Micronesia", ["Kiribati", "Marshall Islands", "Federated States of Micronesia", "Palau", "Nauru", "Guam", "Northern Mariana Islands"]],
    ["大洋洲 · 波利尼西亚", "Oceania · Polynesia", ["Tonga", "Samoa", "Tuvalu", "Cook Islands", "Niue", "French Polynesia", "Wallis and Futuna", "Pitcairn Islands", "American Samoa"]],
    ["印度洋", "Indian Ocean", ["British Indian Ocean Territory", "Indian Ocean Territories"]],
    ["太平洋与加勒比海", "Pacific & Caribbean", ["United States Minor Outlying Islands"]],
    ["东太平洋", "Eastern Pacific", ["Clipperton Island"]],
    ["南极洲", "Antarctica", ["Antarctica"]]
  ];
  for (const [regionZh, regionEn, names] of regions) for (const name of names) Object.assign(window.COUNTRY_META[name], { regionZh, regionEn });

  /* English display names, where the data key is formal, dated or oddly cased. The key stays searchable. */
  const displayNames = {
    "United Republic of Tanzania": "Tanzania", "United States of America": "United States", "Republic of Serbia": "Serbia",
    "Democratic Republic of the Congo": "DR Congo", "eSwatini": "Eswatini", "Turkey": "Türkiye", "Ivory Coast": "Côte d'Ivoire",
    "East Timor": "Timor-Leste", "Falkland Islands": "Falkland Islands (Malvinas)", "Gambia": "The Gambia"
  };
  for (const [name, displayEn] of Object.entries(displayNames)) window.COUNTRY_META[name].displayEn = displayEn;
  const aliases = {
    "United States of America": ["USA", "US", "America"], "United Kingdom": ["UK", "Britain", "Great Britain"], "United Arab Emirates": ["UAE", "阿联酋"],
    "Democratic Republic of the Congo": ["DRC", "Congo-Kinshasa"], "Republic of the Congo": ["Congo-Brazzaville"], "eSwatini": ["Swaziland"], "Myanmar": ["Burma"],
    "Netherlands": ["Holland"], "Czechia": ["Czech Republic"], "North Macedonia": ["Macedonia", "马其顿"], "Falkland Islands": ["Malvinas", "福克兰群岛", "马岛"],
    "Dominican Republic": ["多米尼加"], "North Korea": ["DPRK"], "South Korea": ["Republic of Korea"], "Equatorial Guinea": ["赤几"], "Western Sahara": ["El Aaiún"], "Bosnia and Herzegovina": ["波黑"]
  };
  for (const [name, list] of Object.entries(aliases)) window.COUNTRY_META[name].aliases = [...(window.COUNTRY_META[name].aliases || []), ...list];
})();
