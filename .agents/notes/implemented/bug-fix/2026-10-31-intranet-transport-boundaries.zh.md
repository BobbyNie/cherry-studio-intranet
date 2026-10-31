# Agent Note: 在 v2.1.9 中保留內網傳輸邊界

Status: implemented

[English](2026-10-31-intranet-transport-boundaries.md) | 中文

## Problem

v2.1.9 的傳輸與 session 變更引入可能繞過分支中央網路政策的路徑。沒有代理的 Node、呼叫方自有 fetch dispatcher、受限 Agent session 及原生外部連結都需要獨立檢查。

## Decision

在遷移與生命週期啟動前安裝 Node 防護。對 HTTP 請求及每次 Undici dispatch 套用中央白名單，包括重新導向與呼叫方自有的 global fetch dispatcher。沒有代理時也初始化防護。將受限 session 政策與白名單合併，並在清理後恢復中央防護。

所有原生外部 URL 派發都經過同一個 helper。外部連結開關與網路開關保持獨立。內網工具安裝不查詢地區，也不自動選擇中國公網鏡像。保留明確設定的企業套件來源。

## Alternatives considered

- 只防護已設定的代理，會漏掉直接請求。
- 只檢查初始 fetch URL，會讓重新導向逃過政策。
- 用中央防護取代受限 session 政策，會放寬既有限制。
- 代理環境變數不能限制任意子進程或 socket 流量。

## Consequences

應用程式政策不是作業系統網路沙箱。CLI、git、npm、Python、Agent 子進程、自訂傳輸及原始 socket 需要經過驗證的企業出口管控。安裝包並未包含所有選用模型套件。空白名單拒絕網路存取；管理員必須預置本地資源，或明確授權內部來源。

## Verification

- Regression — 網路邊界回歸涵蓋無代理 Node 請求、自有 fetch dispatcher、重新導向、有效端口、Agent session 與 media session。
- Regression — 外連派發回歸涵蓋 HTTP、編輯器連結及作業系統設定連結的獨立停用開關。
- Regression — BinaryManager 回歸確認保留企業套件來源，且不使用依地區選擇的公網備援來源。
- Regression — 已填資料的遷移測試涵蓋正式 2.0.9 基線，並在重新開啟後保留企業供應商設定與對話資料。

這些原始碼測試不能證明企業防火牆設定正確，也不能取代安裝包驗收。
