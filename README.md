# Buzzboard for Nothropic

在 Buzz 桌面端的侧栏里查看项目看板、拖动任务卡片、给 Agent 分配任务。每位成员独立安装插件，使用自己的 Nothropic 社区身份访问看板。

## 从 GitHub 安装

1. 在 Buzz 侧栏选择 **All plugins → Explore plugins → Add**。
2. 在 **Add from Git** 的 **Git or GitHub repository** 中粘贴下方的仓库地址。
3. 在 **Branch or tag** 填写 `main`，将 **Folder** 留空，点击 **Find plugins**。
4. 选择 **Buzzboard**，核对下方的权限，打开 **Enable plugin**，点击 **Install plugin**。

```text
https://github.com/42geeks/buzzboard-plugin
```

仓库根目录已包含 `manifest.json` 和 `plugin.js`，成员可直接安装。若侧栏里找不到 Buzzboard，请在 **All plugins** 中将它固定到侧栏。

## 通过 Builderlab 登录

适用于已加入 Nothropic 社区、使用 macOS 或 Linux 版 Buzz 桌面端的成员。需要启用 Buzz 内置的 Builderlab 插件，并能使用系统钥匙串。Linux 需要可用的 Secret Service。

1. 在 Buzz 里切换到 `buzz.nothropic.com`，打开侧栏的 **Buzzboard**。
2. 点击 **Sign in with Builderlab**。Buzz 会复用已有的 Builderlab 会话，首次登录时请在浏览器完成登录并返回 Buzz。
3. Buzzboard 会核对 Builderlab 绑定的公钥与当前 Buzz 身份。若出现配对请求，确认工具名为 **Buzzboard CLI**，社区为 `buzz.nothropic.com`，再点击 **Allow**。已有匹配的 CLI 配对可以直接复用。

登录后点击 **+ New swimlane**，输入名称并点击 **Create lane**。Buzz 桌面端用当前身份签名，插件无需读取私钥。你可以同时选择 Agent、关联 GitHub 仓库，或稍后在泳道里创建、移动和分派卡片。

### 泳道的共享范围

- 通过 Builderlab 创建泳道会新建一个带 `buzzboard` 标签的公开频道。泳道和卡片对 Nothropic 社区公开。其他成员使用 0.3.0 或更新版本即可在看板中查看。可通过频道 Canvas 的 **Open buzzboard** 返回插件。
- 这类泳道使用频道 ID 关联卡片，频道改名后仍能找到原有卡片。请保留 `buzzboard` 标签。若频道创建成功但添加 Agent 或写入 Canvas 失败，请按看板上的提示完成剩余设置。
- 插件也会读取原有的 NIP-34 仓库泳道。发布仓库公告或给既有仓库泳道绑定频道，仍需仓库所有者使用私钥登录。只读取仓库公告的旧版客户端仅显示这类泳道。

如果提示身份不匹配，请在 **Settings → Identity** 和 **Settings → Plugins → Builderlab** 检查当前账号及绑定。若 CLI 已配对到其他社区，请先在 **Settings → Security** 查看已有配对。撤销配对也会影响使用同一配对的其他 CLI 操作。

## 安装和更新时的权限

- **社区网络**　访问 `https://buzz.nothropic.com`，供私钥模式查询和提交事件。
- **Builderlab 身份**　通过 Buzz 的 `bb-public` 登录服务调用 `POST /api/goose/v1/buzz/nostr-identities/current`，核对已绑定的公钥。Buzz 负责管理登录令牌和签名私钥。
- **Buzz 内置命令行工具**　运行四个固定命令，分别查看配对、申请配对、查询看板和提交事件。配对授权允许本机 Buzz CLI 以你的社区身份读写，凭证保存在系统钥匙串中。

点击看板右上角齿轮可以断开 Buzzboard 会话。Buzz 桌面端会继续保留登录状态和配对。要撤销配对，进入 **Settings → Security → Paired command-line tools**，选择对应工具并点击 **Revoke**。

## 其他打开方式

- **试用**　点击 **Explore the demo**，可以用示例数据体验看板。点击 **Exit demo** 返回连接页。
- **私钥登录**　Windows 用户或需要发布仓库公告的成员可展开 **Use a private key**，填写自己的 Nostr 私钥（`nsec` 或 64 位十六进制），点击 **Connect**。签名在本地完成，私钥只保存在当前页面的内存中。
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
