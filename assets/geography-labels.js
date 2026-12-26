/* Place names on the map: [Chinese, English, longitude, latitude].
 * English is null where the island shares its name with a country label that is already on the map.
 * Positions were checked against Natural Earth land, marine and river data (2026-12-25). */
window.GEOGRAPHY_LABELS = {
  waters: [
    ["地中海", "Mediterranean Sea", 18, 36], ["黑海", "Black Sea", 34, 43.3], ["里海", "Caspian Sea", 51, 42], ["咸海", "Aral Sea", 60.6, 46.4],
    ["红海", "Red Sea", 38.5, 20], ["阿拉伯海", "Arabian Sea", 63, 15], ["波斯湾", "Persian Gulf", 51.3, 27.2], ["阿曼湾", "Gulf of Oman", 58.5, 25],
    ["亚丁湾", "Gulf of Aden", 48, 12.6], ["孟加拉湾", "Bay of Bengal", 89, 16], ["安达曼海", "Andaman Sea", 95.8, 10.5], ["南海", "South China Sea", 113, 14],
    ["东海", "East China Sea", 125, 29], ["黄海", "Yellow Sea", 123, 35], ["日本海", "Sea of Japan", 135, 40], ["鄂霍次克海", "Sea of Okhotsk", 150, 54],
    ["白令海", "Bering Sea", 178, 58], ["菲律宾海", "Philippine Sea", 132, 17], ["苏禄海", "Sulu Sea", 120, 8.5], ["苏拉威西海", "Celebes Sea", 122.5, 3.6],
    ["爪哇海", "Java Sea", 110.5, -4.9], ["班达海", "Banda Sea", 127.5, -5.5], ["阿拉弗拉海", "Arafura Sea", 135, -9.5], ["珊瑚海", "Coral Sea", 155, -17],
    ["塔斯曼海", "Tasman Sea", 160, -38], ["挪威海", "Norwegian Sea", 3, 67.5], ["巴伦支海", "Barents Sea", 40, 74], ["波罗的海", "Baltic Sea", 19.3, 57.6],
    ["北海", "North Sea", 3, 56], ["爱尔兰海", "Irish Sea", -4.9, 53.8], ["加勒比海", "Caribbean Sea", -75, 15], ["墨西哥湾", "Gulf of Mexico", -90, 25],
    ["哈得孙湾", "Hudson Bay", -85, 60], ["拉布拉多海", "Labrador Sea", -54, 58], ["几内亚湾", "Gulf of Guinea", 2.5, 2], ["莫桑比克海峡", "Mozambique Channel", 41, -18.5],
    ["威德尔海", "Weddell Sea", -42, -72], ["罗斯海", "Ross Sea", 178, -75]
  ],
  straits: [
    ["直布罗陀海峡", "Strait of Gibraltar", -5.6, 35.95], ["英吉利海峡", "English Channel", -1.5, 50.1], ["丹麦海峡", "Denmark Strait", -27, 67], ["博斯普鲁斯海峡", "Bosporus", 29.07, 41.12],
    ["达达尼尔海峡", "Dardanelles", 26.4, 40.2], ["霍尔木兹海峡", "Strait of Hormuz", 56.4, 26.6], ["曼德海峡", "Bab-el-Mandeb", 43.3, 12.6], ["马六甲海峡", "Strait of Malacca", 100.5, 3.2],
    ["巽他海峡", "Sunda Strait", 105.6, -5.95], ["龙目海峡", "Lombok Strait", 115.8, -8.6], ["望加锡海峡", "Makassar Strait", 118.2, -1.5], ["台湾海峡", "Taiwan Strait", 119.5, 24.3],
    ["对马海峡", "Tsushima Strait", 129.8, 34.2], ["津轻海峡", "Tsugaru Strait", 140.6, 41.5], ["白令海峡", "Bering Strait", -169, 65.8], ["麦哲伦海峡", "Strait of Magellan", -70.8, -53.4],
    ["德雷克海峡", "Drake Passage", -65, -58.5], ["托雷斯海峡", "Torres Strait", 142.2, -9.9], ["奥特朗托海峡", "Strait of Otranto", 19, 40.1], ["墨西拿海峡", "Strait of Messina", 15.6, 38.2]
  ],
  islands: [
    ["格陵兰岛", null, -42, 72], ["斯瓦尔巴群岛", "Svalbard", 17, 78.6], ["亚速尔群岛", "Azores", -28, 38.5],
    ["加那利群岛", "Canary Islands", -15.7, 28.3], ["马达加斯加岛", null, 46.7, -21], ["斯里兰卡岛", null, 81, 7], ["安达曼和尼科巴群岛", "Andaman & Nicobar Islands", 92.9, 11.5],
    ["海南岛", "Hainan", 109.7, 19.2], ["台湾岛", "Taiwan Island", 121, 23.8], ["萨哈林岛（库页岛）", "Sakhalin", 143, 51], ["千岛群岛", "Kuril Islands", 152, 47], ["琉球群岛", "Ryukyu Islands", 128, 26.7],
    ["菲律宾群岛", "Philippine Islands", 122.5, 12], ["加里曼丹岛", "Borneo", 114, 1], ["苏门答腊岛", "Sumatra", 102, -0.5], ["爪哇岛", "Java", 110, -7.4], ["苏拉威西岛", "Sulawesi", 120.5, -2],
    ["新几内亚岛", "New Guinea", 140.5, -5], ["斐济群岛", "Fiji Islands", 178, -17.5], ["夏威夷群岛", "Hawaiian Islands", -157, 20.8], ["新西兰北岛", "North Island", 175.8, -38.7], ["新西兰南岛", "South Island", 170.5, -44],
    ["古巴岛", null, -78.5, 21.7], ["伊斯帕尼奥拉岛", "Hispaniola", -71, 19]
  ],
  /* Islets too small for an outline, drawn as a dot with a name. */
  islets: [
    ["钓鱼岛", "Diaoyu Dao", 123.47, 25.74], ["赤尾屿", "Chiwei Yu", 124.56, 25.92], ["东沙群岛", "Dongsha Qundao", 116.8, 20.7], ["西沙群岛", "Xisha Qundao", 112.0, 16.5],
    ["中沙群岛", "Zhongsha Qundao", 114.5, 15.8], ["黄岩岛", "Huangyan Dao", 117.76, 15.15], ["南沙群岛", "Nansha Qundao", 114.3, 10.2], ["曾母暗沙", "Zengmu Ansha", 112.28, 3.97], ["南千岛群岛（俄占）", "Southern Kuril Islands (Russian-held)", 147.0, 44.4]
  ],
  landforms: [
    ["撒哈拉沙漠", "Sahara", 12, 24], ["青藏高原", "Tibetan Plateau", 88, 34], ["喜马拉雅山脉", "Himalayas", 84.5, 28.6], ["戈壁沙漠", "Gobi Desert", 105, 43], ["阿尔卑斯山脉", "Alps", 10, 46.6],
    ["安第斯山脉", "Andes", -69, -20], ["落基山脉", "Rocky Mountains", -110, 44], ["亚马孙平原", "Amazon Basin", -60, -5], ["刚果盆地", "Congo Basin", 22, -1], ["大分水岭", "Great Dividing Range", 149, -26],
    ["巴塔哥尼亚高原", "Patagonia", -69, -46]
  ],
  bays: [
    ["比斯开湾", "Bay of Biscay", -4.5, 45.2], ["加利福尼亚湾", "Gulf of California", -111.6, 27.5], ["泰国湾", "Gulf of Thailand", 101.3, 10.5], ["卡奔塔利亚湾", "Gulf of Carpentaria", 139, -14],
    ["圣劳伦斯湾", "Gulf of St. Lawrence", -61.8, 48]
  ],
  continents: [
    ["亚洲", "Asia", 88, 46], ["欧洲", "Europe", 20, 52], ["非洲", "Africa", 20, 6], ["北美洲", "North America", -102, 48], ["南美洲", "South America", -60, -15], ["大洋洲", "Oceania", 145, -25], ["南极洲", "Antarctica", 15, -82]
  ],
  rivers: [
    ["尼罗河", "Nile", 32.6, 25.7], ["刚果河", "Congo River", 17.9, -0.4], ["尼日尔河", "Niger River", 3.5, 11.8], ["赞比西河", "Zambezi", 33, -15.7], ["长江", "Yangtze", 112.2, 30.1], ["黄河", "Yellow River", 110.4, 37],
    ["湄公河", "Mekong", 104.7, 17], ["恒河", "Ganges", 87, 25.3], ["印度河", "Indus", 68.9, 27.7], ["鄂毕河", "Ob", 74, 61.2], ["叶尼塞河", "Yenisei", 89.9, 60.8], ["勒拿河", "Lena", 129.7, 61.9],
    ["伏尔加河", "Volga", 47.1, 51.9], ["多瑙河", "Danube", 20.6, 44.9], ["莱茵河", "Rhine", 7.6, 50.3], ["密西西比河", "Mississippi", -90.8, 34.4], ["亚马孙河", "Amazon", -62, -3.9], ["拉普拉塔河", "Río de la Plata", -57.3, -34.9],
    ["墨累河", "Murray", 143.6, -35.3]
  ],
  lakes: [
    ["贝加尔湖", "Lake Baikal", 108, 53.3], ["维多利亚湖", "Lake Victoria", 33, -1], ["坦噶尼喀湖", "Lake Tanganyika", 29.6, -6.2], ["马拉维湖", "Lake Malawi", 34.5, -12], ["北美五大湖", "Great Lakes", -84, 45.5],
    ["的的喀喀湖", "Lake Titicaca", -69.4, -15.8], ["大熊湖", "Great Bear Lake", -121, 66], ["大奴湖", "Great Slave Lake", -114, 61.7], ["乍得湖", "Lake Chad", 14.2, 13.1], ["图尔卡纳湖", "Lake Turkana", 36.1, 3.6]
  ],
  peninsulas: [
    ["阿拉伯半岛", "Arabian Peninsula", 46, 21], ["印度半岛", "Indian Peninsula", 78, 17], ["中南半岛", "Indochinese Peninsula", 102, 16], ["朝鲜半岛", "Korean Peninsula", 127, 38], ["斯堪的纳维亚半岛", "Scandinavian Peninsula", 15.5, 64],
    ["伊比利亚半岛", "Iberian Peninsula", -4, 40.8], ["巴尔干半岛", "Balkan Peninsula", 22, 42.5], ["安纳托利亚半岛", "Anatolia", 34, 39], ["堪察加半岛", "Kamchatka", 159.5, 56], ["阿拉斯加半岛", "Alaska Peninsula", -158, 56.8],
    ["尤卡坦半岛", "Yucatán Peninsula", -89, 20]
  ]
};
