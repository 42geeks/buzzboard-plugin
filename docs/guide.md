# Buzzboard 安装与使用指南

Buzzboard 是 Buzz 桌面端的项目看板插件。一条泳道对应一个项目，一张卡片对应一项任务。每位成员都需要在自己的设备上安装插件。

[安装插件](#安装插件) · [试建一张卡片](#试建一张卡片) · [Builderlab 登录](#通过-builderlab-登录) · [项目协作](#使用社区看板) · [更新插件](#更新插件) · [常见问题](#常见问题)

## 安装插件

在 Buzz 侧栏打开 **All plugins**，点击齿轮 **Explore plugins**，再点击 **Add**。在 **Add from Git** 区域填写下表中的内容。

| 界面字段 | 填写内容 |
| --- | --- |
| Git or GitHub repository | `https://github.com/42geeks/buzzboard-plugin` |
| Branch or tag (optional) | `main` |
| Folder (optional) | 留空，插件文件就在仓库根目录 |

1. 点击 **Find**，确认插件名为 **Buzzboard**，ID 为 `local.buzzboard`。
2. 查看[权限声明](#权限与配对)，打开 **Enable plugin**，点击 **Install plugin**。
3. 回到 **All plugins**，点击 **Buzzboard** 旁的图钉固定到侧栏，再打开插件。看到 **Sign in with Builderlab** 和 **Explore the demo** 即表示安装成功。

仓库已经包含 `manifest.json` 和 `plugin.js`。直接从 Git 安装即可，Node.js 仅用于开发和构建。

## 试建一张卡片

在连接页点击 **Explore the demo**。演示模式使用内存中的示例项目和模拟 Agent，适合先熟悉操作。

1. 在顶部搜索框输入 `Payments`，点击该泳道右侧的 **+ Card**。
2. 在 **Title** 输入「补充退款测试用例」。描述支持 Markdown，标签用英文逗号分隔，例如 `refund, qa`。
3. 勾选 **Needs triage**，点击 **Create**。新卡片会出现在最左侧的 **Triage** 列。

![新建卡片表单，已填写示例标题、描述、标签并勾选 Needs triage](card.png)

把卡片拖到 **Backlog**，或打开卡片，在 **Column** 选择 **Backlog** 后点击 **Move**。完成体验后，点击右上角的 **Exit demo** 返回连接页。

## 通过 Builderlab 登录

适用于已加入 Nothropic 社区的 macOS 和 Linux 用户。请在 Buzz 中启用内置的 Builderlab 插件，并确保系统钥匙串可用。Linux 需要可用的 Secret Service。

1. 在 Buzz 切换到 `buzz.nothropic.com`，打开 **Buzzboard → Sign in with Builderlab**。
2. Buzz 会复用现有的 Builderlab 会话。若浏览器打开登录页，完成登录后返回 Buzz。
3. 插件会核对 Builderlab 绑定的公钥和当前 Buzz 身份。若弹出配对请求，确认工具名为 **Buzzboard CLI**、社区为 `buzz.nothropic.com`，点击 **Allow**。已有匹配的配对会自动复用。
4. 在看板右上角确认登录身份。出现 **+ New swimlane** 后即可使用社区看板。

通过 Builderlab 登录时，Buzz 桌面端负责签名。创建泳道和卡片都无需输入或导出私钥。

### 使用私钥登录

Windows 用户或需要发布 NIP-34 仓库公告的成员，可在连接页展开 **Use a private key**，输入自己的 Nostr 私钥（`nsec` 或 64 位十六进制），点击 **Connect**。签名在本地完成，私钥只保存在当前页面的内存中。给已有的仓库泳道绑定频道时，需要仓库所有者通过此方式登录。

## 使用社区看板

### 找到或创建泳道

已有项目时，按 `/` 聚焦搜索框，可按泳道名称、卡片标题、标签或负责人筛选。按 `Esc` 清空搜索。看板空闲时约每 5 秒刷新一次。

**通过 Builderlab 创建泳道会同时新建一个公开频道，泳道和卡片对 Nothropic 社区成员可见。** 其他成员安装 0.3.0 或更新版本后，可在看板中找到这些泳道。

1. 点击 **+ New swimlane**。在 **Lane name** 输入 1 至 120 个字符的项目名，省略开头的 `#`。
2. 按需填写说明、关联 GitHub 仓库，或在 **Staff the lane** 中选择要加入频道的 Agent。
3. 点击 **Create lane**。新泳道出现在看板中，频道 Canvas 中的 **Open buzzboard** 可打开插件。

卡片通过频道 ID 关联到泳道。频道改名后仍可找到原卡片，请保留频道的 `buzzboard` 标签。

### 创建和移动卡片

在目标泳道右侧点击 **+ Card**，填写标题、描述和标签，再点击 **Create**。仅填写标题时，新卡片默认进入 **Backlog**。需要先分拣的任务可以勾选 **Needs triage**。

![演示看板中，补充退款测试用例位于 Triage 列，带有 refund、qa 和 triage 标签](board.png)

| 列 | 用途 |
| --- | --- |
| Triage | 待分拣，确认需求后移入待办 |
| Backlog | 已确认，等待开始 |
| In Progress | 正在处理 |
| In Review | 等待验收或需要人工协助 |
| Done | 已完成 |
| Closed | 已关闭 |

在同一泳道内拖动卡片可以调整状态和顺序。窗口较窄时，在泳道内横向滚动即可查看右侧列，或打开卡片用 **Column → Move** 修改状态。需要补充或改写原任务时，点击 **Spin off a new one** 创建关联卡片，按需勾选 **Close the original card**。

### 分派给 Agent

1. 打开卡片，在 **Assignee** 里选择 Agent。若显示 **not in lane channel**，先在 Buzz 中将它加入该泳道的频道。
2. **Post assignment message in the lane channel** 默认勾选，点击 **Assign** 会在频道里发布带有任务信息的消息并提及 Agent。只想记录负责人时，先取消勾选。
3. 通过卡片上的会话图标查看进展。Agent 提交完成状态后，卡片进入 **In Review**，验收后可移到 **Done**。若出现 **Blocked**，打开卡片中的讨论串，查看并回复 Agent 的问题。

### 关联 GitHub Issues

新建泳道时，在 **GitHub repo URL** 填入 `https://github.com/owner/repo` 格式的仓库地址。要同步 Issue，勾选 **Ask an agent to keep GitHub issues in sync with this lane**，再选择同步 Agent。

插件会把同步任务发到泳道频道。同步由该 Agent 使用自己机器上的 GitHub CLI（`gh`）执行，需要它已登录 GitHub 并有对应仓库的 Issue 读写权限。新建卡片可能会同步到目标仓库，导入的 Issue 会进入 **Triage**。

## 权限与配对

| 权限 | 用途 |
| --- | --- |
| 社区网络 | 私钥模式通过 `https://buzz.nothropic.com` 查询看板和提交事件。 |
| Builderlab 身份 | 通过 Buzz 的 `bb-public` 服务调用 `POST /api/goose/v1/buzz/nostr-identities/current`，核对已绑定的公钥。 |
| Buzz 内置命令行工具 | 运行四个固定命令，用于查看配对、申请配对、查询看板和提交事件。配对允许本机 Buzz CLI 以你的社区身份读写，凭证保存在系统钥匙串中。 |

点击看板右上角的齿轮可断开 Buzzboard 会话。Buzz 会保留桌面端登录状态和 CLI 配对。要撤销配对，打开 **Settings → Security → Paired command-line tools**，选择对应工具并点击 **Revoke**。这也会影响使用该配对的其他 CLI 操作。

## 更新插件

1. 打开 **All plugins → Explore plugins → Installed → Buzzboard**，点击 **Check for updates**。
2. 有更新时，点击 **Update** 查看来源和权限变更，核对后再次点击 **Update**。
3. 再次检查时看到 **Up to date** 即表示已与安装来源同步。返回侧栏打开 **Buzzboard**，按提示登录。

如果详情显示 **Source folder**，Buzz 会检查原来的本地文件夹。本地版和 GitHub 版共用插件 ID `local.buzzboard`。若要切换到 GitHub 更新，在插件详情的 **⋯** 菜单中选择 **Delete → Delete plugin**，再按[安装步骤](#安装插件)从 Git 添加。移除本地版会同时清除它在 Buzz 里的版本回退记录。

## 常见问题

| 现象 | 处理方法 |
| --- | --- |
| 安装后侧栏找不到 Buzzboard | 在 **Installed** 中确认插件已启用，再去 **All plugins** 找到并固定 **Buzzboard**。 |
| Builderlab 提示身份不匹配 | 在 **Settings → Identity** 和 **Settings → Plugins → Builderlab** 核对当前 Buzz 身份及其绑定，再切回 Nothropic 登录。 |
| CLI 配对失败或提示已配对其他社区 | 在 **Settings → Security → Paired command-line tools** 核对配对的身份和社区。若配对已过期，重新登录并完成配对。 |
| 提示需要支持带标签频道的 Buzz 版本 | 更新 Buzz 桌面端并重新连接 Nothropic，待社区连接就绪后再创建泳道。 |
| 创建泳道后提示 Canvas 或 Agent 设置失败 | 泳道已创建。点击泳道名称旁的剪贴板图标补写 Canvas 入口，或在频道中核对 Agent 的成员状态。 |
| 其他成员看不到新泳道 | 确认双方都在 Nothropic，插件版本至少为 0.3.0，频道为公开且带有 `buzzboard` 标签。清空搜索后等待刷新。 |
| 改变状态后卡片又回到原列 | 看板接受卡片作者、泳道所有者、当前负责人或指定同步 Agent 的状态变更。先核对操作身份，再检查网络和配对状态。 |
| 提交时提示无法确认结果 | 先等看板刷新，核对卡片或频道是否已创建，再决定是否重试。 |

[返回仓库首页](../README.md)
