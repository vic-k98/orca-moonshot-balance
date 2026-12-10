# Kimi API Balance (Orca plugin)

在 [Orca](https://github.com/stablyai/orca) 状态栏显示 Kimi 开放平台（Moonshot）API 余额，默认每 5 分钟刷新一次。

Orca 内置的 Kimi 项只支持 Kimi Code 会员配额，不支持按量付费的 Moonshot API 余额，所以用插件补上。

## 安装

```bash
orca plugin install git@github.com:vic-k98/orca-kimi-balance.git
```

安装时 Orca 会列出权限并要求确认：`trusted-worker`（独立 Node 进程）、`storage:own`、`settings:own`。

## 使用

1. 打开 Orca 设置 → 插件 → **Kimi API Balance**，填入 Kimi 开放平台 API key（可同时改刷新间隔）。
2. 状态栏出现 `¥xx.xx`；悬停可看现金/代金券拆分。刷新失败时变黄，悬停看原因。右侧栏的 **Kimi API Balance** 面板有明细和手动刷新。

> API key 以**明文**存在 Orca 的设置里（插件设置不支持加密字段），不会写进仓库。换电脑需要重新填一次。建议用专门只查余额的 key。

## 开发

```bash
orca plugin validate . --json
orca plugin dev watch .      # 热加载并看日志
```

接口：`GET https://api.moonshot.cn/v1/users/me/balance`，读取 `data.available_balance / cash_balance / voucher_balance`。
