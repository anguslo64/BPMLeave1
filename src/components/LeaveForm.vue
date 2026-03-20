<template>
  <div class="page-bg">
    <el-card class="leave-card">
      <template #header>
        <h2 class="card-title">請假申請單</h2>
      </template>

      <el-tabs v-model="activeTab" type="border-card">

        <!-- ══════════════ Tab 1：請假申請單 ══════════════ -->
        <el-tab-pane label="請假申請單" name="form">

          <div class="form-table">

            <!-- 請假單號 ╱ 申請日期 -->
            <div class="form-row">
              <div class="form-cell">
                <span class="form-label">請假單號</span>
                <div class="form-value">
                  <el-input v-model="leaveData.docno" readonly placeholder="送出後自動填入" />
                </div>
              </div>
              <div class="form-cell">
                <span class="form-label">申請日期</span>
                <div class="form-value">
                  <el-date-picker
                    v-model="leaveData.applyDate"
                    type="datetime"
                    format="YYYY-MM-DD HH:mm"
                    value-format="YYYY-MM-DD HH:mm"
                    style="width:100%"
                  />
                </div>
              </div>
            </div>

            <!-- 申請人 ╱ 部門 -->
            <div class="form-row">
              <div class="form-cell">
                <span class="form-label required">申請人</span>
                <div class="form-value">
                  <el-input v-model="leaveData.empid" placeholder="員工編號" @keyup.enter="lookupUserInfo" @change="lookupUserInfo">
                    <template #append><el-button :icon="Search" @click="lookupUserInfo" /></template>
                  </el-input>
                </div>
              </div>
              <div class="form-cell">
                <span class="form-label">部門</span>
                <div class="form-value">
                  <el-input v-model="leaveData.department" placeholder="所屬部門" />
                </div>
              </div>
            </div>

            <!-- 姓名（橫跨全寬） -->
            <div class="form-row">
              <div class="form-cell full-width">
                <span class="form-label">姓名</span>
                <div class="form-value">
                  <el-input v-model="leaveData.name" placeholder="申請人姓名" />
                </div>
              </div>
            </div>

            <!-- 請假日期時間 ╱ 結束日期時間 -->
            <div class="form-row">
              <div class="form-cell">
                <span class="form-label required">請假日期時間</span>
                <div class="form-value">
                  <el-date-picker
                    v-model="leaveData.startDatetime"
                    type="datetime"
                    format="YYYY-MM-DD HH:mm"
                    value-format="YYYY-MM-DD HH:mm"
                    style="width:100%"
                    @change="calcDays"
                  />
                </div>
              </div>
              <div class="form-cell">
                <span class="form-label required">結束日期時間</span>
                <div class="form-value">
                  <el-date-picker
                    v-model="leaveData.endDatetime"
                    type="datetime"
                    format="YYYY-MM-DD HH:mm"
                    value-format="YYYY-MM-DD HH:mm"
                    style="width:100%"
                    @change="calcDays"
                  />
                </div>
              </div>
            </div>

            <!-- 代理人 ╱ 請假年月 -->
            <div class="form-row">
              <div class="form-cell">
                <span class="form-label">代理人</span>
                <div class="form-value">
                  <el-input v-model="leaveData.agentEmpid" placeholder="代理人員工編號">
                    <template #append><el-button :icon="Search" /></template>
                  </el-input>
                </div>
              </div>
              <div class="form-cell">
                <span class="form-label required">請假年月</span>
                <div class="form-value flex-row">
                  <el-input v-model="leaveData.leaveYearMonth" style="width:100px" placeholder="YYYYMM" />
                  <el-button type="primary" size="small">請假狀況</el-button>
                </div>
              </div>
            </div>

            <!-- 事由（橫跨全寬） -->
            <div class="form-row">
              <div class="form-cell full-width">
                <span class="form-label">事由</span>
                <div class="form-value">
                  <el-input v-model="leaveData.reason" placeholder="請輸入請假原因" />
                </div>
              </div>
            </div>

            <!-- 請假類型 ╱ 請假天數 -->
            <div class="form-row">
              <div class="form-cell">
                <span class="form-label">請假類型</span>
                <div class="form-value">
                  <el-radio-group v-model="leaveData.leaveType" class="leave-type-group">
                    <el-radio-button
                      v-for="t in leaveTypes"
                      :key="t.value"
                      :value="t.value"
                    >{{ t.label }}</el-radio-button>
                  </el-radio-group>
                </div>
              </div>
              <div class="form-cell">
                <span class="form-label">請假天數</span>
                <div class="form-value">
                  <el-input v-model="leaveData.days" style="width:80px" />
                </div>
              </div>
            </div>

          </div><!-- /form-table -->

          <!-- 申請人操作按鈕（依 Require 回傳動態顯示） -->
          <div class="action-bar">
            <template v-if="requireActions.length">
              <el-button
                v-for="act in requireActions"
                :key="act"
                :type="actionConfig[act]?.type ?? ''"
                :loading="loading"
                @click="actionConfig[act]?.handler()"
              >{{ actionConfig[act]?.label ?? act }}</el-button>
            </template>
            <template v-else>
              <el-button :loading="loading" @click="handleDraftSave">儲存草稿</el-button>
              <el-button :loading="loading" type="primary" @click="handleSubmit">送出申請</el-button>
            </template>
          </div>
          <pre v-if="result.submit" class="result-box">{{ JSON.stringify(result.submit, null, 2) }}</pre>

        </el-tab-pane>

        <!-- ══════════════ Tab 2：簽核操作 ══════════════ -->
        <el-tab-pane label="簽核操作" name="approval">

          <div class="form-table" style="max-width:560px">
            <div class="form-row">
              <div class="form-cell full-width">
                <span class="form-label required">文件編號</span>
                <div class="form-value">
                  <el-input v-model="leaveData.docno" placeholder="送出申請後取得的 Doc No" />
                </div>
              </div>
            </div>
            <div class="form-row">
              <div class="form-cell full-width">
                <span class="form-label">簽核意見</span>
                <div class="form-value">
                  <el-input v-model="leaveData.opinion" placeholder="意見（可留空）" />
                </div>
              </div>
            </div>
          </div>

          <div class="action-bar">
            <el-button :loading="loading" type="success"      @click="handleAgree">同意</el-button>
            <el-button :loading="loading" type="danger"       @click="handleReject">退回</el-button>
            <el-button :loading="loading" type="warning"      @click="handleRefer">轉審</el-button>
            <el-button :loading="loading"                     @click="handleReply">回覆</el-button>
            <el-button :loading="loading" type="danger" plain @click="handleCancel">取消申請</el-button>
            <el-button :loading="loading" type="primary" plain @click="handleFlowInfo">查看流程</el-button>
          </div>
          <pre v-if="result.action" class="result-box">{{ JSON.stringify(result.action, null, 2) }}</pre>

        </el-tab-pane>

        <!-- ══════════════ Tab 3：系統設定 ══════════════ -->
        <el-tab-pane label="系統設定" name="settings">
          <el-form :model="config" label-width="110px" style="max-width:420px; padding:20px 16px">
            <el-form-item label="Scope">
              <el-input v-model="config.scope" placeholder="例：templatetest" />
            </el-form-item>
            <el-form-item label="Form Name">
              <el-input v-model="config.formname" placeholder="例：LeaveFormV01" />
            </el-form-item>
            <el-form-item label="下一簽核人">
              <el-input v-model="leaveData.whosign" placeholder="例：Taiwan 1/Sercomm" />
            </el-form-item>
            <el-form-item label="是否代送">
              <el-select v-model="leaveData.isagent" style="width:100px">
                <el-option label="否" value="N" />
                <el-option label="是" value="Y" />
              </el-select>
            </el-form-item>
          </el-form>
        </el-tab-pane>

      </el-tabs>
    </el-card>
  </div>
</template>

<script setup>
import { reactive, ref, onMounted } from 'vue'
import { Search } from '@element-plus/icons-vue'
import { useLeaveApi } from '../composables/useLeaveApi'

// ── 請假類型選項 ────────────────────────────────────────────────
const leaveTypes = [
  { label: '特休假', value: '特休' },
  { label: '補休假', value: '補休' },
  { label: '公假',   value: '公假' },
  { label: '事假',   value: '事假' },
  { label: '病假',   value: '病假' },
  { label: '喪假',   value: '喪假' },
  { label: '婚假',   value: '婚假' },
  { label: '產假',   value: '產假' },
  { label: '陪產假', value: '陪產假' },
  { label: '年假',   value: '年假' }
]

// ── 目前顯示的 Tab ───────────────────────────────────────────────
const activeTab = ref('form')

// ── 系統設定 ────────────────────────────────────────────────────
const config = reactive({
  scope:    'demo',
  formname: 'Form1V01'
})

// ── 表單資料 ────────────────────────────────────────────────────
const leaveData = reactive({
  docno:          '',
  applyDate:      '',
  empid:          '',
  name:           '',
  department:     '',
  startDatetime:  '',
  endDatetime:    '',
  agentEmpid:     '',
  leaveYearMonth: '',
  reason:         '',
  leaveType:      '',
  days:           '',
  opinion:        '',
  whosign:        '',
  isagent:        'N'
})

// ── API 回傳結果 ─────────────────────────────────────────────────
const result = reactive({ submit: null, action: null })
const requireActions = ref([])

const actionConfig = {
  Draft:    { label: '儲存草稿', type: '',        handler: () => handleDraftSave() },
  Submit:   { label: '送出申請', type: 'primary',  handler: () => handleSubmit() },
  Agree:    { label: '同意',     type: 'success',  handler: () => handleAgree() },
  Reject:   { label: '退回',     type: 'danger',   handler: () => handleReject() },
  Refer:    { label: '轉審',     type: 'warning',  handler: () => handleRefer() },
  Reply:    { label: '回覆',     type: '',         handler: () => handleReply() },
  Cancel:   { label: '取消申請', type: 'danger',   handler: () => handleCancel() },
  FlowInfo: { label: '查看流程', type: 'primary',  handler: () => handleFlowInfo() }
}

// ── API Composable ───────────────────────────────────────────────
const { loading, callApi } = useLeaveApi(config)

// ── 開單時呼叫 Require ───────────────────────────────────────────
onMounted(async () => {
  const res = await callApi({
    agentName: 'API_Action',
    payload: {
      Action: 'Require',
      Form:   config.formname
    }
  })
  console.log('[Require] res:', res)
  const action = res?.agentResponse?.Action
  if (action) {
    requireActions.value = Array.isArray(action)
      ? action
      : String(action).split(',').map(a => a.trim()).filter(Boolean)
  }
})

// ── 天數計算 + 請假年月自動帶入 ──────────────────────────────────
const calcDays = () => {
  if (!leaveData.startDatetime || !leaveData.endDatetime) return
  const start = new Date(leaveData.startDatetime)
  const end   = new Date(leaveData.endDatetime)
  const diff  = Math.ceil((end - start) / 86400000)
  leaveData.days = diff > 0 ? diff : 1
  // 自動帶入請假年月 (YYYYMM)
  leaveData.leaveYearMonth =
    `${start.getFullYear()}${String(start.getMonth() + 1).padStart(2, '0')}`
}

// ── datetime → date + AM/PM（送 API 用）────────────────────────
const splitDatetime = (dt) => {
  if (!dt) return { date: '', ampm: 'AM' }
  const [date, time = '00:00'] = dt.split(' ')
  return { date, ampm: parseInt(time) < 12 ? 'AM' : 'PM' }
}

// ── 查詢員工資訊 ─────────────────────────────────────────────────
const lookupUserInfo = async () => {
  if (!leaveData.empid) return
  const res = await callApi({
    agentName: 'API_Action',
    payload: {
      Action: 'UserInfo',
      empid:  leaveData.empid
    }
  })
  if (res?.agentResponse) {
    const info = res.agentResponse.data
    if (info?.ENGLISHNAME) leaveData.name       = info.ENGLISHNAME
    if (info?.DEPTNAME)    leaveData.department = info.DEPTNAME
  }
}

// ── 申請人操作 ───────────────────────────────────────────────────
const handleDraftSave = async () => {
  const { date: startDate, ampm: startTime } = splitDatetime(leaveData.startDatetime)
  const { date: endDate,   ampm: endTime   } = splitDatetime(leaveData.endDatetime)
  result.submit = await callApi({
    agentName: 'API_Action',
    payload: {
      Action:     'Draft',
      empid:      leaveData.empid,
      Form:       config.formname,
      LeaveType:  leaveData.leaveType,
      StartDate:  startDate,
      StartTime:  startTime,
      EndDate:    endDate,
      EndTime:    endTime,
      Days:       leaveData.days,
      Reason:     leaveData.reason,
      AgentEmpid: leaveData.agentEmpid
    }
  })
}

const handleSubmit = async () => {
  const { date: startDate, ampm: startTime } = splitDatetime(leaveData.startDatetime)
  const { date: endDate,   ampm: endTime   } = splitDatetime(leaveData.endDatetime)
  result.submit = await callApi({
    agentName: 'API_Action',
    payload: {
      Action:     'Submit',
      empid:      leaveData.empid,
      Form:       config.formname,
      IsAgent:    leaveData.isagent,
      WhoSign1:   leaveData.whosign,
      LeaveType:  leaveData.leaveType,
      StartDate:  startDate,
      StartTime:  startTime,
      EndDate:    endDate,
      EndTime:    endTime,
      Days:       leaveData.days,
      Reason:     leaveData.reason,
      AgentEmpid: leaveData.agentEmpid
    }
  })
  // 自動帶回 docno
  if (result.submit?.docno) leaveData.docno = result.submit.docno
}

// ── 簽核操作（共用結構）─────────────────────────────────────────
const approvalBody = (action) => ({
  agentName: 'API_Action',
  payload: {
    Action:  action,
    empid:   leaveData.empid,
    docno:   leaveData.docno,
    opinion: leaveData.opinion
  }
})

const handleAgree    = async () => { result.action = await callApi(approvalBody('Agree')) }
const handleReject   = async () => { result.action = await callApi(approvalBody('Reject')) }
const handleRefer    = async () => { result.action = await callApi(approvalBody('Refer')) }
const handleReply    = async () => { result.action = await callApi(approvalBody('Reply')) }
const handleCancel   = async () => { result.action = await callApi(approvalBody('Cancel')) }
const handleFlowInfo = async () => { result.action = await callApi(approvalBody('FlowInfo')) }
</script>

<style scoped>
/* ── 外層背景 ─────────────────────────────────────────────── */
.page-bg {
  min-height: 100vh;
  background: #f0f2f5;
  padding: 24px;
  display: flex;
  justify-content: center;
}
.leave-card {
  width: 100%;
  max-width: 860px;
  align-self: flex-start;
}
.card-title {
  margin: 0;
  text-align: center;
  font-size: 20px;
  font-weight: bold;
}

/* ── 表格式版面 ──────────────────────────────────────────── */
.form-table {
  border: 1px solid #dcdfe6;
  border-radius: 4px;
  overflow: hidden;
  margin-bottom: 16px;
}
.form-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  border-bottom: 1px solid #dcdfe6;
}
.form-row:last-child { border-bottom: none; }

.form-cell {
  display: flex;
  align-items: center;
  border-right: 1px solid #dcdfe6;
  min-height: 44px;
}
.form-cell:last-child { border-right: none; }
.form-cell.full-width { grid-column: 1 / -1; }

/* Label 欄：灰底、靠右對齊 */
.form-label {
  background: #f5f7fa;
  padding: 8px 12px;
  min-width: 100px;
  text-align: right;
  border-right: 1px solid #dcdfe6;
  font-size: 13px;
  white-space: nowrap;
  align-self: stretch;
  display: flex;
  align-items: center;
  justify-content: flex-end;
}
.form-label.required::before {
  content: '*';
  color: #f56c6c;
  margin-right: 3px;
}

/* 輸入值欄 */
.form-value {
  flex: 1;
  padding: 6px 10px;
  min-width: 0;
}
.form-value.flex-row {
  display: flex;
  align-items: center;
  gap: 8px;
}

/* ── 請假類型 Toggle 按鈕組 ───────────────────────────────── */
.leave-type-group {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
}

/* ── 操作按鈕列 ──────────────────────────────────────────── */
.action-bar {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin: 12px 0;
}

/* ── API 結果顯示框 ───────────────────────────────────────── */
.result-box {
  margin-top: 12px;
  background: #f4f4f5;
  padding: 12px;
  border-radius: 6px;
  font-size: 12px;
  white-space: pre-wrap;
  overflow-x: auto;
}
</style>
