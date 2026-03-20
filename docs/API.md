# BPMLeave — 後端 API 規格

後端服務位址：`http://localhost:8880`

---

## 認證 API

### `POST /api/v1/auth`

取得 Bearer Token，後續 API 呼叫需帶入此 Token。

**Request Body**
```json
{
  "username": "admin",
  "password": "12345",
  "scope": "MAIL $DATA"
}
```

**Response**
```json
{
  "bearer": "<token_string>"
}
```

---

## Agent 執行 API

### `POST /api/v1/run/agent?dataSource={scope}`

呼叫指定 BPM Agent 執行動作。

**Request Headers**
```
Authorization: Bearer <token>
Content-Type: application/json
```

**Request Body（通用格式）**
```json
{
  "agentName": "API_Action",
  "payload": {
    "Action": "<動作名稱>",
    ...其他欄位依 Action 不同
  }
}
```

---

## Payload 欄位對照

### Draft（儲存草稿）

| 欄位 | 型別 | 說明 |
|------|------|------|
| `Action` | string | 固定值 `"Draft"` |
| `empid` | string | 申請人員工編號 |
| `Form` | string | 表單名稱（例：LeaveFormV01） |
| `LeaveType` | string | 請假類型 |
| `StartDate` | string | 開始日期 `YYYY-MM-DD` |
| `StartTime` | string | `"AM"` 或 `"PM"` |
| `EndDate` | string | 結束日期 `YYYY-MM-DD` |
| `EndTime` | string | `"AM"` 或 `"PM"` |
| `Days` | number | 請假天數 |
| `Reason` | string | 請假事由 |
| `AgentEmpid` | string | 代理人員工編號 |

### Submit（正式送出）

Draft 欄位全部包含，額外加：

| 欄位 | 型別 | 說明 |
|------|------|------|
| `IsAgent` | string | `"Y"` 代送 / `"N"` 本人送 |
| `WhoSign1` | string | 下一簽核人路徑（例：Taiwan 1/Sercomm） |

### 簽核動作（Agree / Reject / Refer / Reply / Cancel / FlowInfo）

| 欄位 | 型別 | 說明 |
|------|------|------|
| `Action` | string | 動作名稱 |
| `empid` | string | 操作人員工編號 |
| `docno` | string | 文件編號（Submit 後取得） |
| `opinion` | string | 簽核意見（可為空） |

---

## 錯誤處理

- HTTP 通訊錯誤：回傳 `{ error: "<訊息>" }`，顯示於 `result-box`
- Token 取得失敗：同上，由 `useLeaveApi.js` catch 處理
