# Password Manager（本地账号管理工具）

版本：`1.0.0`  
定位：个人电脑本地部署、离线优先的账号与密码管理工具。

本项目不使用 Docker、PostgreSQL、云数据库或外部账号服务。账号数据默认只保存在本机；即使没有网络，已安装完成后仍可正常使用。

## 已实现功能

- 首次设置主密码，并在每次使用时解锁账号库
- 本地新增、编辑、查看和锁定账号信息
- 保存平台、分类、状态、标签、账号名、用户名、邮箱、密码、API Key 与备注
- 关键词搜索，以及分类、状态、平台、标签组合筛选
- 账号手动排序
- 敏感字段加密后再保存到本地文件
- 自动保留上一份本地数据备份

## 技术方案

| 部分 | 方案 |
| --- | --- |
| 前端 | React + TypeScript + Vite + Tailwind CSS |
| 本地后端 | Node.js + Express，只监听本机 `127.0.0.1` |
| 数据存储 | Node.js 文件系统，本地 JSON 数据文件 |
| 加密 | scrypt 派生主密钥 + AES-256-GCM 加密敏感字段 |
| 包管理 | pnpm |

## 安装和启动

前提：已安装 Node.js 20 或更高版本，以及 pnpm。

首次安装依赖：

```bash
pnpm install
```

本仓库只允许 `esbuild` 执行安装脚本；它是 Vite 构建前端所必需的组件。相关许可已写入 `pnpm-workspace.yaml`，正常情况下无需执行 `pnpm approve-builds`。

在第一个终端启动本地后端：

```bash
pnpm start:server
```

在第二个终端启动前端：

```bash
pnpm dev
```

浏览器打开终端显示的地址，通常为 `http://localhost:5173`。首次打开时设置至少 6 位的主密码。

开发后端时可改用 `pnpm dev:server`；代码变更会重启后端，因此需要重新输入主密码。按 `Ctrl + C` 可以安全停止前端或后端，停止不会删除账号数据。

## 数据位置、备份与安全边界

默认数据文件位置：

- macOS：`~/Library/Application Support/account-manager/data.json`
- Windows：`%APPDATA%\\account-manager\\data.json`
- Linux：`~/.local/share/account-manager/data.json`（若设置 `XDG_DATA_HOME`，则使用该目录）

服务启动时会输出实际数据路径。每次写入前，程序都会把上一版本保留为同目录的 `data.json.bak`。

如需指定数据位置，可在启动后端前设置环境变量。例如 macOS / Linux：

```bash
ACCOUNT_MANAGER_DATA_FILE="$HOME/Documents/account-manager-data.json" pnpm start:server
```

安全说明：

- 主密码不会被保存或上传；忘记主密码无法恢复已有数据。
- `data.json` 和 `data.json.bak` 都包含加密后的账号信息，应一并备份到可靠的离线介质。
- `.gitignore` 已排除常见本地数据、备份文件、旧数据库备份、环境变量、依赖目录和构建产物。不要把数据文件、备份文件或主密码提交到 Git、公开网盘或聊天记录。
- 项目中原有的 `docker-compose.yml` 与 `migration-backup/` 仅作为旧版本遗留资料；当前版本不依赖它们，且旧数据库备份不会被 Git 提交。

## 验证命令

```bash
pnpm lint
pnpm build
```

当前版本已完成代码检查、生产构建，以及本地加密数据文件的写入、更新、排序、重新读取与备份验证。

## 当前范围

本版本聚焦单人、本机、离线的账号管理。PRD 中规划的密码版本历史、节点历史、导入导出界面、自动锁定、主密码修改和云同步尚未实现；其中云同步不属于当前版本目标。
