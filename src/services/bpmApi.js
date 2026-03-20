/**
 * BPM API 服務層
 * 負責與後端 localhost:8880 的所有 HTTP 通訊
 */

const BASE_URL = 'http://localhost:8880'

/** 取得 Bearer Token */
export async function authenticate() {
  const res = await fetch(`${BASE_URL}/api/v1/auth`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username: 'admin', password: '12345', scope: 'MAIL $DATA' })
  })
  const data = await res.json()
  return data.bearer
}

/** 呼叫 BPM Agent */
export async function runAgent(token, dataSource, body) {
  const res = await fetch(`${BASE_URL}/api/v1/run/agent?dataSource=${dataSource}`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(body)
  })
  return res.json()
}
