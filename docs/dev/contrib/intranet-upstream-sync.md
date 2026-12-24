---
description: 內網 2.0 分支的上游修復選取、版本適配、排除範圍與驗證記錄
sources:
  - src/main/ai/messages/fileProcessor.ts
  - src/main/ai/streamManager/AiStreamManager.ts
  - src/main/data/services/utils/orderKey.ts
  - src/main/features/knowledge/base/KnowledgeBaseAdminService.ts
  - src/main/features/knowledge/tasks/checkFileProcessingResultJobHandler.ts
  - src/renderer/utils/knowledgeFileEntry.ts
  - src/main/core/preboot/intranetNetworkGuard.ts
  - src/main/services/proxy/NodeProxyBackend.ts
  - src/renderer/pages/settings/ModelSettings/ModelSettings.tsx
  - src/main/services/errorReporting/sentry.ts
  - src/main/services/errorReporting/ErrorReportingService.ts
  - src/main/core/preboot/legacyUpgradeGate.ts
  - src/main/services/binaryManager/PowerShellRuntimeService.ts
  - src/main/features/plugins/skills/cherrySkillMarketplace.ts
  - src/renderer/pages/extensions/ExtensionsLayout.tsx
---

# 內網版上游同步記錄

## 2026-12-24：完整升級至 v2.2.11

- 合併來源固定為正式 `v2.2.11`，提交 `6db105e3e575aae1e969d04e8d0c827e26f1f48a`（涵蓋 `v2.1.10`–`v2.2.11`，共 2,541 個上游提交）。
- 內網合併前提交為 `c549071d96546317e1016e031f423fc03c9b7fcd`。套件版本升級至 `2.2.11`，Node 執行期對齊 `.node-version`（`26.15.1`）與 `pnpm@12.6.0`。
- 採用上游依賴鎖定檔與追加的 SQLite migrations；既有 `2.0.9` 企業供應商與對話資料遷移回歸測試持續通過。
- 保留中央網路白名單與預設拒絕策略、六項獨立編譯期停用旗標、企業 Provider 預設、顯式輔助視覺模型（重新生成 `bootConfigSchemas.ts` 與 `preferenceSchemas.ts`，並補齊新增的 `cs-cz`、`ko-kr`、`pl-pl` 內網翻譯鍵）。
- 針對 `v2.2.11` 新增入口補齊內網策略邊界：
  - **遙測與原生崩潰轉儲**：`src/main/services/errorReporting/sentry.ts` 與 `ErrorReportingService.ts` 接入 `isTelemetryDisabled()`，停用遙測時不初始化 SDK、不註冊 `sentryMinidumpIntegration()` 亦不回報日誌錯誤。
  - **外部連結收斂**：將 `AcpConnection.ts`、`legacyUpgradeWindow.ts`、`LocalAgentAuthService.ts` 與 `CherryCloudService.ts` 新增的 `shell.openExternal` 呼叫統一收斂至 `openExternal` 輔助函式，遵循 `CHERRY_DISABLE_EXTERNAL_LINKS`。
  - **舊版 v1 升級門禁（#23998）**：上游移除內建 v1 轉換引擎改採外部橋接安裝檔；於 `legacyUpgradeGate.ts` 在停用自動更新或公網時關閉線上自動下載安裝。歷史 v1 資料庫須透過企業核准的離線橋接版本（如既有 `intranet-v2.1.9`）先完成轉換。
  - **PowerShell 7 背景下載**：`PowerShellRuntimeService.ts` 在停用公網且未設定企業鏡像時跳過靜默公網下載與中國區偵測。
  - **Extensions Center 與技能市集（#20978 / #27684）**：`cherrySkillMarketplace.ts`、`ExtensionsLayout.tsx` 及 `/app/marketplace/`、`/app/marketplace/sources`、`/settings/mcp/marketplaces` 接入 `isMarketplaceDisabled()`，停用市集時隱藏公網探索與遠端訂閱源，保留本地已安裝 MCP／Skills／Plugins 管理。
  - 修復上游 `LocalAgentAuthService.test.ts` 前序測試未停用單例造成的 2 秒啟動計時器洩漏，確保 CI 測試穩定。

### 驗證結果與安全邊界

- 靜態檢查通過：`pnpm format:check`、`pnpm lint`（0 警告、0 錯誤及大小寫衝突檢查）、`pnpm check --all --group types`、`pnpm docs:check`、`pnpm skills:check`、`pnpm build:builtin-knowledge:check`、`pnpm db:migrations:check`、`pnpm i18n:check`、`pnpm i18n:hardcoded:strict` 與 `@cherrystudio/ui theme:check`。
- 內網核心與關聯回歸測試通過：涵蓋 `intranet.test.ts`、`intranet-release.test.ts`、`intranetNetworkGuard`、`intranetNetworkPolicy`、`errorReporting/sentry`、`PowerShellRuntimeService`、`BinaryManager`、`NodeProxyBackend`、`NodeProxyController`、`MediaProtocolService`、`MainWindowService`、`ProviderRegistryUpdaterService`、`openExternal`、`remoteFetch`、`visionRouting`、`AiService`、`applyMigrations.populated`（含 2.0.9 企業基線）、`cherryaiDefaultModelSeeder`、`miniAppSeeder`、`legacyUpgradeWindow`、`CherryCloudService`、`LocalAgentAuthService`、`skills`、`GeneralSettings`、`ModelSettings`、`renderer/sentry` 與 `extensions`。
- 六旗標內網模式完整建置通過（`main`、`preload`、`renderer`、`utility-process`、`pi-acp`），確認 6 項編譯期環境旗標已嵌入建置產物。
- 安裝包發布由 `Intranet 2.0 Release` 工作流在 `validate`（`pnpm check:all`、`pnpm db:migrations:check`、`pnpm i18n:hardcoded:strict`）與四組平台建置全部通過後執行，產出 `intranet-v2.2.11-<提交前八碼>`，不取代 v1 Latest。
- 應用程式 HTTP(S) 白名單不是作業系統網路沙箱；外部 CLI、git、npm、Python、Agent 子進程與任意 socket 仍須企業出口防火牆隔離。安裝包未經平台程式碼簽章，部署前需完成企業實機驗收與資料備份。

---

## 2026-10-31：完整升級至 v2.1.9

- 本節取代下方六項 backport 的版本與排除決策。下方內容保留作為歷史記錄。
- 合併來源固定為正式 `v2.1.9`，提交 `c3b1a786f0258c910aece7662adb1c2c887b784e`。
- 內網合併前提交為 `c294eee91464bd153be5df2acc84ff1951f51ca8`。套件版本改為 `2.1.9`。
- 採用上游依賴與追加的 SQLite migrations。不得重寫已發布的 `0000`–`0016`。
- 保留中央白名單、獨立停用旗標、企業 Provider、v1 資料遷移及顯式輔助視覺模型。
- 修復新版 Sentry 初始化、Agent webview、媒體 session handler、Node 無代理模式及顯式 dispatcher 的政策繞過。
- 在遷移與 lifecycle 啟動前安裝 Node 網路限制。白名單仍由 BootConfig 統一提供。
- 在預設模型設定新增輔助視覺模型。預設為空，可顯式選取或清除，不連動主模型。只接受啟用供應商的已啟用視覺模型，排除純圖片生成模型。

### 發布條件與安全邊界

1. 通過 `pnpm check:all`、內網建置及資料升級驗證。
2. 正常快轉推送 `2.0`。不要強制推送，不要推送 `main`。
3. 核對四組平台建置、八個安裝檔與 SHA-256 清單。
4. 使用 `intranet-v2.1.9-<提交前八碼>`，不取代 v1 Latest。

原始碼驗證於 2026-11-01 完成，包含完整測試、靜態檢查、六旗標內網建置及 macOS arm64 隔離介面驗證。安裝包發布須由同一提交的 Actions 品質檢查及四組平台建置全部通過後執行。

- `pnpm check --all --group checks` 通過，包含型別、格式、翻譯、文件與 migration chain。
- 完整 Vitest 測試通過：2,852 個測試檔案、41,093 項測試成功，66 項略過，沒有未處理錯誤。
- 真實 Electron 驗證空白白名單拒絕、顯式允許後連線成功、重新載入後保留及清空後再次拒絕。
- 真實 Electron 驗證輔助視覺模型預設為「無」，選單提供「無」，清除後重新載入仍保持停用。
- 已填入企業供應商及對話資料的 2.0.9 SQLite 資料庫可升級至 2.1.9，重跑及重開後仍保留資料。

目標測試通過不代表所有平台安裝包已完成離線驗收。
應用程式 HTTP(S) 攔截不是作業系統網路沙箱。外部 CLI、git、npm、Python、Agent 子進程及任意 socket 仍需企業出口防火牆或隔離環境。
設定代理環境變數不等於已限制上述流量。部署者必須配置並驗證企業出口政策。
上游選用的模型、語音 runtime 及工具不全部隨包提供。必要資源須預置或使用已核准的內部來源，不能依賴首次公網下載。
安裝包未經平台程式碼簽章。必須明示企業驗收與簽章狀態。

### 歷史相容性說明

下方六項 backport 中，聊天無內容等待上限為 120 分鐘，顯式逾時仍優先。
損壞的本地圖片會轉成具名附件失敗提示。儲存的附件與歷史訊息不變。
嚴格解碼可能拒絕寬鬆檢視器仍可顯示的損壞圖片。使用者應替換成有效圖片。
此說明由已移除的 `v2-refactor-temp` breaking-changes 記錄遷入。


## 2026-10-31：從 v2.1.9 選取六項修復

### 基準與範圍

- 內網基準：`2.0`，提交 `16625da6c57a46abb539481676e63efda2d6c649`。
- 原上游基準：`v2.0.9`，提交 `fb887c719004e4773cb7a67ed7fac299eb6f6731`。
- 本次選取來源：穩定標籤 `v2.1.9`，提交 `c3b1a786f0258c910aece7662adb1c2c887b784e`。
- 上游於 2026-10-30 16:56:54 UTC 發布該標籤。澳門時間為 2026-10-31。
- 比較範圍包含 1,354 個上游提交。本記錄只代表六項修復的選取與適配，不代表完整稽核。
- 套件版本保持 `2.0.9`。本次不是整版升級至 `2.1.9`。

### 選取決策

| 上游 PR | 提交 | 價值 | 適配與衝突處理 |
| --- | --- | --- | --- |
| #20355 | `1cd69877989d6b17f555556f6233457b4b596330` | 附件遺失時，仍可儲存其他對話內容至知識庫。 | 在既有檔案解析入口檢查 `file.get_metadata`。沿用現有 `Promise.allSettled`、部分失敗提示及單次批次提交。不移植新版介面重構，不改動後端交易的原子性。 |
| #23063 | `b94afbc3c60b53f0d691f43ee0b3dd0dd36ea1eb` | 重建知識庫時保留分段策略與分隔符。 | 複製既有 `chunkStrategy` 和 `chunkSeparator`。不改資料庫結構。測試涵蓋停用及切換嵌入模型，並確認原知識庫不變。 |
| #22636 | `2a04fb47d817776f7baa6d2367c174e38f820c08` | 避免排隊時間造成檔案處理提前逾時。 | 以任務快照的 `startedAt` 計算 30 分鐘處理限制。保留 `firstScheduledAt` 欄位及排程傳遞，避免破壞既有持久化任務格式。不移植上游跨檔案的欄位移除。 |
| #21284 | `ba98902464062059da9afe7e6582628fe1eabc68` | 舊資料的無效排序值不再中斷供應商啟動同步。 | 沿用上游排序邊界修復。只修復目標範圍的無效邊界，保留相對順序。不改動供應商啟用策略或企業供應商設定。 |
| #23073 | `2b18c7dbc976228512cdaa0c271327d8d6f71048` | 長推理期間沒有內容區塊時，不再於 30 分鐘提前中斷聊天。 | 新增專用 120 分鐘聊天閒置限制。明確指定的請求逾時仍優先。其他 `DEFAULT_TIMEOUT` 使用者保持 30 分鐘。只適配現有串流管理器，不覆蓋整個新版檔案。 |
| #22626 | `68fb97a89f38f39f5424029333a15f2df8a5a657` | 損壞的本地圖片不再使普通聊天的供應商請求失敗。 | 使用既有 Sharp 嚴格解碼本地 PNG、JPEG、WebP、GIF。失敗時沿用檔案無法讀取提示。有效圖片位元組及歷史資料保持不變。不下載遠端圖片。 |

### 保留與排除

1. 保留中央網路白名單與預設拒絕策略。
2. 保留更新、遙測、市集及外部連結的獨立停用開關。
3. 保留企業供應商設定與輔助視覺模型路由。
4. 保留 v1 至 v2 資料遷移。不要重寫已發布的遷移。
5. 不合併上游開發分支，不同步全部依賴，不新增資料庫結構。
6. 首次適配階段不推送 `2.0`，不觸發自動安裝包發布。後續發布需另行批准。

本次未選取的上游提交仍未移植。這不是對其價值的永久排除。
新版功能、依賴升級及涉及資料結構的變更需要另行評估。

### 發布批准（2026-10-31）

使用者已另行批准：完成測試後發布 Release。
發布仍使用內網 `2.0` 分支，不改動 `main`。

1. 重新執行發布前檢查，並確認工作區乾淨。
2. 確認遠端 `2.0` 是待發布提交的祖先。
3. 以快轉方式更新 `2.0`，不得強制推送。
4. 等待既有發布流程完成品質檢查與四組平台建置。
5. 核對八個安裝檔及 `SHA256SUMS.txt`，再確認發布成功。

發布標籤使用 `intranet-v2.0.9-<提交前八碼>`。
套件版本仍為 `2.0.9`，不覆蓋原有 Release，也不取代 v1 的 Latest 標記。
安裝包未使用平台程式碼簽章，仍需企業驗收或後續簽章。
部署前應備份使用者資料。若驗收失敗，保留前一個內網 Release 作為回退來源。

### 驗證方式與限制

回歸測試先在修復前執行，再在修復後執行。
修復前的目標測試出現 25 項失敗。修復後，243 項目標測試全部通過。
後續補齊檔案選擇對話框的 IPC 模擬，並新增遺失檔案及目錄的相容性測試。

提交前的驗證結果：

| 檢查 | 結果 |
| --- | --- |
| `pnpm format` | 通過。 |
| `pnpm build:check` | 通過。包含 `pnpm lint`、`pnpm docs:check` 及 `pnpm test`。 |
| 完整測試 | 2,030 個測試檔案通過；26,178 項測試通過，62 項略過。 |
| `pnpm i18n:hardcoded:strict` | 通過，未發現硬編碼介面字串。 |
| 內網模式 `pnpm run build` | 通過。使用發布流程的六個網路與產品停用環境開關。未執行安裝包打包。 |
| `git diff --check` | 通過。 |

Lint 有 46 項既有警告，沒有錯誤。警告位於本次未修改的檔案。
建置仍顯示工具鏈棄用及第三方瀏覽器相容性警告，沒有建置錯誤。

圖片嚴格解碼可能拒絕寬鬆檢視器仍可顯示的損壞圖片。
此修復只涵蓋普通聊天附件流程，不涵蓋所有代理執行環境或閘道。
本機測試不代表 macOS 和 Windows 各架構的安裝包已完成驗收。
