# Moonshot Balance (Orca plugin)

在 [Orca](https://github.com/stablyai/orca) 状态栏显示 Moonshot（Kimi 开放平台）API 余额，每 5 分钟刷新一次。

Orca 内置的 Kimi 项只支持 Kimi Code 会员配额，不支持按量付费的 Moonshot API 余额，所以用插件补上。

## 安装

```bash
orca plugin install git@github.com:vic-k98/orca-moonshot-balance.git
```

安装时 Orca 会列出权限并要求确认：`trusted-worker`（独立 Node 进程）、`storage:own`、`secrets:own`。
私有仓库需要本机 Git 能访问 GitHub（`gh auth login && gh auth setup-git`）。

## 使用

1. 打开右侧栏的 **Moonshot Balance** 面板，填入 Moonshot API key，保存。
2. 状态栏出现 `¥xx.xx`；悬停可看现金/代金券拆分。刷新失败时变黄，悬停看原因。

API key 加密存在本机系统钥匙串（`secrets:own`），**不会写进仓库，也不会随插件同步**——换电脑要重新填一次。

## 开发

```bash
orca plugin validate . --json
orca plugin dev watch .      # 热加载并看日志
```

接口：`GET https://api.moonshot.cn/v1/users/me/balance`，读取 `data.available_balance / cash_balance / voucher_balance`。
