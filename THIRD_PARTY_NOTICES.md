# 第三方来源与许可

项目 MIT 许可仅覆盖原创代码，不替代以下材料的许可。

| 材料 | 来源与许可 | 本项目处理 |
| --- | --- | --- |
| 地表、夜景、云层 JPG 及内嵌 data URL | [Solar System Scope / INOVE](https://www.solarsystemscope.com/textures/)，[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) | 原项目记录于 2026-09-20 下载；保留原始 JPG，转为本地 data URL。作者、许可链接和修改说明随再分发保留，见 assets/textures/ATTRIBUTION.md。 |
| 立体沙盘底图 natural-earth-1.jpg 及 assets/atlas-texture.js | [Natural Earth I with Shaded Relief and Water](https://www.naturalearthdata.com/downloads/50m-raster-data/50m-natural-earth-1/)（NE1_50M_SR_W 2.0.0），[公共领域](https://www.naturalearthdata.com/about/terms-of-use/) | 2026-12-25 下载，由 10800×5400 重采样为 4096×2048 JPEG，转为本地 data URL；颜色在着色器中调整，见 assets/textures/ATTRIBUTION.md。 |
| 地形晕渲 natural-earth-gray-relief.jpg 及 assets/relief-texture.js | [Gray Earth with Shaded Relief and Ocean Bottom](https://www.naturalearthdata.com/downloads/50m-raster-data/50m-gray-earth/)（GRAY_50M_SR_OB 2.0.0），[公共领域](https://www.naturalearthdata.com/about/terms-of-use/) | 2026-12-25 下载，重采样为 4096×2048 JPEG 并转为本地 data URL；作为立体地形和海底深浅的光影来源。 |
| 概略边界、断续线、停火线 | [Natural Earth](https://www.naturalearthdata.com/about/terms-of-use/) 1:10m，中国视角国家面（`ne_10m_admin_0_countries_chn`）及争议区、海上标示线，公共领域 | 由 `scripts/build-borders.cjs` 合并、简化并加入中英文显示信息；不是官方标准地图，不宣称测绘精度。 |
| 台湾岛以东一段断续线 | [world-geo-json-zh](https://github.com/Surbowl/world-geo-json-zh) 2.1.5，Unlicense | 取该段中心线的两个端点；上游说明称参照高德地图（审图号 GS京(2022)1061 号）调整，本项目未能独立核对。 |
| SVG 图标 | Tabler Icons，MIT，Paweł Kuna | 完整许可保留在 assets/icons/LICENSE。 |

页面的“影像与地图来源”入口保留。原始纹理未重新绘制，data URL 转换是打包变更，不代表实时天气或测绘数据。条款核对日期：2026-12-14。未分发参考截图、个人验收资料、应用图标生成稿或个人本机启动脚本。
