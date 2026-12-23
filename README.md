# Buzzboard for Nothropic

在 Buzz 桌面端的侧栏里查看项目看板、拖动任务卡片、给 Agent 分配任务。每位成员独立安装插件，使用自己的 Nothropic 社区身份访问看板。

## 从 GitHub 安装

1. 在 Buzz 侧栏选择 **All plugins → Explore plugins → Add**。
2. 在 **Add from Git** 的 **Git or GitHub repository** 中粘贴下方的仓库地址。
3. 在 **Branch or tag** 填写 `main`，将 **Folder** 留空，点击 **Find plugins**。
4. 选择 **Buzzboard**，确认网络访问地址为 `https://buzz.nothropic.com`，打开 **Enable plugin**，点击 **Install plugin**。

```text
https://github.com/42geeks/buzzboard-plugin
```

仓库根目录已包含 `manifest.json` 和 `plugin.js`，成员可直接安装。若侧栏里找不到 Buzzboard，请在 **All plugins** 中将它固定到侧栏。

## 打开看板

- **试用**　点击 **Explore the demo**，可以用示例数据体验看板。点击 **Exit demo** 返回连接页。
- **连接社区**　在插件的 **Private key** 输入框填写自己的 Nostr 私钥（`nsec` 或 64 位十六进制），点击 **Connect**。签名在本地完成，插件通过 Buzz 向社区提交签名请求。私钥仅保存在当前页面的内存中，重新打开页面后需再次填写。
- **共享任务**　同一社区的成员可以查看各自有权限访问的项目。看板空闲时约每 5 秒刷新一次。

## 更新

从侧栏进入 **All plugins → Explore plugins → Installed → Buzzboard**，点击 **Check for updates**，有新版时点击 **Update** 并查看变更。

早期从本地文件夹安装的版本与本仓库使用同一插件 ID `local.buzzboard`。本地版会检查原文件夹。要切换到 GitHub 更新，请先在插件详情中移除本地版，再按上面的步骤安装。

## 开发与验证

使用 Node.js 22.12 或更高版本，在仓库根目录运行以下命令。

```sh
npm ci
npm test
npm run build
```

`build-plugin.mjs` 使用 Buzz 提供的 React 和网络接口，将看板打包为单个模块。发布时请将重新生成的 `plugin.js` 和 `manifest.json` 与源码一同提交到 `main`。

本项目基于 [oloapiu/buzzboard](https://github.com/oloapiu/buzzboard/tree/e96afa2feefcd675a8aff73dcfed70bedd940488)，采用 [MIT 许可证](LICENSE)。打包依赖的授权信息见 [THIRD_PARTY_NOTICES](THIRD_PARTY_NOTICES)。
