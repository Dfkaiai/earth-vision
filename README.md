# 地球视野 · Earth Vision

浏览器端、可离线运行的交互地球与平面地图。Atlas Observatory 与 Night Flight 是同一应用的两种界面，不是两个独立开源项目。首次公开版本，仓库：[fukaichgong/earth-vision](https://github.com/fukaichgong/earth-vision)。

## 使用

直接打开 index.html，或运行本机预览命令后访问 http://127.0.0.1:5174/：

    python3 -m http.server 5174 --bind 127.0.0.1

结束后 Ctrl+C。运行界面无需账号、API Key、npm 安装或远程纹理请求；需要支持 WebGL 的现代浏览器。

拖动旋转、滚轮/双指缩放、国家/地区/首都搜索、资料卡、图层和标注、两点近似测距、平面/地球和主题切换。方向键旋转，+/- 缩放，/ 聚焦搜索，Esc 关闭工具。

## 开发与检查

检查脚本需 Node.js 24：

    node scripts/check.cjs
    node scripts/pack-textures.cjs
    node scripts/check.cjs

检查源码边界、私密配置模式、资源引用、脚本语法、数据完整性与内嵌纹理；它不替代浏览器交互、性能和视觉验收。

渲染入口 assets/observatory.js，界面逻辑 assets/ui.js，主样式 assets/observatory.css。不要复制原作者的 macOS 安装包或个人绝对路径。

## 数据、隐私与边界

- 页面不上传搜索/视野数据；localStorage 仅记住主题。
- 影像和云层不是实时天气；日照为设备时间与视野太阳时的近似。
- 概略边界、小岛、沿海及首都命中有精度差异，不用于导航、测绘或官方边界判断。上游边界的具体版本未在原项目锁定。
- 保留现有显示规则：台湾显示为“台湾省”，台北为省级行政中心，与中国联动高亮；规则在 assets/map-policy.js。这是应用行为说明，不是对上游数据或法律地位的鉴定。
- 其他用户的桌面、手机和显卡兼容性仍需收集反馈。

## 许可与贡献

原创代码采用 MIT。[第三方说明](THIRD_PARTY_NOTICES.md) 分别列明 CC BY 4.0 纹理、公共领域 Natural Earth 边界和 MIT 图标；不要统称所有素材为原创或全部 MIT。
见 [贡献指南](CONTRIBUTING.md)、[安全说明](SECURITY.md)。

本次 [验证记录与未覆盖项](docs/VERIFICATION.md) 单独列明，避免把配置存在当作云端 CI 或宿主验收成功。

[CI 检查记录](https://github.com/fukaichgong/earth-vision/actions) · [报告问题](https://github.com/fukaichgong/earth-vision/issues)
