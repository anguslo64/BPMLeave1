# BPMLeave — 前端開發規範

## 1. 元件規範

### 使用 `<script setup>` 語法
所有元件一律使用 Vue 3 Composition API 的 `<script setup>` 語法，不使用 Options API。

```vue
<!-- ✅ 正確 -->
<script setup>
import { reactive } from 'vue'
const data = reactive({ name: '' })
</script>

<!-- ❌ 避免 -->
<script>
export default {
  data() { return { name: '' } }
}
</script>
```

---

## 2. 職責分層原則

| 層次 | 允許 | 禁止 |
|------|------|------|
| **元件** (.vue) | 表單綁定、UI 事件、顯示邏輯 | 直接呼叫 fetch、硬寫 API URL |
| **Composable** (composables/) | Vue 響應式狀態、呼叫 service | DOM 操作、業務 UI 邏輯 |
| **Service** (services/) | HTTP 呼叫、JSON 解析 | `ref()`、`reactive()` 等 Vue API |

---

## 3. UI 元件規範

所有表單控制元件必須使用 **Element Plus**，不自行用原生 `<input>` / `<select>`。

| 原生元素 | 替換為 |
|----------|--------|
| `<input>` | `<el-input>` |
| `<select>` | `<el-select>` + `<el-option>` |
| `<textarea>` | `<el-input type="textarea">` |
| `<input type="date">` | `<el-date-picker value-format="YYYY-MM-DD">` |
| `<button>` | `<el-button>` |

---

## 4. 按鈕語意色彩規則

Element Plus 按鈕 type 的使用規定：

| 動作意圖 | type 屬性 |
|----------|-----------|
| 主要操作（送出） | `type="primary"` |
| 確認同意 | `type="success"` |
| 警告操作（轉審） | `type="warning"` |
| 危險操作（退回、取消） | `type="danger"` |
| 次要操作（草稿、回覆） | 不加 type（預設灰色） |
| 輔助查詢 | `type="primary" plain` |

---

## 5. API 呼叫規則

- 所有 API 呼叫必須透過 `useLeaveApi` composable 的 `callApi()`
- `loading` 狀態由 composable 管理，元件直接綁定 `:loading="loading"`
- 錯誤只在 service 層 `console.error`，不在元件層重複處理

---

## 6. 日期格式

- 所有日期統一使用 `YYYY-MM-DD` 字串格式
- `el-date-picker` 必須加 `value-format="YYYY-MM-DD"` 確保一致性
- 天數計算使用毫秒差除以 `86400000`（= 1000 × 60 × 60 × 24）

---

## 7. 檔案命名規則

| 類型 | 命名方式 | 範例 |
|------|----------|------|
| Vue 元件 | PascalCase | `LeaveForm.vue` |
| Composable | camelCase，use 開頭 | `useLeaveApi.js` |
| Service | camelCase | `bpmApi.js` |
| 文件 | 全大寫 + 底線 | `DESIGN_RULES.md` |
