/**
 * useLeaveApi — API 呼叫 Composable
 * 封裝「認證 → 呼叫 Agent」流程，提供 loading 狀態給元件使用
 */

import { ref } from 'vue'
import { authenticate, runAgent } from '../services/bpmApi'

export function useLeaveApi(config) {
  const loading = ref(false)

  const callApi = async (body) => {
    loading.value = true
    try {
      const token = await authenticate()
      return await runAgent(token, config.scope, body)
    } catch (err) {
      console.error('[BPM API Error]', err)
      return { error: err.message }
    } finally {
      loading.value = false
    }
  }

  return { loading, callApi }
}
