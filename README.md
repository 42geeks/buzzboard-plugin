# Buzzboard for Nothropic

在 Buzz 桌面端用泳道管理项目、拖动卡片更新进度，并把任务分派给 Agent。每位成员独立安装插件，使用自己的 Nothropic 社区身份访问看板。

**[安装与使用指南](docs/guide.md)** · [Builderlab 登录](docs/guide.md#通过-builderlab-登录) · [更新插件](docs/guide.md#更新插件) · [常见问题](docs/guide.md#常见问题)

## 从 GitHub 安装

在 Buzz 侧栏打开 **All plugins → Explore plugins → Add**，将下方地址粘贴到 **Git or GitHub repository**。

```text
https://github.com/42geeks/buzzboard-plugin
```

1. 在 **Branch or tag** 填写 `main`，将 **Folder** 留空，点击 **Find**。
2. 核对插件名 **Buzzboard**、插件 ID `local.buzzboard` 和[权限声明](docs/guide.md#权限与配对)，打开 **Enable plugin**，点击 **Install plugin**。
3. 在 **All plugins** 里打开 **Buzzboard**。点击图钉可将它固定到侧栏。

仓库根目录已包含打包好的 `manifest.json` 和 `plugin.js`，可以直接安装。

## 开始使用

- **体验示例**　点击 **Explore the demo**，搜索 `Payments`，用 **+ Card** 试建一张卡片。演示数据只保存在本地内存中。
- **加入协作**　切换到 `buzz.nothropic.com`，点击 **Sign in with Builderlab**。可以直接使用已有泳道。点击 **+ New swimlane** 并完成创建后，Buzz 会同步创建公开频道，泳道和卡片对 Nothropic 社区成员可见。

![Buzzboard 演示看板。Payments 泳道从 Triage 到 Closed 共六列，右上角可添加卡片。](docs/board.png)

## 开发与验证

使用 Node.js 22.12 或更高版本，在仓库根目录运行以下命令。

```sh
npm ci
npm test
npm run build
```

`build-plugin.mjs` 使用 Buzz 提供的 React 和网络接口，将看板打包为单个模块。发布时请将重新生成的 `plugin.js` 和 `manifest.json` 与源码一同提交到 `main`。

本项目基于 [oloapiu/buzzboard](https://github.com/oloapiu/buzzboard/tree/e96afa2feefcd675a8aff73dcfed70bedd940488)，采用 [MIT 许可证](LICENSE)。打包依赖的授权信息见 [THIRD_PARTY_NOTICES](THIRD_PARTY_NOTICES)。
