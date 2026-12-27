// Cách tính điểm mới (Cach_tinh_diem_moi_va_giai_phap_moi.md): vùng gộp PSQI + HCL-32 và nhiệm vụ Đỏ hai bước.
import test from 'node:test'
import assert from 'node:assert/strict'
import { createRewardService, zonePool } from '../src/services/reward.js'
import { SEED_TASKS } from '../src/services/reward-seed-tasks.js'
import { currentZone, zoneFor } from '../src/services/zones.js'
import { FLOWS, flowDate, pendingState, signalsEnabled, sleepRecord, confirmHint } from '../src/services/task-flows.js'
import { PREVIOUS, planScoringUpdate } from '../src/services/scoring-update.js'
import { createTaskStatsService, DETAIL_HEADERS } from '../src/services/task-stats.js'
import { createFakeDb } from './helpers/fake-db.js'

process.env.JWT_SECRET ||= 'test-secret-zones'
const ADMIN = '11111111-1111-4111-8111-111111111111', P = '22222222-2222-4222-8222-222222222222'
const PSQI = '33333333-3333-4333-8333-333333333333', HCL = '55555555-5555-4555-8555-555555555555'
const vn = (day, time) => new Date(`2026-11-${String(day).padStart(2, '0')}T${time}:00+07:00`)
const session = (survey, score, day = 10, over = {}) => ({ id: `${survey}-${day}-${score}`, profile_id: P, survey_id: survey, score, band: null, completed_at: vn(day, '09:00').toISOString(),
  scoring_snapshot: { method: 'instrument', instrument: survey === PSQI ? 'psqi' : 'hcl32' }, ...over })
const ON = { enabled: true, consentUpdatedBy: 'Người thử (chỉ trong test)', consentUpdatedAt: '2026-12-27', quickChoiceMs: 2000 }

async function boot({ sessions = [session(PSQI, 8), session(HCL, 20)], now = vn(18, '12:00'), signals, configs = {} } = {}) {
  let current = now
  const db = createFakeDb({
    tracking_profiles: [{ id: P }], tracking_sessions: sessions,
    survey_tracking_configs: [{ survey_id: PSQI, rewards_enabled: true, bands: { supportText: 'Phòng A' } }, { survey_id: HCL, rewards_enabled: true, ...configs.hcl }],
    reward_settings: [], reward_tasks: [], reward_task_starts: [], reward_completions: []
  }, { unique: { reward_completions: [['profile_id', 'task_id', 'local_date', 'slot']], reward_tasks: [['code']] }, cascade: {} })
  const service = createRewardService(db, { clock: () => current, ...(signals ? { signals } : {}) })
  for (const task of SEED_TASKS) await service.createTask(task, ADMIN)
  const at = (day, time) => { current = vn(day, time) }
  const task = async code => (await service.today(P)).tasks.find(item => item.code === code)
  return { db, service, at, task }
}

test('zones: one risk is yellow, both are red; PSQI <= 5 with HCL >= 14 is yellow', () => {
  const cases = [[5, 13, 'green'], [6, 13, 'yellow'], [5, 14, 'yellow'], [6, 14, 'red'], [6, null, 'yellow'], [5, null, 'green'], [null, 14, 'yellow'], [null, 13, 'green']]
  for (const [psqi, hcl32, tier] of cases) assert.equal(zoneFor({ psqi, hcl32 }), tier, `${psqi}/${hcl32}`)
})

test('zones hold for a cycle, but the second instrument counts as soon as it arrives', () => {
  const rows = list => list.map(([instrument, score, day]) => ({ instrument, score, completed_at: vn(day, '09:00').toISOString() }))
  assert.equal(currentZone(rows([['psqi', 8, 1]]), 14).tier, 'yellow')
  assert.equal(currentZone(rows([['psqi', 8, 1], ['hcl32', 20, 3]]), 14).tier, 'red')
  assert.equal(currentZone(rows([['psqi', 8, 1], ['psqi', 2, 5]]), 14).tier, 'yellow', 'làm lại sớm không đổi vùng')
  assert.equal(currentZone(rows([['psqi', 8, 1], ['psqi', 2, 16]]), 14).tier, 'green', 'sau một chu kỳ thì tính lại')
  assert.equal(currentZone(rows([['psqi', null, 1]]), 14), null)
})

test('a student is red only with both surveys; red and green never come out empty when routed through HCL', async () => {
  const red = await boot()
  const view = await red.service.today(P)
  assert.equal(view.group.tier, 'red'); assert.deepEqual(view.tasks.map(task => task.code), ['R-01', 'R-02', 'R-03', 'R-04', 'R-05'])
  assert.equal(view.support, 'Phòng A', 'kênh hỗ trợ lấy từ khảo sát có cấu hình')
  const onlyPsqi = await boot({ sessions: [session(PSQI, 8)] })
  assert.equal((await onlyPsqi.service.today(P)).group.tier, 'yellow')
  const green = await boot({ sessions: [session(HCL, 5)] })
  await green.service.createSurveyTask(HCL, { name: 'Bản sao vàng', audience: ['yellow'] }, ADMIN)
  assert.deepEqual((await green.service.today(P)).tasks.map(task => task.code), ['G-01', 'G-02', 'G-03'])
  const yellow = await boot({ sessions: [session(HCL, 15)] })
  const own = await yellow.service.createSurveyTask(HCL, { name: 'Bản sao vàng', audience: ['yellow'] }, ADMIN)
  assert.deepEqual((await yellow.service.today(P)).tasks.map(task => task.code), [own.code])
  assert.deepEqual(zonePool([{ survey_id: HCL, audience: ['yellow'], id: 'own' }, { audience: ['red'], id: 'global' }], [HCL], 'red').map(task => task.id), ['global'])
})

test('rewards need at least one of the deciding surveys to have rewards on', async () => {
  const off = await boot({ sessions: [session(HCL, 20)], configs: { hcl: { rewards_enabled: false } } })
  assert.equal((await off.service.today(P)).enabled, false)
})

test('R-01 started after 18:00 is only confirmable the next morning', () => {
  const flow = FLOWS['R-01'], late = { date: '2026-12-18', minutes: 20 * 60 }
  assert.equal(pendingState(flow, late, { date: '2026-12-18', minutes: 20 * 60 + 1 }), 'waiting')
  assert.equal(pendingState(flow, late, { date: '2026-12-19', minutes: 7 * 60 }), 'confirm')
  assert.match(confirmHint(flow, late), /sáng hôm sau/)
})

test('R-01: choose now, confirm in the evening or next morning; two days give two awards on their own dates', async () => {
  const { db, service, at, task } = await boot()
  await assert.rejects(service.complete(P, 'R-01', { choice: 'Nhờ người hỗ trợ' }), { status: 409 })
  await service.start(P, 'R-01')
  assert.equal((await task('R-01')).flow.step, 'waiting')
  await assert.rejects(service.complete(P, 'R-01', { choice: 'Nhờ người hỗ trợ' }), /Chưa đến lúc/)
  at(19, '08:00')
  assert.equal((await task('R-01')).flow.step, 'confirm')
  assert.equal((await task('R-01')).flow.earlier, true, 'sao tính cho hôm qua')
  await assert.rejects(service.complete(P, 'R-01', { choice: 'chữ tự do' }), { status: 400 })
  const first = await service.complete(P, 'R-01', { choice: 'Nhờ người hỗ trợ', dwellMs: 5 })
  assert.equal(first.points, 30); assert.equal(first.earlier, true)
  assert.equal((await task('R-01')).flow.step, 'start', 'hôm nay vẫn làm được lượt mới')
  await service.start(P, 'R-01'); at(19, '18:30')
  assert.equal((await service.complete(P, 'R-01', { choice: 'Hoãn một việc phụ' })).points, 30)
  assert.deepEqual(db.rowsOf('reward_completions').map(row => row.local_date), ['2026-11-18', '2026-11-19'])
  assert.equal(db.rowsOf('reward_completions')[0].meta.flags, undefined, 'tín hiệu đang tắt thì không gắn cờ')
  assert.equal((await task('R-01')).completed, true)
})

test('a two-step task that is never confirmed lapses without penalty and can be started again', async () => {
  const { db, service, at, task } = await boot()
  await service.start(P, 'R-01'); at(19, '12:30')
  await assert.rejects(service.complete(P, 'R-01', { choice: 'Hoãn một việc phụ' }), /qua khung/)
  assert.equal((await task('R-01')).flow.step, 'start')
  await service.start(P, 'R-01')
  assert.equal(db.rowsOf('reward_task_starts').length, 1)
  await service.cancelStart(P, 'R-01')
  assert.equal(db.rowsOf('reward_task_starts').length, 0)
  assert.equal(db.rowsOf('reward_completions').length, 0)
})

test('R-02: activate after 22:30, check in next morning; reopen counts are kept only when signals are on', async () => {
  for (const [signals, expected] of [[undefined, undefined], [ON, 3]]) {
    const { db, service, at, task } = await boot({ signals })
    await assert.rejects(service.start(P, 'R-02'), /22:30–23:59/)
    at(18, '22:45'); await service.start(P, 'R-02')
    assert.equal(Boolean((await task('R-02')).flow.countReopens), Boolean(signals))
    await assert.rejects(service.complete(P, 'R-02', { confirmed: true }), /Chưa đến lúc/)
    at(19, '07:00')
    await assert.rejects(service.complete(P, 'R-02', {}), { status: 400 })
    assert.equal((await service.complete(P, 'R-02', { confirmed: true, reopens: 3 })).points, 25)
    assert.equal(db.rowsOf('reward_completions')[0].meta.reopens, expected)
  }
})

test('R-04: bedtime after midnight counts for the previous evening; duration subtracts the time to fall asleep; outliers are flagged silently', async () => {
  const { db, service, at, task } = await boot()
  at(19, '00:30'); await service.start(P, 'R-04')
  at(19, '07:30')
  assert.equal((await task('R-04')).flow.step, 'confirm')
  const result = await service.complete(P, 'R-04', { latency: '15–30 phút' })
  assert.equal(result.points, 35); assert.equal(JSON.stringify(result).includes('flag'), false)
  const [row] = db.rowsOf('reward_completions')
  assert.equal(row.local_date, '2026-11-18'); assert.equal(row.meta.sleepMinutes, 7 * 60 - 23); assert.equal(row.meta.flags, undefined)
  assert.deepEqual(sleepRecord(vn(18, '23:00'), vn(19, '00:00'), 'Dưới 15 phút').flags, ['outlier_sleep'])
  assert.deepEqual(sleepRecord(vn(18, '19:00'), vn(19, '13:00'), 'Dưới 15 phút').flags, ['outlier_sleep'])
})

test('R-05: paper needs three taps and stores no count; typing still stores only the count', async () => {
  const paper = await boot()
  await assert.rejects(paper.service.complete(P, 'R-05', { paper: true, taps: 2 }), { status: 400 })
  assert.equal((await paper.service.complete(P, 'R-05', { paper: true, taps: 3, text: 'riêng tư' })).points, 20)
  assert.equal(paper.db.rowsOf('reward_completions')[0].meta.paper, true)
  assert.doesNotMatch(JSON.stringify(paper.db.rowsOf('reward_completions')), /riêng tư|count/)
})

test('red tasks are worth 130 but one day never pays more than the shared cap of 85, nor a week more than 250', async () => {
  const { service, at } = await boot()
  let week = 0
  for (const day of [16, 17, 18]) {
    at(day, '22:45')
    for (const code of ['R-01', 'R-02', 'R-04']) await service.start(P, code)
    at(day, '23:00'); await service.start(P, 'R-03'); at(day, '23:04')
    let paid = (await service.complete(P, 'R-03', {})).points + (await service.complete(P, 'R-05', { paper: true, taps: 3 })).points
    at(day + 1, '07:00')
    paid += (await service.complete(P, 'R-01', { choice: 'Hoãn một việc phụ' })).points
    paid += (await service.complete(P, 'R-02', { confirmed: true })).points + (await service.complete(P, 'R-04', { latency: 'Dưới 15 phút' })).points
    assert.ok(paid <= 85, String(paid)); week += paid
  }
  assert.equal(week, 250)
})

test('flow helpers: windows, lapsing and the signals switch', () => {
  const sleep = FLOWS['R-04']
  assert.equal(flowDate(sleep, { date: '2026-11-19', minutes: 30 }), '2026-11-18')
  assert.equal(flowDate(sleep, { date: '2026-11-18', minutes: 22 * 60 }), '2026-11-18')
  assert.equal(pendingState(sleep, { date: '2026-11-18', minutes: 22 * 60 }, { date: '2026-11-19', minutes: 15 * 60 }), 'lapsed')
  assert.equal(signalsEnabled(), false, 'mặc định tắt trong kho mã')
  assert.equal(signalsEnabled({ enabled: true, consentUpdatedBy: ' ', consentUpdatedAt: '2026-12-27' }), false)
})

test('update plan: previous Y-01 and red rows (including survey copies) are replaced, admin edits kept, repeatable', () => {
  const row = (code, over = {}) => ({ id: code, code, audience: ['x'], sort_order: 1, is_active: true, choices: null, ...PREVIOUS[code.slice(0, 4)], ...over })
  const existing = [row('Y-01'), row('Y-01-31ca878813ca'), row('R-01'), row('R-03', { name: 'Admin sửa' }), { code: 'G-01' }, { code: 'Y-02' }]
  const plan = planScoringUpdate(existing)
  assert.deepEqual(plan.map(item => [item.current.code, item.action]), [['Y-01', 'update'], ['Y-01-31ca878813ca', 'update'], ['R-01', 'update'], ['R-03', 'keep']])
  assert.deepEqual([plan[1].task.window_start, plan[1].task.window_end, plan[2].task.points], ['12:00', '14:30', 30])
  const after = plan.filter(item => item.action === 'update').map(item => ({ ...item.current, ...item.task }))
  assert.deepEqual(planScoringUpdate(after).map(item => item.action), ['same', 'same', 'same'])
})

test('statistics: a shared task counts for both deciding surveys and exports sleep and flags for researchers only', async () => {
  const { db, service, at } = await boot()
  await service.start(P, 'R-04'.replace('R-04', 'R-03')); at(18, '12:04'); await service.complete(P, 'R-03', {})
  at(18, '22:00'); await service.start(P, 'R-04'); at(19, '06:00'); await service.complete(P, 'R-04', { latency: 'Dưới 15 phút' })
  const stats = createTaskStatsService(db)
  for (const survey of [PSQI, HCL]) assert.equal((await stats.report(survey)).rows.length, 2)
  const record = stats.detailRecord((await stats.report(HCL)).rows.find(row => row.task === 'R-04'))
  assert.equal(record['Phút ngủ'], 472); assert.deepEqual(Object.keys(record), DETAIL_HEADERS)
})
