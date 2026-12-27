/* Nhiệm vụ hai bước (R-01, R-02, R-04): bấm bước 1, xác nhận ở bước 2 (tối cùng ngày hoặc sáng hôm sau). Thuần.
   Chỉ lưu mốc bước 1 (reward_task_starts) nên không cần migration. Lỡ khung xác nhận thì lượt tự hết, không phạt. */
import file from '../../config/intervention.json' with { type: 'json' }

export const FLOWS = Object.freeze(Object.fromEntries(Object.entries(file.flows).filter(([key]) => key !== 'note')))
export const SLEEP_RULES = Object.freeze(file.sleep)
/** Tín hiệu hành vi (đếm mở lại app, cờ chọn quá nhanh): chỉ bật khi có người xác nhận đã cập nhật nội dung đồng ý. */
export function signalsEnabled(signals = file.signals) {
  return signals?.enabled === true && Boolean(String(signals.consentUpdatedBy || '').trim()) && /^\d{4}-\d{2}-\d{2}$/.test(signals.consentUpdatedAt || '')
}
export const SIGNAL_RULES = Object.freeze(file.signals)

const minutes = value => { const [h, m] = String(value).split(':').map(Number); return h * 60 + m }
const addDay = date => new Date(Date.parse(`${date}T00:00:00Z`) + 86400000).toISOString().slice(0, 10)
const previousDay = date => new Date(Date.parse(`${date}T00:00:00Z`) - 86400000).toISOString().slice(0, 10)
const wraps = flow => flow.startFrom && minutes(flow.startFrom) > minutes(flow.startTo)

/** Ngày mà một lượt thuộc về: khung bắt đầu vắt qua nửa đêm (đi ngủ lúc 00:30) thì tính cho tối hôm trước. */
export const flowDate = (flow, moment) => wraps(flow) && moment.minutes <= minutes(flow.startTo) ? previousDay(moment.date) : moment.date

export function canStart(flow, moment) {
  if (!flow.startFrom) return true
  const from = minutes(flow.startFrom), to = minutes(flow.startTo)
  return wraps(flow) ? moment.minutes >= from || moment.minutes <= to : moment.minutes >= from && moment.minutes <= to
}

/** 'confirm' = xác nhận được ngay; 'waiting' = chưa đến khung; 'lapsed' = đã qua. `started` là { date, minutes } địa phương. */
export function pendingState(flow, started, moment) {
  const day = flowDate(flow, started), next = addDay(day)
  if (confirmsSameDay(flow, started) && moment.date === day) return moment.minutes >= minutes(flow.sameDayFrom) ? 'confirm' : 'waiting'
  if (moment.date === day) return 'waiting'
  if (moment.date === next) {
    if (flow.nextDayFrom && moment.minutes < minutes(flow.nextDayFrom)) return 'waiting'
    return moment.minutes <= minutes(flow.nextDayUntil) ? 'confirm' : 'lapsed'
  }
  return 'lapsed'
}

/** Bắt đầu sau mốc xác nhận tối thì bước hai dời sang sáng hôm sau, không thì hai bước bấm liền nhau. */
const confirmsSameDay = (flow, started) => Boolean(flow.sameDayFrom) && (!started || started.minutes < minutes(flow.sameDayFrom))

/** Câu chữ cho học sinh biết khi nào xác nhận. */
export const confirmHint = (flow, started) => flow.sameDayFrom && !confirmsSameDay(flow, started)
  ? `Xác nhận sáng hôm sau, trước ${flow.nextDayUntil}.`
  : flow.sameDayFrom
  ? `Xác nhận từ ${flow.sameDayFrom} hôm đó đến ${flow.nextDayUntil} sáng hôm sau.`
  : `Xác nhận sáng hôm sau, từ ${flow.nextDayFrom} đến ${flow.nextDayUntil}.`

/** Thời lượng ngủ (phút) = dậy − đi ngủ − thời gian chờ vào giấc tự khai. Cờ ngoại lai chỉ dành cho nhà nghiên cứu. */
export function sleepRecord(startedAt, wokeAt, latency, rules = SLEEP_RULES) {
  const total = Math.round((new Date(wokeAt) - new Date(startedAt)) / 60000)
  const sleepMinutes = Math.max(0, total - rules.latency[latency])
  return { latency, sleepMinutes, ...(sleepMinutes < rules.flagUnderMinutes || sleepMinutes > rules.flagOverMinutes ? { flags: ['outlier_sleep'] } : {}) }
}
