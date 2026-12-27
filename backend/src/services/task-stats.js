/* Thống kê câu trả lời của MỌI nhiệm vụ trong một khảo sát, cho nhà nghiên cứu phân tích (chỉ đọc).
   Không đọc tên đăng nhập hay thông tin cá nhân: người tham gia được thay bằng mã giả danh tính từ khóa bí mật,
   riêng cho từng khảo sát và không lưu ở đâu. Chỉ có những gì đã được lưu: nhãn lựa chọn, số ký tự, thời điểm, điểm. */
import { createHmac } from 'node:crypto'
import { ok } from '../config/supabase.js'
import { HttpError } from '../middleware/auth.js'
import { currentGroup, localParts, DEFAULT_SETTINGS } from './reward.js'

export const TYPE_LABELS = Object.freeze({ self_report: 'Tự báo cáo', timer: 'Đếm giờ', count_chars: 'Đếm ký tự', choice: 'Chọn một câu trả lời' })
export const DETAIL_HEADERS = ['Mã người tham gia', 'Mã nhiệm vụ', 'Tên nhiệm vụ', 'Cách hoàn thành', 'Câu trả lời', 'Số ký tự', 'Điểm nhận', 'Ngày (giờ VN)', 'Giờ (giờ VN)', 'Thời điểm (ISO)', 'Phút ngủ', 'Lượt mở lại sau giờ chốt', 'Cờ']
export const SUMMARY_HEADERS = ['Mã nhiệm vụ', 'Tên nhiệm vụ', 'Cách hoàn thành', 'Lượt', 'Người', 'Mục', 'Giá trị']
export const NO_ANSWER = 'Không trả lời'
const MISSING = ['42P01', 'PGRST205', 'PGRST204']
const PAGE = 1000, CHUNK = 200
export const MAX_ROWS = 20000

const read = result => {
  if (MISSING.includes(result?.error?.code)) throw new HttpError(503, 'Chạy backend/migrations/009_reward_system.sql để xem thống kê nhiệm vụ')
  return ok(result)
}
const isDate = value => /^\d{4}-\d{2}-\d{2}$/.test(value)

export function parseFilter(query = {}) {
  const task = query.task ? String(query.task) : ''
  if (task && !/^[A-Za-z0-9_-]{2,24}$/.test(task)) throw new HttpError(400, 'Mã nhiệm vụ không hợp lệ')
  const from = query.from ? String(query.from) : '', to = query.to ? String(query.to) : ''
  for (const value of [from, to]) if (value && !isDate(value)) throw new HttpError(400, 'Ngày lọc không hợp lệ')
  if (from && to && from > to) throw new HttpError(400, 'Ngày bắt đầu phải trước ngày kết thúc')
  return { task, from, to }
}

const median = sorted => {
  const mid = Math.floor(sorted.length / 2)
  return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2
}

export function createTaskStatsService(db, { secret = () => process.env.TRACKING_TOKEN_SECRET || process.env.JWT_SECRET } = {}) {
  const pseudonym = (surveyId, profileId) => `P-${createHmac('sha256', secret()).update(`task-answers:${surveyId}:${profileId}`).digest('hex').slice(0, 10)}`

  async function paged(build) {
    const rows = []
    for (let offset = 0; ; offset += PAGE) {
      const page = read(await build().range(offset, offset + PAGE - 1))
      rows.push(...page)
      if (page.length < PAGE) return rows
      if (rows.length >= MAX_ROWS * 5) throw new HttpError(413, 'Dữ liệu quá lớn, hãy lọc theo khoảng ngày')
    }
  }
  async function inChunks(values, build) {
    const rows = []
    for (let i = 0; i < values.length; i += CHUNK) {
      rows.push(...await paged(() => build(values.slice(i, i + CHUNK))))
      if (rows.length >= MAX_ROWS * 5) throw new HttpError(413, 'Dữ liệu quá lớn, hãy lọc theo khoảng ngày')
    }
    return rows
  }

  /** Mọi lượt hoàn thành thuộc khảo sát trong khoảng ngày, kèm định nghĩa nhiệm vụ. */
  async function collect(surveyId, { from, to }) {
    const settings = read(await db.from('reward_settings').select('cycle_days,timezone').eq('id', 'global').maybeSingle())
    const cycleDays = settings?.cycle_days || DEFAULT_SETTINGS.cycle_days
    const tasks = read(await db.from('reward_tasks').select('*'))
    // chỉ người đã từng nộp khảo sát này mới có thể có lượt thuộc về nó
    const members = [...new Set((await paged(() => db.from('tracking_sessions').select('profile_id').eq('survey_id', surveyId).order('completed_at', { ascending: true }))).map(row => row.profile_id))]
    const completions = await inChunks(members, slice => {
      let query = db.from('reward_completions').select('id,profile_id,task_id,task_code,local_date,points,meta,completed_at').in('profile_id', slice)
      if (from) query = query.gte('local_date', from)
      if (to) query = query.lte('local_date', to)
      return query.order('completed_at', { ascending: true }).order('id', { ascending: true })
    })
    const byId = new Map(tasks.map(task => [task.id, task]))
    // Vùng gộp PSQI + HCL-32: lượt làm nhiệm vụ chung thuộc cả hai khảo sát đã quyết định vùng (meta.surveys)
    const direct = row => byId.get(row.task_id)?.survey_id || (row.meta?.surveys?.includes(surveyId) ? surveyId : row.meta?.survey)
    // Bản ghi cũ của nhiệm vụ chung không kèm mã khảo sát: dựng lại khảo sát quyết định nhóm tại đúng thời điểm hoàn thành.
    const unmarked = [...new Set(completions.filter(row => !direct(row)).map(row => row.profile_id))]
    const sessions = unmarked.length ? await inChunks(unmarked, slice => db.from('tracking_sessions').select('profile_id,survey_id,band,band_thresholds,completed_at').in('profile_id', slice).order('completed_at', { ascending: true })) : []
    const legacy = row => currentGroup(sessions.filter(item => item.profile_id === row.profile_id && item.band !== null && new Date(item.completed_at) <= new Date(row.completed_at)), cycleDays)?.session.survey_id
    const mine = completions.filter(row => (direct(row) || legacy(row)) === surveyId)
      .sort((a, b) => new Date(a.completed_at) - new Date(b.completed_at))
    return { mine, tasks, byId, timezone: settings?.timezone || DEFAULT_SETTINGS.timezone }
  }

  function toRow(surveyId, completion, definition, timezone) {
    const minutes = localParts(new Date(completion.completed_at), timezone).minutes
    return {
      participant: pseudonym(surveyId, completion.profile_id), task: completion.task_code, taskName: definition?.name || completion.task_code,
      type: definition?.completion_type || '', answer: completion.meta?.choice ?? '', count: completion.meta?.count ?? null, points: completion.points,
      date: completion.local_date, time: `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`,
      completedAt: new Date(completion.completed_at).toISOString(),
      sleepMinutes: completion.meta?.sleepMinutes ?? null, reopens: completion.meta?.reopens ?? null,
      flags: [...(completion.meta?.flags || []), ...(completion.meta?.paper ? ['paper'] : [])].join(', ')          // chỉ nhà nghiên cứu thấy
    }
  }

  const questionOf = definition => {
    if (definition?.completion_type === 'choice') return definition.instructions || definition.name
    if (definition?.completion_type === 'timer') return definition.choices?.length ? 'Câu hỏi sau khi làm (không bắt buộc)' : 'Hoàn thành khi đủ thời gian đếm giờ'
    if (definition?.completion_type === 'count_chars') return 'Số ký tự đã gõ (không lưu nội dung)'
    return 'Xác nhận đã làm'
  }

  function summarizeTask(code, definition, rows) {
    const own = rows.filter(row => row.task === code)
    const labels = [...new Set([...(definition?.choices || []), ...own.map(row => row.answer).filter(Boolean)])]
    const missing = own.filter(row => !row.answer).length
    const counts = own.map(row => row.count).filter(Number.isFinite).sort((a, b) => a - b)
    return {
      task: code, name: definition?.name || code, type: definition?.completion_type || '', question: questionOf(definition),
      total: own.length, participants: new Set(own.map(row => row.participant)).size, points: own.reduce((sum, row) => sum + row.points, 0),
      answers: labels.length ? [...labels.map(label => ({ label, count: own.filter(row => row.answer === label).length })), ...(missing ? [{ label: NO_ANSWER, count: missing }] : [])] : [],
      chars: counts.length ? { min: counts[0], median: median(counts), average: Math.round(counts.reduce((a, b) => a + b, 0) / counts.length * 10) / 10, max: counts.at(-1) } : null
    }
  }

  /** Báo cáo của một khảo sát: tổng quan, theo ngày, theo nhiệm vụ và từng lượt. `options` liệt kê mọi nhiệm vụ để lọc. */
  async function report(surveyId, query = {}) {
    const filter = parseFilter(query)
    const { mine, tasks, byId, timezone } = await collect(surveyId, filter)
    const definitions = new Map()                                  // mã → định nghĩa; nhiệm vụ riêng của khảo sát hiện cả khi chưa có lượt
    for (const task of tasks.filter(task => task.survey_id === surveyId)) definitions.set(task.code, task)
    for (const row of mine) if (!definitions.has(row.task_code)) definitions.set(row.task_code, byId.get(row.task_id))
    const codes = [...definitions.keys()].sort((a, b) => a.localeCompare(b))
    const chosen = mine.filter(row => !filter.task || row.task_code === filter.task)
    if (chosen.length > MAX_ROWS) throw new HttpError(413, `Có hơn ${MAX_ROWS} bản ghi, hãy lọc theo khoảng ngày`)
    const rows = chosen.map(row => toRow(surveyId, row, byId.get(row.task_id) || definitions.get(row.task_code), timezone))
    const days = [...new Set(rows.map(row => row.date))].sort()
    return {
      filter, rows,
      options: codes.map(code => ({ task: code, name: definitions.get(code)?.name || code })),
      totals: { completions: rows.length, participants: new Set(rows.map(row => row.participant)).size, days: days.length },
      byDay: days.map(date => { const own = rows.filter(row => row.date === date); return { date, total: own.length, participants: new Set(own.map(row => row.participant)).size } }),
      tasks: codes.filter(code => !filter.task || code === filter.task).map(code => summarizeTask(code, definitions.get(code), rows))
    }
  }

  const record = (headers, values) => Object.fromEntries(headers.map((header, i) => [header, values[i]]))
  const detailRecord = row => record(DETAIL_HEADERS, [row.participant, row.task, row.taskName, TYPE_LABELS[row.type] || row.type, row.answer, row.count ?? '', row.points, row.date, row.time, row.completedAt, row.sleepMinutes ?? '', row.reopens ?? '', row.flags])
  /** Bảng tổng hợp dạng dài (mỗi dòng một số đo) để dùng thẳng trong phần mềm phân tích. */
  const summaryRecords = tasks => tasks.flatMap(item => {
    const head = [item.task, item.name, TYPE_LABELS[item.type] || item.type, item.total, item.participants]
    const entries = [
      ...item.answers.map(answer => [answer.label, answer.count]),
      ...(item.chars ? [['Số ký tự: ít nhất', item.chars.min], ['Số ký tự: trung vị', item.chars.median], ['Số ký tự: trung bình', item.chars.average], ['Số ký tự: nhiều nhất', item.chars.max]] : [])
    ]
    return (entries.length ? entries : [['Lượt hoàn thành', item.total]]).map(entry => record(SUMMARY_HEADERS, [...head, ...entry]))
  })

  return { report, detailRecord, summaryRecords }
}
