import { createHash } from 'node:crypto'
import { logActivity } from '../services/activity.js'
import { createCsvFile } from '../services/csv-export.js'
import { loadSurveyExport } from '../services/survey-export.js'
import { createXlsx, createXlsxSheets } from '../services/xlsx-export.js'
import { supabase } from '../config/supabase.js'
import { getSurveyAccess } from '../services/research-projects.js'
import { DETAIL_HEADERS, SUMMARY_HEADERS, createTaskStatsService } from '../services/task-stats.js'

const safeFilename = value => (String(value || 'survey').normalize('NFKD').replace(/[\u0300-\u036f]/g, '')
  .replace(/[^a-zA-Z0-9_-]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60) || 'survey')

function sendExport(res, survey, exportedAt, content, extension, contentType, kind = 'responses') {
  const checksum = createHash('sha256').update(content).digest('hex')
  const filename = `${safeFilename(survey.title)}-${kind}-${exportedAt.slice(0, 10)}.${extension}`
  res.set({
    'Content-Type': contentType,
    'Content-Disposition': `attachment; filename="${filename}"`,
    'Cache-Control': 'private, no-store',
    'X-Content-Type-Options': 'nosniff',
    'X-Content-SHA256': checksum
  })
  res.send(content)
}

export async function surveyCsv(req, res) {
  const { survey, exportedAt, headers, rows } = await loadSurveyExport(req.params.surveyId, req.user.id, req.query)
  await logActivity(req, 'export.csv', { type: 'survey', id: survey.id, label: survey.title }, { rows: rows.length })
  sendExport(res, survey, exportedAt, createCsvFile(headers, rows), 'csv', 'text/csv; charset=utf-8')
}

export async function surveyXlsx(req, res) {
  const { survey, exportedAt, headers, rows } = await loadSurveyExport(req.params.surveyId, req.user.id, req.query)
  const content = await createXlsx(headers, rows, exportedAt)
  await logActivity(req, 'export.xlsx', { type: 'survey', id: survey.id, label: survey.title }, { rows: rows.length })
  sendExport(res, survey, exportedAt, content, 'xlsx',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet')
}

/* ---- thống kê câu trả lời nhiệm vụ: chỉ chủ sở hữu và researcher của khảo sát (như xuất phản hồi); viewer, reviewer nhận 404 */
async function loadStats(req) {
  const { survey } = await getSurveyAccess(req.params.surveyId, req.user.id, ['owner', 'researcher'])
  const service = createTaskStatsService(supabase)
  return { survey, service, report: await service.report(survey.id, req.query) }
}
const SHOWN = 200

export async function taskStats(req, res) {
  const { report } = await loadStats(req)
  res.set('Cache-Control', 'private, no-store')
  res.json({ ...report, rows: report.rows.slice(-SHOWN).reverse() })
}

async function sendStats(req, res, format, contentType, build) {
  const { survey, service, report } = await loadStats(req)
  const exportedAt = new Date().toISOString()
  const content = await build(service, report, exportedAt)
  await logActivity(req, 'export.task_answers', { type: 'survey', id: survey.id, label: survey.title }, { rows: report.rows.length, format, task: report.filter.task || 'all' })
  sendExport(res, survey, exportedAt, content, format, contentType, `task-stats${report.filter.task ? `-${report.filter.task}` : ''}`)
}

export const taskStatsCsv = (req, res) => sendStats(req, res, 'csv', 'text/csv; charset=utf-8',
  (service, report) => createCsvFile(DETAIL_HEADERS, report.rows.map(service.detailRecord)))

export const taskStatsXlsx = (req, res) => sendStats(req, res, 'xlsx', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  (service, report, exportedAt) => createXlsxSheets([
    { name: 'Tổng hợp', headers: SUMMARY_HEADERS, rows: service.summaryRecords(report.tasks) },
    { name: 'Chi tiết', headers: DETAIL_HEADERS, rows: report.rows.map(service.detailRecord) }
  ], exportedAt))
