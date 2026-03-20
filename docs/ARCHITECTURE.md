# BPMLeave — 系統架構設計

## 專案簡介

BPMLeave 是一個前端請假申請系統，透過 REST API 與後端 BPM（Business Process Management）引擎溝通，提供員工送出請假申請、查詢流程狀態、以及主管進行簽核等功能。

---

## 技術棧

| 層次 | 技術 |
|------|------|
| UI 框架 | Vue 3 (`<script setup>`) |
| UI 元件庫 | Element Plus |
| 狀態管理 | Pinia（備用）+ Composable |
| 打包工具 | Vite |
| 後端通訊 | Fetch API（REST over HTTP） |

---

## 目錄結構

```
src/
├── main.js                  # App 初始化：Vue + ElementPlus + Pinia
├── App.vue                  # 根元件（僅掛載 LeaveForm）
├── style.css                # 全域樣式（最少量）
│
├── services/
│   └── bpmApi.js            # HTTP 層：authenticate() / runAgent()
│
├── composables/
│   └── useLeaveApi.js       # 業務邏輯：loading 狀態 + callApi()
│
└── components/
    └── LeaveForm.vue        # 主畫面元件（使用 Element Plus）

docs/
├── ARCHITECTURE.md          # 本文件：系統整體設計
├── API.md                   # 後端 API 規格說明
└── DESIGN_RULES.md          # 前端開發規範
```

---

## 資料流程圖

```
使用者操作 (LeaveForm.vue)
        │
        ▼
  useLeaveApi.js          ← Composable：管理 loading 狀態
        │
        ▼
  bpmApi.js               ← Service 層：純 HTTP 函式
        │
        ├─ POST /api/v1/auth        → 取得 Bearer Token
        │
        └─ POST /api/v1/run/agent   → 執行 BPM Action
```

---

## 職責分層

```
元件層 (LeaveForm.vue)
  └─ 負責：表單資料綁定、按鈕事件、結果顯示
  └─ 不應有：直接 fetch 呼叫、token 處理邏輯

Composable 層 (useLeaveApi.js)
  └─ 負責：呼叫 service、管理 loading 狀態
  └─ 不應有：UI 邏輯、DOM 操作

Service 層 (bpmApi.js)
  └─ 負責：HTTP 請求、response 解析
  └─ 不應有：Vue 響應式狀態、業務邏輯判斷
```

---

## 主要功能模組

### 申請人功能
- `Draft`：儲存草稿（未正式送出）
- `Submit`：正式送出請假申請，產生 `docno`

### 簽核功能（需要 `docno`）
- `Agree`：同意
- `Reject`：退回
- `Refer`：轉審（轉給其他人）
- `Reply`：回覆
- `Cancel`：取消申請
- `FlowInfo`：查詢目前流程狀態
