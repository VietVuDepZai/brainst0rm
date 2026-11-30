/* Cầu nối duy nhất giữa phần web (script cổ điển) và thế giới 3D: window.World3D.
   world3d/ không bao giờ gọi API nhiệm vụ; tracking.js/world-ui.js đưa trạng thái vào và nhận sự kiện. */
import { createEngine } from './engine.js'
import { achievements, calmBreath, calmOrb, calmOrder, createCalm, isCalm, ORDER_LANTERNS, placeActivities, spotKey, giverFor, createPlay, playStep, isPlayed, baseCode, dayPart, taskStatus, timerProgress, DAY_PARTS, PART_MOOD } from './logic.js'
import { BY_CODE, BY_GAME, BY_TYPE, storyFor, taskStory } from './stories.js'
import { getMap } from './maps/index.js'

let engine = null

function dispose() { engine?.dispose(); engine = null }

const World3D = {
  mount(host, state, handlers) { dispose(); engine = createEngine(host, state, handlers) },
  isMounted: host => Boolean(engine) && engine.host === host,
  update(patch) { engine?.update(patch) },
  pause(value, options) { engine?.setPaused(value, options) },
  focusHero(value) { engine?.setFocus(value) },
  focusSpot(key) { engine?.setScene(key) },
  /** Việc hôm nay nằm ở đâu trên bản đồ này: Map mã việc → khóa điểm. */
  place: (tasks, mapId, built) => placeActivities(tasks, getMap(mapId), { byCode: BY_CODE, byGame: BY_GAME, byType: BY_TYPE }, new Set(built)),
  taskStory, baseCode, dayPart, taskStatus, timerProgress, DAY_PARTS, PART_MOOD,
  spotKey, storyFor,
  setPlay(value) { engine?.setPlay(value) },
  cheer(id) { engine?.cheer(id) },
  project: key => engine?.project(key) || null,
  giver: (mapId, spot) => giverFor(getMap(mapId), spot),
  play: { create: createPlay, step: playStep, done: isPlayed },
  focusCanvas() { engine?.focusCanvas() },
  lockMouse() { engine?.lockMouse() },
  dispose,
  get debug() { return engine?.debug || null },
  mapInfo: id => getMap(id),
  calm: { create: createCalm, breath: calmBreath, order: calmOrder, orb: calmOrb, done: isCalm, lanterns: ORDER_LANTERNS },
  achievements
}

window.World3D = World3D
export default World3D
