/* Logic thuần của thế giới 3D: không import three.js, không đụng DOM, test được bằng node.
   Quy tắc: không có thất bại, không đếm ngược, không ngẫu nhiên; tiến độ chỉ tăng. */

export const PHYSICS = Object.freeze({ swim: 0.55, walk: 4.2, run: 7, gravity: 20, jump: 7.8, step: 0.55, radius: 0.3, maxRise: 1.2 })

const KEYS = {
  KeyW: 'forward', ArrowUp: 'forward', KeyS: 'back', ArrowDown: 'back', KeyA: 'left', ArrowLeft: 'left', KeyD: 'right', ArrowRight: 'right',
  ShiftLeft: 'run', ShiftRight: 'run', Space: 'jump', KeyE: 'interact', KeyQ: 'camLeft', KeyR: 'camRight'
}
export const keyAction = code => KEYS[code] || null

/** Hướng đi trên mặt đất theo góc camera. yaw = 0: camera ở phía +z nhìn về -z. */
export function moveVector(pressed, yaw, stick = { x: 0, y: 0 }) {
  const forward = (pressed.has('forward') ? 1 : 0) - (pressed.has('back') ? 1 : 0) - stick.y
  const side = (pressed.has('right') ? 1 : 0) - (pressed.has('left') ? 1 : 0) + stick.x
  let x = -Math.sin(yaw) * forward + Math.cos(yaw) * side
  let z = -Math.cos(yaw) * forward - Math.sin(yaw) * side
  const length = Math.hypot(x, z)
  if (length > 1) { x /= length; z /= length }
  return { x, z, run: pressed.has('run') || Math.hypot(stick.x, stick.y) > 0.92 }
}

const corners = (x, z, r) => [[x - r, z - r], [x + r, z - r], [x - r, z + r], [x + r, z + r]]

/** Đứng được ở (x, z) khi đang ở độ cao y: mọi góc có mặt đất và không cao hơn một bậc. */
export function canOccupy(world, x, z, y) {
  return corners(x, z, PHYSICS.radius).every(([cx, cz]) => { const h = world.heightAt(cx, cz); return h !== null && h <= y + PHYSICS.step })
}

export function groundAt(world, x, z) {
  let ground = null
  for (const [cx, cz] of corners(x, z, PHYSICS.radius)) { const h = world.heightAt(cx, cz); if (h !== null && (ground === null || h > ground)) ground = h }
  return ground
}

export const spawnPlayer = (world, spawn) => ({ x: spawn.x, z: spawn.z, y: groundAt(world, spawn.x, spawn.z) ?? 0, vy: 0, onGround: true, facing: spawn.facing ?? Math.PI, moving: false })

/** Đang ở trong vùng nước bơi được (đi vào được, chậm hơn, không bao giờ chìm hay thua). */
export const inWater = (world, x, z) => (world.map?.water || []).some(pool => Math.hypot(x - pool.x, z - pool.z) < pool.r)

/** Một bước mô phỏng. Chia nhỏ dt để không xuyên tường khi máy chậm. Trả đối tượng mới. */
export function stepPlayer(player, input, dt, world) {
  let state = { ...player }
  let left = Math.min(Math.max(dt, 0), 0.25)
  let jump = Boolean(input.jump)
  while (left > 1e-6) {
    const t = Math.min(left, 1 / 60)
    left -= t
    const speed = (input.run ? PHYSICS.run : PHYSICS.walk) * (inWater(world, state.x, state.z) ? PHYSICS.swim : 1)
    const nx = state.x + input.x * speed * t, nz = state.z + input.z * speed * t
    if (nx !== state.x && canOccupy(world, nx, state.z, state.y)) state.x = nx
    if (nz !== state.z && canOccupy(world, state.x, nz, state.y)) state.z = nz
    if (jump && state.onGround) { state.vy = PHYSICS.jump; state.onGround = false }
    jump = false
    state.vy -= PHYSICS.gravity * t
    state.y += state.vy * t
    const ground = groundAt(world, state.x, state.z) ?? 0
    if (state.y <= ground) { state.y = ground; state.vy = 0; state.onGround = true } else state.onGround = false
  }
  state.moving = Math.hypot(input.x, input.z) > 0.05
  if (state.moving) state.facing = Math.atan2(input.x, input.z)
  return state
}

/** Điểm tương tác gần nhất trong tầm (khoảng cách tính tới mép vật). */
export function nearestTarget(targets, player) {
  let best = null, bestGap = Infinity
  for (const target of targets) {
    const gap = Math.hypot(target.x - player.x, target.z - player.z) - target.radius
    if (gap <= 0 && gap < bestGap && Math.abs((target.y ?? 0) - player.y) < 2.5) { best = target; bestGap = gap }
  }
  return best
}

export const touches = (item, player, reach = 0.9) => Math.hypot(item.x - player.x, item.z - player.z) <= reach && Math.abs(item.y - player.y) < 1.2

/** Các ô tới được từ điểm xuất phát bằng đi bộ, nhảy lên bậc ≤ maxRise và bước xuống (dùng để kiểm thử bản đồ). */
export function reachableCells(world, start, cell = 0.4) {
  const key = (i, j) => `${i},${j}`
  const origin = [Math.round(start.x / cell), Math.round(start.z / cell)]
  const seen = new Map([[key(...origin), { x: origin[0] * cell, z: origin[1] * cell, y: groundAt(world, origin[0] * cell, origin[1] * cell) }]])
  const queue = [origin]
  while (queue.length) {
    const [i, j] = queue.shift()
    const here = seen.get(key(i, j))
    for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const ni = i + di, nj = j + dj
      if (seen.has(key(ni, nj))) continue
      const x = ni * cell, z = nj * cell
      if (!canOccupy(world, x, z, here.y + PHYSICS.maxRise - PHYSICS.step)) continue
      seen.set(key(ni, nj), { x, z, y: groundAt(world, x, z) })
      queue.push([ni, nj])
    }
  }
  return [...seen.values()]
}

/* ---------------------------------------------------------------- trùm: làm dịu, không thể thua */
export const ORDER_LANTERNS = Object.freeze([3, 1, 5, 2, 4])          // thứ tự bày cố định, không ngẫu nhiên

export const createCalm = (game, goal) => ({ game, goal, progress: 0, lastCycle: -1, found: [] })
export const isCalm = calm => calm.progress >= calm.goal
const advance = (calm, patch) => ({ ...calm, ...patch, progress: Math.min(calm.goal, calm.progress + 1) })

/** Thở cùng: bấm trong nhịp hít vào được tính một lần mỗi chu kỳ 8 giây. Bấm lúc khác không mất gì. */
export function calmBreath(calm, elapsedSeconds, phaseKey) {
  const cycle = Math.floor(elapsedSeconds / 8)
  if (isCalm(calm) || phaseKey !== 'inhale' || cycle === calm.lastCycle) return calm
  return advance(calm, { lastCycle: cycle })
}
/** Thắp đèn từ nhỏ tới lớn. Chọn đèn khác thì chưa thắp, không mất tiến độ. */
export function calmOrder(calm, value) {
  if (isCalm(calm) || value !== calm.progress + 1) return calm
  return advance(calm, {})
}
export function calmOrb(calm, id) {
  if (isCalm(calm) || calm.found.includes(id)) return calm
  return advance(calm, { found: [...calm.found, id] })
}

/* ---------------------------------------------------------------- điểm hoạt động: việc hôm nay nằm ở đâu trong thế giới */
/** Mã gốc của bản sao riêng theo khảo sát (Y-01-<12 hex> → Y-01), khớp Village.baseCode. */
const baseCode = code => String(code || '').replace(/^([GRY]-\d{2})-[0-9a-f]{12}$/, '$1')

/** Gán MỌI việc hôm nay vào một điểm của bản đồ đang đứng (công trình dù chưa xây, nhân vật, hoặc bảng việc).
 *  Thứ tự: mã gốc → mini-game → cách hoàn thành → nhân vật của bản đồ → bảng việc. Không ngẫu nhiên, không phụ thuộc Sao.
 *  rules: { byCode, byGame, byType } từ stories.js. Trả Map mã việc → 'building:x' | 'npc:id' | 'board:'. */
export function placeActivities(tasks, map, rules, built = new Set()) {
  const present = new Set([...Object.keys(map.buildings).filter(key => built.has(key)).map(key => `building:${key}`), ...map.npcs.map(npc => `npc:${npc.id}`)])
  const corners = map.activities || []
  for (const item of corners) present.add(`play:${item.id}`)
  const resolve = list => (list || []).flatMap(token => {                  // 'play:<kiểu>' → góc cùng kiểu trên bản đồ này
    if (!token.startsWith('play:')) return [token]
    return corners.filter(item => item.kind === token.slice(5)).map(item => `play:${item.id}`)
  })
  const load = new Map(), placed = new Map()
  const put = (task, spot) => { placed.set(task.code, spot); load.set(spot, (load.get(spot) || 0) + 1) }
  const quietest = spots => spots.reduce((best, spot) => (load.get(spot) || 0) < (load.get(best) || 0) ? spot : best, spots[0])
  const rest = []
  for (const task of tasks) {                                    // việc có mã quen được giữ chỗ trước
    const spot = resolve(rules.byCode[baseCode(task.code)]).find(item => present.has(item))
    if (spot) put(task, spot); else rest.push(task)
  }
  for (const task of rest) {
    const matches = [rules.byGame[task.game], rules.byType[task.completionType]]
      .map(list => resolve(list).filter(item => present.has(item))).find(list => list.length)
    const people = map.npcs.map(npc => `npc:${npc.id}`)
    put(task, matches ? quietest(matches) : people.length ? quietest(people) : 'board:')
  }
  return placed
}

/** Nhân vật "trao Sao" cho một điểm: chính nhân vật đó, hoặc người đứng gần điểm nhất; không có ai thì null. */
export function giverFor(map, spot) {
  const [kind, arg] = String(spot).split(':')
  if (kind === 'npc') return map.npcs.find(npc => npc.id === arg) || null
  const at = kind === 'building' ? map.buildings[arg] : kind === 'play' ? map.activities?.find(item => item.id === arg) : map.board
  if (!at) return map.npcs[0] || null
  return map.npcs.reduce((best, npc) => !best || Math.hypot(npc.x - at.x, npc.z - at.z) < Math.hypot(best.x - at.x, best.z - at.z) ? npc : best, null)
}

/* ---------------------------------------------------------------- góc máy cho cảnh */
const VIEW_YAWS = [0, 0.7, -0.7, 1.3, -1.3, 2, -2, 2.6, -2.6, Math.PI]
/** Số điểm trên đường nhìn (từ camera tới nơi đang xem) bị tán cây, công trình, cổng hay gò đất chắn. 0 = nhìn rõ. */
export function viewBlocked(world, target, { yaw, pitch, distance }) {
  const aim = (target.y ?? 0) + 1.2, portal = world.map?.portal
  const tall = [...(world.solids || []).map(s => s.hx === 0.45 && s.hz === 0.45 ? { ...s, hx: 1.3, hz: 1.3, h: s.h + 0.3 } : s), ...(portal ? [{ x: portal.x, z: portal.z, hx: 1.4, hz: 0.5, h: (portal.y ?? 0) + 3.8 }] : [])]
    .filter(s => Math.hypot(s.x - target.x, s.z - target.z) > 0.3)           // không tính chính nơi đang xem
  let blocked = 0
  for (let i = 3; i <= 20; i++) {
    const along = distance * i / 20, flat = along * Math.cos(pitch), y = aim + along * Math.sin(pitch)
    const x = target.x + Math.sin(yaw) * flat, z = target.z + Math.cos(yaw) * flat
    if ((world.terrainAt?.(x, z) ?? -9) > y - 0.3 || tall.some(s => Math.abs(x - s.x) <= s.hx + 0.35 && Math.abs(z - s.z) <= s.hz + 0.35 && y <= s.h + 0.2)) blocked++
  }
  return blocked
}
/** Góc máy gần góc mong muốn nhất mà vẫn nhìn rõ; hết cách thì nâng máy lên cao hơn. Không ngẫu nhiên. */
export function sceneView(world, target, preferred, distance) {
  let best = null
  for (const pitch of [0.42, 0.65, 0.9]) for (const turn of VIEW_YAWS) {
    const view = { yaw: preferred + turn, pitch, distance }, blocked = viewBlocked(world, target, view)
    if (!best || blocked < best.blocked) best = { ...view, blocked }
    if (!blocked) return best
  }
  return best
}

/* ---------------------------------------------------------------- hoạt động với môi trường: chỉ tiến lên, không thể thua */
export const PLAY_GOALS = Object.freeze({ rest: 4, water: 6, pick: 6, gaze: 3, swim: 8, breathe: 3, light: 5, discover: 6 })
export const createPlay = kind => ({ kind, goal: PLAY_GOALS[kind] || 3, progress: 0, found: [], side: null, lastCycle: -1 })
export const isPlayed = play => play.progress >= play.goal
/** input: { id } cho việc chạm từng món, { side } khi bơi, { elapsed, phase } khi thở. Thao tác không khớp thì giữ nguyên. */
export function playStep(play, input = {}) {
  if (isPlayed(play)) return play
  const forward = patch => ({ ...play, ...patch, progress: play.progress + 1 })
  if (play.kind === 'pick' || play.kind === 'light' || play.kind === 'discover')
    return Number.isInteger(input.id) && input.id >= 0 && input.id < play.goal && !play.found.includes(input.id) ? forward({ found: [...play.found, input.id] }) : play
  if (play.kind === 'swim') return ['left', 'right'].includes(input.side) && input.side !== play.side ? forward({ side: input.side }) : play
  if (play.kind === 'breathe') {
    const cycle = Math.floor(input.elapsed / 8)
    return input.phase === 'inhale' && cycle !== play.lastCycle ? forward({ lastCycle: cycle }) : play
  }
  return forward({})
}

export { baseCode }

const minutes = value => Number(value.slice(0, 2)) * 60 + Number(value.slice(3, 5))
export const DAY_PARTS = Object.freeze([['morning', 'Buổi sáng'], ['noon', 'Buổi trưa'], ['any', 'Trong ngày'], ['evening', 'Buổi tối']])
const EVENING_CODES = ['Y-03', 'G-01', 'R-02', 'R-04', 'R-05']                      // việc trước giờ ngủ (chỉ để xếp sổ tay, không khóa giờ)
/** Việc thuộc lúc nào trong ngày: theo khung giờ của nhiệm vụ; không có khung giờ thì theo bản chất việc. */
export function dayPart(task) {
  if (task.flow?.step === 'confirm') return 'morning'                         // việc hai bước đang chờ xác nhận
  const window = task.window
  if (window?.start && window?.end) {
    if (minutes(window.start) >= minutes('18:00')) return 'evening'
    if (minutes(window.end) <= minutes('12:00')) return 'morning'
    if (minutes(window.start) >= minutes('10:00') && minutes(window.end) <= minutes('15:00')) return 'noon'
    return 'any'
  }
  return EVENING_CODES.includes(baseCode(task.code)) ? 'evening' : 'any'
}
/** Trạng thái hiển thị theo giờ địa phương `now` ('HH:MM'). Việc được làm hay không vẫn do máy chủ quyết định (task.available). */
export function taskStatus(task, now) {
  if (task.completed) return { key: 'done', text: 'Đã làm hôm nay' }
  if (task.startedAt) return { key: 'running', text: 'Đang đếm giờ' }
  if (task.flow?.step === 'confirm') return { key: 'open', text: 'Chờ bạn xác nhận' }
  if (task.flow?.step === 'waiting') return { key: 'closed', text: 'Đã ghi, chờ xác nhận' }
  const window = task.window
  if (task.available) return { key: 'open', text: window ? `Đang mở đến ${window.end}` : 'Đang mở' }
  if (window?.start && minutes(now) < minutes(window.start)) return { key: 'later', text: `Mở từ ${window.start}` }
  return { key: 'closed', text: window ? `Mở trong khung ${window.start}–${window.end}` : 'Chưa mở' }        // đã qua giờ hôm nay: không đánh dấu, không trách
}
/** Cảnh của việc đếm giờ tiến đúng bằng thời gian thật đã trôi, không bao giờ nhanh hơn. */
export function timerProgress(startedAt, minSeconds, now = Date.now()) {
  if (!startedAt || !(minSeconds > 0)) return 0
  return Math.min(1, Math.max(0, (now - new Date(startedAt).getTime()) / 1000 / minSeconds))
}
/** Màu khung lời dẫn theo lúc trong ngày của việc; null thì dùng không khí của nơi đó. (Trời trong cảnh đi theo giờ thật, xem daylight.) */
export const PART_MOOD = Object.freeze({ morning: 'tea', noon: 'leaf', evening: 'night', any: null })

/* ---------------------------------------------------------------- trời sáng tối theo giờ thật (giờ Việt Nam) */
export function vnHour(date = new Date()) {
  const [hour, minute] = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Ho_Chi_Minh', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(date).split(':').map(Number)
  return hour + minute / 60
}
/** Các mốc trong ngày: đêm → bình minh → ngày → hoàng hôn → đêm; giữa hai mốc đổi dần. */
const SKY_KEYS = [[0, 'night'], [4.5, 'night'], [6, 'dawn'], [7.5, 'day'], [16, 'day'], [17.75, 'sunset'], [19.25, 'night'], [24, 'night']]
const SKIES = { night: { sky: '#1C1940', fog: '#262251', light: 0.5, tint: '#8F98E8' }, dawn: { sky: '#FFD5C4', fog: '#FFE3D8', light: 0.88, tint: '#FFE3CF' }, sunset: { sky: '#F5A992', fog: '#F8C2AE', light: 0.82, tint: '#FFC79E' } }      // tint: màu ánh sáng chiếu lên cảnh
const mix = (a, b, k) => `#${[1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - k) + parseInt(b.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('')}`
/** Trời, sương và độ sáng của một bản đồ lúc `hour` (0–24). Ban ngày giữ màu riêng của bản đồ (rừng đêm thì sáng lên). */
export function daylight(hour, theme) {
  const time = ((hour % 24) + 24) % 24
  const next = SKY_KEYS.findIndex(([at]) => at > time), [from, a] = SKY_KEYS[next - 1], [to, b] = SKY_KEYS[next]
  const day = theme.light >= 0.9 ? { sky: theme.sky, fog: theme.fog, light: theme.light, tint: '#FFFFFF' } : { sky: '#AFD3E6', fog: '#C6E0EC', light: 0.95, tint: '#FFFFFF' }
  const one = SKIES[a] || day, two = SKIES[b] || day, k = (time - from) / (to - from)
  const light = one.light + (two.light - one.light) * k
  return { sky: mix(one.sky, two.sky, k), fog: mix(one.fog, two.fog, k), tint: mix(one.tint, two.tint, k), light, night: light < 0.68 }
}

export const spotKey = target => target.kind === 'quests' ? 'board:' : `${target.kind}:${target.arg}`

/* ---------------------------------------------------------------- thành tích cá nhân (không so sánh với ai) */
export function achievements({ completions = 0, activeDays = 0 }, maps = []) {
  const list = [
    { id: 'first', title: 'Việc nhỏ đầu tiên', done: completions >= 1 },
    { id: 'five', title: 'Năm việc nhỏ', done: completions >= 5 },
    { id: 'fifteen', title: 'Mười lăm việc nhỏ', done: completions >= 15 },
    { id: 'thirty', title: 'Ba mươi việc nhỏ', done: completions >= 30 },
    { id: 'days3', title: 'Ghé làng ba ngày', done: activeDays >= 3 },
    { id: 'days7', title: 'Ghé làng bảy ngày', done: activeDays >= 7 }
  ]
  for (const map of maps) {
    list.push({ id: `map-${map.id}`, title: `Đặt chân tới ${map.name}`, done: map.open })
    list.push({ id: `gather-${map.id}`, title: `Đủ kho báu ở ${map.name}`, done: map.treasures.length > 0 && map.treasures.every(item => item.found) })
    list.push({ id: `calm-${map.id}`, title: `Làm dịu ${map.guardian.name}`, done: map.guardian.calmed })
  }
  return list
}
