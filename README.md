# 地球视野 · Earth Vision

**中文** | [English](README.en.md)

浏览器端、可离线运行的交互地球与等积平面地图。用来日常查地理位置、比较距离、看昼夜和各地时间。两种界面：太空实景（Space）与立体沙盘（Relief）。仓库：[Dfkaiai/earth-vision](https://github.com/Dfkaiai/earth-vision)。

![太空实景 · 三维地球](docs/screenshots/space-globe.jpg)

| 立体沙盘 · 三维地球 | 手机 |
| --- | --- |
| ![立体沙盘](docs/screenshots/relief-globe.jpg) | ![手机](docs/screenshots/phone.jpg) |

## 使用

直接双击打开 `index.html`（file:// 可用，不需要联网），或运行本机预览后访问 http://127.0.0.1:5174/：

    python3 -m http.server 5174 --bind 127.0.0.1

需要支持 WebGL 的现代浏览器。运行时不需要账号、API Key、npm 安装或远程资源。

## 功能

- **中英两个版本。** 右上角按钮在中文版和英文版之间切换，界面、地名、国家资料和搜索结果一起变，位置和选区保留。首次打开按浏览器语言选择；分享时可在网址后加 `?lang=en` 或 `?lang=zh` 指定。
- **两种界面，原地切换。** 右上角视图选择器在太空实景与立体沙盘、三维地球与等积平面之间切换，不刷新页面，位置、选区、缩放和图层都保留。太空实景用真实卫星影像、大气、海面反光、城市灯光和随太阳方向变化的立体地形；立体沙盘用极光翡翠配色（翡翠绿、琥珀金、冰白、靛紫海洋）和夸张的地形起伏，像一座发光的地形模型。
- **等积平面。** 平面模式使用 Equal Earth 等积投影；底图、点选反算、标注、测距和轮廓共用同一组投影公式。
- **悬停预览、点击固定。** 指向陆地时黄色描边和底部资料卡同步更新；点击或触摸固定选择，离开陆地回到已固定的对象。资料卡显示国旗、名称（中文版附英文名）、首都或行政中心、所属、位置、坐标和简介。
- **实时日照联动。** 移动指针、拖动地球或拖动日照时间时，顶部读数实时显示指针处的当地太阳时、太阳高度、昼长和日出日落；底部日照色带按所在纬度重画昼夜段；地图上画出晨线、昏线和太阳直射点。
- **世界时钟。** 北京、纽约、伦敦、洛杉矶、德黑兰的时区时间，夏令时由浏览器时区库自动处理，跟随日照时间预览一起变化；点城市可飞过去。
- **搜索。** 按 `/` 打开居中搜索面板，支持国家、地区、首都的中文、英文和别名；命中首都时直接飞到首都。
- **工具。** 图层与标注开关、两点大圆测距、图集快速前往、缩放滑杆、北向朝上。
- **快捷键。** `/` 搜索、方向键平移、`+` `-` 缩放、`T` 主题、`G` 投影、`L` 图层、`M` 测距、`Esc` 关闭。
- **手机与触控。** 资料卡变成可收起的底部卡片；支持点按选择、双击靠近、双指缩放和拖动。

## 目录

    index.html              页面结构
    assets/studio.js        渲染（WebGL 地球 / Equal Earth）、标注、交互、日照与时钟
    assets/studio.css       界面与两种主题
    assets/i18n.js          中英文界面文字与语言切换
    assets/search.js        搜索索引与结果面板
    assets/world-countries.js  国家几何（Natural Earth）
    assets/country-meta.js     中英文名称、首都、所在地区与说明
    assets/map-policy.js       地图显示规则（台湾省等）
    assets/geography-labels.js 海域、海峡、岛屿、地形、河湖标注
    assets/earth-textures.js   内嵌地表、夜景、云层影像（太空实景）
    assets/atlas-texture.js    内嵌 Natural Earth I 底图（立体沙盘）
    assets/relief-texture.js   内嵌 Natural Earth 灰度晕渲（两种界面的立体地形）
    scripts/check.cjs          静态检查（资源、脚本、数据、边界）
    scripts/browser-check.cjs  可选的浏览器验收（file://、四种视图、台湾省规则、搜索、手势、触控）

## 开发与检查

静态检查需 Node.js 24：

    node scripts/check.cjs

浏览器验收是可选的，需要先安装 Playwright（也可以用 `CHROME_PATH` 指向本机 Chrome）：

    npm i -D playwright
    npx playwright install chromium
    node scripts/browser-check.cjs --shots ./check-shots

重新打包纹理：`node scripts/pack-textures.cjs`。

## 数据、隐私与边界

- 页面不上传搜索或视野数据；localStorage 只记住语言、主题、投影和图层开关。
- 影像和云层不是实时天气。日照按本机时间计算太阳直射点，太阳时按经度计算并计入均时差，日出日落按太阳上沿 −0.833° 估算，未计地形。
- 共收录 245 个国家和地区，包括新加坡、马尔代夫、马耳他等小国；许多更小的岛屿没有轮廓。
- 边界参照中国公布的地图表示规范，采用 Natural Earth 的中国视角公开数据（公共领域），由 `scripts/build-borders.cjs` 生成。这不是官方标准地图，没有审图号；在中国境内公开登载地图，仍须依《地图管理条例》办理审核。断续线共 10 段，其中台湾岛以东一段取自 `@surbowl/world-geo-json-zh`（Unlicense）。
- 概略边界、小岛、沿海及首都命中有精度差异，不用于导航、测绘或官方边界判断。
- 显示规则：台湾显示为"台湾省 / Taiwan Province"，台北为省级行政中心，与中国联动高亮；规则在 `assets/map-policy.js`。这是应用行为说明，不是对上游数据或法律地位的鉴定。

## 许可与贡献

原创代码采用 MIT。[第三方说明](THIRD_PARTY_NOTICES.md) 分别列明 CC BY 4.0 纹理、公共领域 Natural Earth 边界与底图、MIT 图标；不要统称所有素材为原创或全部 MIT。见 [贡献指南](CONTRIBUTING.md)、[安全说明](SECURITY.md)、[验证记录](docs/VERIFICATION.md)、[更新记录](CHANGELOG.md)。
