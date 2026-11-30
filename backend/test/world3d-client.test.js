// Phần client của thế giới 3D chạy trong node: vật lý, bản đồ đi tới được, trùm không thể thua, dựng cảnh three.js thật.
import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import vm from 'node:vm'
import { WORLD_MAPS, describeWorld } from '../src/services/world3d-content.js'

const base = '../../frontend/js/world3d/'
const logic = await import(`${base}logic.js`)
const { createWorld, itemPoint } = await import(`${base}world.js`)
const { MAPS } = await import(`${base}maps/index.js`)
const { parseRects, characterModel, companionModel, disposeTree } = await import(`${base}voxel.js`)
const { buildScene } = await import(`${base}scene.js`)
const { BY_CODE, BY_GAME, BY_TYPE, FRAMES, PLAYS, STORIES, storyFor, taskStory } = await import(`${base}stories.js`)
const { ACTIVITY_KINDS, buildActivity } = await import(`${base}activities.js`)

const window = {}
vm.runInNewContext(fs.readFileSync(new URL('../../frontend/js/village.js', import.meta.url), 'utf8'), { window })
const V = window.Village
const allBuilt = new Set(V.BUILDINGS.map(item => item.key))
const flat = { heightAt: (x, z) => (Math.abs(x) > 10 || Math.abs(z) > 10 ? null : x > 3 && x < 5 ? 1 : z < -3 ? 5 : 0), terrainAt: () => 0 }
const still = { x: 0, z: 0, run: false, jump: false }
const run = (player, input, seconds, world = flat) => logic.stepPlayer(player, input, seconds, world)
const walk = (player, input, seconds, world = flat) => { for (let t = 0; t < seconds; t += 0.05) player = run(player, input, 0.05, world); return player }

test('input: keys map to actions; movement follows the camera and never exceeds unit length', () => {
  assert.deepEqual(['KeyW', 'ArrowLeft', 'Space', 'KeyE', 'ShiftLeft', 'KeyP'].map(logic.keyAction), ['forward', 'left', 'jump', 'interact', 'run', null])
  const north = logic.moveVector(new Set(['forward']), 0)
  assert.ok(Math.abs(north.x) < 1e-9 && north.z < -0.99)
  const turned = logic.moveVector(new Set(['forward']), Math.PI / 2)
  assert.ok(turned.x < -0.99 && Math.abs(turned.z) < 1e-9)
  const diagonal = logic.moveVector(new Set(['forward', 'right']), 0.7)
  assert.ok(Math.hypot(diagonal.x, diagonal.z) <= 1.000001)
  assert.ok(logic.moveVector(new Set(), 0, { x: 0, y: -1 }).z < -0.99, 'gạt lên là đi tới')
})

test('physics: walks, runs faster, stops at walls and the void, climbs a ledge only by jumping, never sinks', () => {
  const start = logic.spawnPlayer(flat, { x: 0, z: 0 })
  assert.ok(walk(start, { ...still, x: -1 }, 1).x < -3.5)
  assert.ok(walk(start, { ...still, x: -1, run: true }, 1).x < -6)
  assert.ok(walk(start, { ...still, x: -1 }, 10).x >= -10, 'không ra ngoài bản đồ')
  assert.ok(walk(start, { ...still, z: -1 }, 3).z > -3.4, 'tường cao chặn lại')
  assert.ok(walk(start, { ...still, x: 1 }, 2).x < 3, 'bậc cao 1 chặn khi không nhảy')
  let jumper = walk(start, { ...still, x: 1 }, 2)
  jumper = run(jumper, { ...still, x: 1, jump: true }, 0.05)
  jumper = walk(jumper, { ...still, x: 1 }, 0.45)
  jumper = walk(jumper, still, 1)
  assert.equal(jumper.y, 1, 'đứng trên bậc'); assert.ok(jumper.onGround)
  const down = walk(jumper, { ...still, x: 1 }, 1.5)
  assert.equal(down.y, 0)
  const big = run(start, { ...still, x: -1, jump: true }, 5)
  assert.ok(big.y >= 0 && big.x >= -10, 'khung hình rất chậm không làm xuyên tường')
})

test('maps: every server map has a layout, every treasure and building is placed, ids match', () => {
  assert.deepEqual(Object.keys(MAPS), WORLD_MAPS.map(map => map.id))
  for (const map of WORLD_MAPS) assert.deepEqual(Object.keys(MAPS[map.id].treasures).sort(), map.treasures.map(item => item.key).sort(), map.id)
  const placed = Object.values(MAPS).flatMap(map => Object.keys(map.buildings))
  assert.deepEqual([...placed].sort(), [...allBuilt].sort(), 'mỗi công trình ở đúng một bản đồ')
  assert.equal(MAPS.sky.orbs.length, WORLD_MAPS[2].guardian.goal)
  for (const map of Object.values(MAPS)) for (const npc of map.npcs) for (const code of npc.codes) assert.ok(V.MECHANISMS[code], `${npc.id} ${code}`)
})

test('maps: from the spawn point a player can reach every treasure, orb and interaction, with buildings built or not', () => {
  for (const map of Object.values(MAPS)) for (const built of [new Set(), allBuilt]) {
    const world = createWorld(map, built)
    assert.ok(logic.canOccupy(world, map.spawn.x, map.spawn.z, 0), `${map.id}: điểm xuất phát`)
    const cells = logic.reachableCells(world, map.spawn)
    const items = [...Object.entries(map.treasures), ...map.orbs.map((point, i) => [`orb ${i}`, point])]
    for (const [name, point] of items) {
      const target = itemPoint(world, point)
      assert.ok(cells.some(cell => logic.touches(target, cell)), `${map.id} ${built.size ? 'đã xây' : 'chưa xây'}: không tới được ${name}`)
    }
    for (const target of world.targets) assert.ok(cells.some(cell => logic.nearestTarget([target], cell)), `${map.id}: không tới được ${target.kind} ${target.arg}`)
    assert.equal(logic.nearestTarget(world.targets, logic.spawnPlayer(world, map.spawn)), null, `${map.id}: vừa vào chưa đứng sát gì`)
  }
})

test('guardians cannot be lost: any input only keeps or raises progress, and finishing needs no luck or time limit', () => {
  const phase = elapsed => (elapsed % 8 < 3 ? 'inhale' : 'exhale')
  let breath = logic.createCalm('breath', 4)
  for (const elapsed of [4, 5, 6.9, 0.5, 1, 2, 7, 7.5]) { const next = logic.calmBreath(breath, elapsed, phase(elapsed)); assert.ok(next.progress >= breath.progress); breath = next }
  assert.equal(breath.progress, 1, 'một chu kỳ chỉ tính một lần')
  for (const elapsed of [8.5, 800, 9000.2]) breath = logic.calmBreath(breath, elapsed - elapsed % 8 + 1, 'inhale')
  assert.ok(logic.isCalm(breath))
  let order = logic.createCalm('order', 5)
  for (const value of [5, 3, 9, -1, 2]) { const next = logic.calmOrder(order, value); assert.equal(next, order, 'chọn khác không mất gì') }
  for (let value = 1; value <= 5; value++) order = logic.calmOrder(order, value)
  assert.ok(logic.isCalm(order)); assert.equal(logic.calmOrder(order, 6).progress, 5)
  assert.deepEqual([...logic.ORDER_LANTERNS].sort(), [1, 2, 3, 4, 5])
  let orbs = logic.createCalm('orbs', 5)
  for (const id of [0, 0, 1, 1, 2, 3, 4, 4]) orbs = logic.calmOrb(orbs, id)
  assert.ok(logic.isCalm(orbs)); assert.equal(orbs.found.length, 5)
  for (const calm of [breath, order, orbs]) assert.deepEqual(Object.keys(calm).filter(key => /fail|lose|health|hp|timer|deadline|star|point/i.test(key)), [])
})

test('achievements are personal milestones derived from server data', () => {
  const none = logic.achievements({ completions: 0, activeDays: 0 }, describeWorld(0, 0, new Set()))
  assert.deepEqual(none.filter(item => item.done).map(item => item.id), ['map-meadow'])
  const all = new Set(WORLD_MAPS.flatMap(map => [map.guardian.key, ...map.treasures.map(item => item.key)]))
  assert.ok(logic.achievements({ completions: 40, activeDays: 9 }, describeWorld(999, 40, all)).every(item => item.done))
})

test('a survey copy of a task keeps the explanation of its base task', () => {
  assert.equal(V.mechanismFor('Y-01-0123456789ab'), V.mechanismFor('Y-01'))
  assert.ok(V.mechanismFor('Y-01')); assert.equal(V.mechanismFor('S0a1b2c-42'), '')
})

test('activities: every task of today gets a spot on the current map, whatever its code, even with nothing built', () => {
  const rules = { byCode: BY_CODE, byGame: BY_GAME, byType: BY_TYPE }
  const tasks = [...Object.keys(BY_CODE).map(code => ({ code, completionType: 'self_report' })),
    { code: 'Y-01-0123456789ab', completionType: 'timer', game: 'rest_timer' }, { code: 'S0a1b2c-11', completionType: 'timer' }, { code: 'S0a1b2c-12', completionType: 'choice' },
    { code: 'S0a1b2c-13', completionType: 'count_chars', game: 'three_plans' }, { code: 'S0a1b2c-14', completionType: 'self_report' }, { code: 'S0a1b2c-15', completionType: 'loại mới' }]
  for (const map of Object.values(MAPS)) {
    for (const built of [new Set(), allBuilt]) {
      const world = createWorld(map, built), placed = logic.placeActivities(tasks, map, rules, built)
      assert.equal(placed.size, tasks.length, map.id)
      for (const spot of placed.values()) {
        assert.ok(world.targets.some(target => logic.spotKey(target) === spot), `${map.id} ${spot}`)
        if (spot.startsWith('building:')) assert.ok(built.has(spot.slice(9)), `không mở việc ở nền đất trống: ${spot}`)
      }
      assert.deepEqual([...logic.placeActivities(tasks, map, rules, built)], [...placed], 'không ngẫu nhiên')
    }
  }
  const live = ['Y-01-31ca878813ca', 'Y-02-31ca878813ca', 'Y-03-31ca878813ca', 'Y-04-31ca878813ca', 'Y-05-31ca878813ca'].map(code => ({ code, completionType: 'self_report' }))
  assert.deepEqual([...logic.placeActivities(live, MAPS.meadow, rules).values()], ['play:meadow_hammock', 'npc:meadow-bao', 'play:meadow_blooms', 'npc:meadow-lan', 'play:meadow_garden'], 'năm việc của HCL-32 ở năm nơi khác nhau, hợp cảnh')
  assert.deepEqual([...logic.placeActivities(live.map(task => ({ ...task, code: task.code.slice(0, 4) })), MAPS.meadow, rules).values()], [...logic.placeActivities(live, MAPS.meadow, rules).values()])
  const others = [['G-01', 'npc:meadow-lan'], ['G-02', 'play:meadow_blooms'], ['G-03', 'play:meadow_lakeside'], ['R-01', 'npc:meadow-bao'], ['R-03', 'play:meadow_lakeside'], ['R-04', 'play:meadow_hammock']]
  for (const [code, spot] of others) assert.equal(logic.placeActivities([{ code, completionType: 'self_report' }], MAPS.meadow, rules).get(code), spot, code)
  assert.equal(logic.placeActivities([{ code: 'X', completionType: 'self_report' }], { buildings: {}, npcs: [] }, rules).get('X'), 'board:')
})

test('the day follows the task windows, and a timer scene never runs ahead of the real clock', () => {
  const task = (code, start, end, extra = {}) => ({ code, window: start ? { start, end } : null, ...extra })
  assert.deepEqual([task('Y-05', '04:00', '11:00'), task('Y-02', '04:00', '12:00'), task('Y-01', '11:00', '14:00'), task('Y-04'), task('Y-03-31ca878813ca'), task('R-02', '22:30', '23:59'), task('S1', '08:00', '20:00')].map(logic.dayPart),
    ['morning', 'morning', 'noon', 'any', 'evening', 'evening', 'any'])
  const nap = task('Y-01', '11:00', '14:00')
  assert.equal(logic.taskStatus({ ...nap, available: false }, '09:00').text, 'Mở từ 11:00')
  assert.equal(logic.taskStatus({ ...nap, available: false }, '16:00').text, 'Mở trong khung 11:00–14:00')
  assert.deepEqual(['09:00', '16:00'].map(now => logic.taskStatus({ ...nap, available: false }, now).key), ['later', 'closed'], 'dấu tím chỉ cho việc chưa đến giờ')
  assert.ok(!taskStory('play:meadow_hammock', 'Y-01', '', 'rest', false).intro.some(line => line.includes('Giữa trưa')))
  assert.ok(taskStory('play:meadow_hammock', 'Y-01', '', 'rest', true).intro.some(line => line.includes('Giữa trưa')))
  assert.equal(logic.taskStatus({ ...nap, available: true }, '12:00').text, 'Đang mở đến 14:00')
  assert.equal(logic.taskStatus({ ...nap, completed: true }, '12:00').key, 'done')
  assert.equal(logic.taskStatus({ ...nap, available: true, startedAt: '2026-11-29T05:00:00Z' }, '12:00').key, 'running')
  const started = '2026-11-29T05:00:00Z', at = seconds => Date.parse(started) + seconds * 1000
  for (const seconds of [0, 60, 600, 1199]) assert.ok(logic.timerProgress(started, 1200, at(seconds)) <= seconds / 1200 + 1e-9)
  assert.equal(logic.timerProgress(started, 1200, at(600)), 0.5); assert.equal(logic.timerProgress(started, 1200, at(9999)), 1)
  assert.equal(logic.timerProgress(started, 1200, at(-50)), 0); assert.equal(logic.timerProgress(null, 1200), 0)
  for (const map of Object.values(MAPS)) for (const item of map.activities) {
    const framed = taskStory(`play:${item.id}`, 'Y-01', '', item.kind)
    assert.ok(framed.intro.includes(FRAMES[item.kind]), item.id)
    assert.doesNotMatch(framed.intro.join(' '), /quạt tay|chạm vào|đẩy nhẹ/i, 'khung cảnh của nhiệm vụ không đưa chỉ dẫn của trò chơi')
  }
})

test('stories: every spot of every map has its own short story, with the character name filled in', () => {
  for (const map of Object.values(MAPS)) for (const key of [...Object.keys(map.buildings).map(k => `building:${k}`), 'board:']) {
    const story = storyFor(key)
    assert.notEqual(key !== 'board:' && story.place, STORIES.board.place, key)
    assert.ok(story.intro.length && story.outro && story.prompt && story.mood, key)
  }
  const npc = storyFor('npc:meadow-lan', 'Cô Lan')
  assert.equal(npc.prompt, 'Giúp Cô Lan'); assert.doesNotMatch(JSON.stringify(npc), /\{name\}/)
  const known = new Set(Object.values(MAPS).flatMap(map => [...Object.keys(map.buildings).map(k => `building:${k}`), ...map.npcs.map(n => `npc:${n.id}`)]))
  const kinds = new Set(Object.values(MAPS).flatMap(map => map.activities.map(item => `play:${item.kind}`)))
  for (const list of [BY_CODE, BY_GAME, BY_TYPE]) for (const spots of Object.values(list)) for (const spot of spots) assert.ok(known.has(spot) || kinds.has(spot), spot)
})

test('places: every server place has one activity, a story, a scene mood and a spot of its own that can be reached', () => {
  for (const server of WORLD_MAPS) {
    const map = MAPS[server.id]
    assert.deepEqual(map.activities.map(item => `own_${item.id}`).sort(), server.places.map(item => item.key).sort(), server.id)
    for (const built of [new Set(), allBuilt]) {
      const world = createWorld(map, built)
      const cells = logic.reachableCells(world, map.spawn)
      for (const target of world.targets) assert.ok(cells.some(cell => logic.nearestTarget(world.targets, cell) === target), `${map.id}: ${logic.spotKey(target)} bị nơi khác che mất gợi ý`)
      for (const item of map.activities) {
        assert.ok(PLAYS[item.id]?.mood, item.id)
        const target = world.targets.find(entry => logic.spotKey(entry) === `play:${item.id}`)
        const mine = cells.filter(cell => logic.nearestTarget(world.targets, cell) === target)
        assert.ok(mine.length > 3, `${item.id} ${built.size ? 'đã xây' : 'chưa xây'}: bị nơi khác che mất gợi ý`)
      }
    }
  }
  assert.deepEqual([...new Set(Object.values(MAPS).flatMap(map => map.activities.map(item => item.kind)))].sort(), [...ACTIVITY_KINDS].sort(), 'kiểu nào cũng được dùng')
  assert.deepEqual([...ACTIVITY_KINDS].sort(), Object.keys(logic.PLAY_GOALS).sort())
})

test('play: every activity only moves forward, cannot be lost, and finishes without luck or time limit', () => {
  const inputs = { rest: () => ({}), water: () => ({}), gaze: () => ({}), pick: i => ({ id: i }), light: i => ({ id: i }), discover: i => ({ id: i }), swim: i => ({ side: i % 2 ? 'right' : 'left' }), breathe: i => ({ elapsed: i * 8 + 1, phase: 'inhale' }) }
  for (const [kind, input] of Object.entries(inputs)) {
    let play = logic.createPlay(kind)
    for (let i = 0; i < play.goal; i++) { const next = logic.playStep(play, input(i)); assert.equal(next.progress, i + 1, kind); play = next }
    assert.ok(logic.isPlayed(play)); assert.equal(logic.playStep(play, input(99)), play)
    assert.deepEqual(Object.keys(play).filter(key => /fail|lose|health|deadline|star|point/i.test(key)), [])
  }
  const swim = logic.playStep(logic.createPlay('swim'), { side: 'left' })
  assert.equal(logic.playStep(swim, { side: 'left' }), swim, 'cùng một tay không mất gì')
  const pick = logic.playStep(logic.createPlay('pick'), { id: 2 })
  for (const id of [2, -1, 99, 'x']) assert.equal(logic.playStep(pick, { id }), pick)
  const breath = logic.createPlay('breathe')
  assert.equal(logic.playStep(breath, { elapsed: 4, phase: 'exhale' }), breath)
})

test('water can be entered and slows the walk; scenes animate and pose the character for every kind', () => {
  for (const map of Object.values(MAPS)) {
    const world = createWorld(map, new Set()), pool = map.water[0]
    assert.ok(logic.canOccupy(world, pool.x, pool.z, 0), map.id)
    assert.ok(logic.inWater(world, pool.x, pool.z)); assert.equal(logic.inWater(world, map.spawn.x, map.spawn.z), false)
    const start = { ...logic.spawnPlayer(world, { x: pool.x - 0.4, z: pool.z }) }
    assert.ok(Math.abs(logic.stepPlayer(start, { ...still, x: 1 }, 0.1, world).x - start.x - 0.1 * logic.PHYSICS.walk * logic.PHYSICS.swim) < 1e-6)
  }
  for (const kind of ACTIVITY_KINDS) for (const low of [false, true]) {
    const made = buildActivity(kind, { x: 1, z: 2 }, MAPS.meadow.theme, 0, low)
    for (const progress of [0, 0.5, 1]) for (const stillness of [false, true]) {
      made.update({ t: 3.3, progress, active: true, owned: progress === 1, still: stillness })
      const pose = made.pose({ t: 3.3, still: stillness })
      assert.ok(['x', 'y', 'z', 'rx', 'ry', 'rz', 'legs'].every(key => Number.isFinite(pose[key])), kind)
    }
    assert.ok(made.group.children.length > 1, kind)
    disposeTree(made.group)
  }
})

test('camera: every place, activity and character has a clear view, near the preferred side and never random', () => {
  for (const map of Object.values(MAPS)) for (const built of [new Set(), allBuilt]) {
    const world = createWorld(map, built)
    for (const target of world.targets) for (const distance of [9, 14.5]) {
      const view = logic.sceneView(world, target, 0.45, distance)
      assert.ok(view.blocked <= 1, `${map.id} ${logic.spotKey(target)} ${built.size ? 'đã xây' : 'chưa xây'} ${distance}: ${view.blocked}`)
      assert.deepEqual(logic.sceneView(world, target, 0.45, distance), view)
    }
  }
  const wall = { map: {}, solids: [{ x: 0, z: 4, hx: 3, hz: 0.5, h: 20 }], terrainAt: () => 0 }, target = { x: 0, z: 0, y: 0 }
  assert.ok(logic.viewBlocked(wall, target, { yaw: 0, pitch: 0.42, distance: 8 }) > 0)
  assert.equal(logic.sceneView(wall, target, 0, 8).blocked, 0)
})

test('sky follows the real hour in Vietnam: bright by day, warm at dawn and dusk, dark at night, changing smoothly', () => {
  assert.equal(logic.vnHour(new Date('2026-11-29T05:30:00Z')), 12.5); assert.equal(logic.vnHour(new Date('2026-11-29T17:00:00Z')), 0)
  for (const map of Object.values(MAPS)) {
    const at = hour => logic.daylight(hour, map.theme)
    assert.ok(at(12).light >= 0.9 && !at(12).night, map.id)
    for (const hour of [0, 3, 21, 23.9]) assert.ok(at(hour).night, `${map.id} ${hour}`)
    assert.ok(!at(6).night && !at(17.75).night && at(17.75).sky !== at(12).sky)
    let before = at(0).light
    for (let hour = 0; hour <= 24; hour += 0.25) { const now = at(hour); assert.match(now.sky, /^#[0-9a-f]{6}$/i); assert.ok(Math.abs(now.light - before) < 0.12, `${map.id} đổi đột ngột lúc ${hour}`); before = now.light }
  }
  assert.equal(logic.daylight(12, MAPS.meadow.theme).sky.toLowerCase(), MAPS.meadow.theme.sky.toLowerCase())
})

test('the character who gives Stars is the one addressed, otherwise the nearest to the activity', () => {
  assert.equal(logic.giverFor(MAPS.meadow, 'npc:meadow-bao').id, 'meadow-bao')
  assert.equal(logic.giverFor(MAPS.meadow, 'building:teahouse').id, 'meadow-lan')
  for (const map of Object.values(MAPS)) for (const key of [...Object.keys(map.buildings).map(k => `building:${k}`), 'board:']) assert.ok(logic.giverFor(map, key), key)
  assert.equal(logic.giverFor({ buildings: {}, npcs: [], board: { x: 0, z: 0 } }, 'board:'), null)
})

test('voxels come from the village sprites: every preset, hair style, pet and building yields blocks', () => {
  assert.deepEqual(parseRects('<rect x="1" y="2" width="3" height="4" fill="#abcdef" class="vl-glow"/><rect x="0" y="0" width="1" height="1" fill="#000" opacity=".1"/>'), [{ x: 1, y: 2, w: 3, h: 4, fill: '#abcdef', glow: true }])
  const avatars = [{}, { preset: 'emma' }, { preset: 'tinh' }, ...[0, 1, 2, 3].map(style => ({ style, hat: style }))]
  for (const avatar of avatars) { const model = characterModel(V, avatar); assert.ok(model.group.children.length >= 3); assert.equal(model.legs.length, 2); for (const leg of model.legs) assert.ok(leg.children[0].children.length > 0, JSON.stringify(avatar)); disposeTree(model.group) }
  for (const species of ['cat', 'bunny', 'fox', 'bear']) assert.ok(companionModel(V, species).children.length > 0)
  for (const key of allBuilt) assert.ok(key === 'pond' || parseRects(V.buildingMarkup(key)[2]).length > 3, key)
})

test('scenes build and dispose for every map, in both qualities, with few draw calls; found and disabled treasures are absent', () => {
  for (const map of Object.values(MAPS)) for (const low of [false, true]) {
    const world = createWorld(map, allBuilt)
    const maps = describeWorld(999, 99, new Set([Object.keys(map.treasures)[0]]))
    const view = buildScene(world, { art: V, built: allBuilt, maps, collecting: true, low })
    assert.equal(view.treasures.size, 3, map.id); assert.equal(view.orbs.length, map.orbs.length)
    let meshes = 0; view.group.traverse(node => { if (node.isMesh) meshes++ })
    assert.ok(meshes < 420, `${map.id}: ${meshes} lệnh vẽ`)
    assert.equal(buildScene(world, { art: V, built: new Set(), maps, collecting: false, low }).treasures.size, 0)
    disposeTree(view.group)
  }
})
