# Codex for Open Source：申请准备与证据

核对日期：2026-12-14。此文是准备清单，不是获批证明；未提交申请。

## 官方规则与边界

- [申请页面](https://openai.com/form/codex-for-oss/)：GitHub 资料与仓库公开，说明主要/核心维护者身份，滚动人工审核。
- [计划介绍](https://developers.openai.com/community/codex-for-oss)：关注真实使用、生态价值、持续维护及维护职责；当前公开页面未列统一 Star/下载量硬门槛。
- [项目条款](https://learn.chatgpt.com/docs/codex-for-oss-terms)：信息必须真实完整，可要求验证身份和仓库控制，不保证入选。福利个人使用、不可转让；API credits 与 Codex Security 可能另行审核，具体兑换和已有订阅适用情况以获批通知为准。申请材料不按保密材料处理。

## 已准备

- 独立、按允许文件清单整理的公开源码；个人应用配置、内部截图、缓存和原 Git 历史未打包。
- MIT 许可、第三方来源/原始许可、贡献/安全说明、issue/PR 模板。
- 可运行的本地检查和 CI 配置；云端 CI 在公开仓库建立后验证，不声称已通过。

## 申请仍缺：区分表单必填与评审证据

### 表单必填 / 提交前事实

1. 姓名、与 ChatGPT 账号关联的邮箱、公开 GitHub 用户名。
2. 公开项目 URL：https://github.com/fukaichgong/earth-vision 。仓库所有者为 fukaichgong；申请角色按实际维护职责选择。
3. 公开前确认原创代码的 MIT 许可与资产权利范围；提交申请时同意官方计划条款。

### 提升可审核性的工作（不是官方统一硬门槛）

- 发布第一次公共 Release、取得公开 CI 结果，便于他人复现和核查；官方表单没有要求必须多少个 Release。
- 积累真实使用、生态价值和持续维护证据：外部反馈、采用场景、下游集成、issue/PR 处理及维护职责。目前未核实这些数据。
- 没有统一公开 Star/下载量数字门槛，不承诺新项目公开后即可获批；不能用假 Star、虚构用户或补造历史替代证据。
- 当前本地测试及待复验项见 [验证记录](VERIFICATION.md)。两个项目都只是首次公开候选，尚不能证明广泛采用。

## 维护者说明草稿（当前事实）

I maintain the initial public release of Earth Vision. I maintain its implementation, documentation and verification. Public adoption and community maintenance evidence have not been established yet. I plan to use Codex for bug triage, regression checks, documentation and release maintenance. The public repository is available; adoption evidence will be reported only when it is verifiable.

公开发布后按实际进展改写，不将当前项目描述为已经广泛采用的重要基础设施。不因技术检查完成就宣称满足入选标准。
