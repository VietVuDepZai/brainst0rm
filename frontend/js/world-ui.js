/* brainst0rm — phần giao diện HTML của thế giới 3D (bảng bản đồ, trùm, nhân vật phụ, màn chính, sưu tầm) và
   vòng đời tải/giải phóng cảnh. Chỉ tracking.js gọi vào. Nhiệm vụ vẫn do bảng sẵn có xử lý; ở đây không có Sao.
   Quy tắc: không thất bại, không đếm ngược, không ngẫu nhiên, không so sánh, không hiển thị nhóm. */
(() => {
  'use strict'

  let host = null                          // do tracking.js cung cấp qua connect()
  let loading = false, ticker = null
  const MAP_KEY = 'bs-world-map', QUALITY_KEY = 'bs-world-quality', INTRO_KEY = 'bs-world-intro'
  const memo = { map: null, calm: {}, orbRun: null, target: null, npcPage: 0, last: null, play: {}, owned: new Set() }      // owned: nơi nhận trong lượt chơi khi sưu tầm đang tắt

  const read = (store, key) => { try { return store.getItem(key) } catch { return null } }
  const write = (store, key, value) => { try { store.setItem(key, value) } catch { /* storage có thể bị chặn */ } }
  const quality = () => read(localStorage, QUALITY_KEY) === 'low' ? 'low' : 'normal'
  const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches
  const game = () => host.game
  const data = () => game().data
  const mapInfo = id => data()?.world?.maps.find(item => item.id === id)
  const stopTicker = () => { clearInterval(ticker); ticker = null }

  /** Máy này chạy được thế giới 3D không (để hiện lựa chọn). */
  const canUse3d = () => Boolean(window.World3DSupport?.hasWebGL2())

  /** Lấy trạng thái thế giới từ máy chủ. Trả null → dùng làng 2D (kể cả khi máy chủ cũ chưa có API). */
  async function prepare() {
    return host.tapi('GET', '/track/rewards/world').catch(error => {
      if (error.status === 401 || error.code === 'student_account_required') throw error
      toast('Chưa mở được thế giới 3D lúc này, bạn đang ở làng 2D.')
      return null
    })
  }

  function currentMap() {
    const wanted = memo.map || read(sessionStorage, MAP_KEY) || 'meadow'
    return mapInfo(wanted)?.open ? wanted : 'meadow'
  }

  function state() {
    const { V, data: village, world } = data()
    const mapId = currentMap()
    return {
      mapId, built: V.unlockedOf(village.stars).map(item => item.key), maps: world.maps, collecting: world.collecting,
      avatar: V.cleanAvatar(village.avatar), pet: village.pet, art: V, quality: quality(), reducedMotion: reduced(),
      spots: markers(mapId, true), later: markers(mapId, false),
      orbs: memo.orbRun?.mapId === mapId ? memo.orbRun.calm.found : null,
      owned: activitiesOf(mapId).filter(item => isOwned(item.id)).map(item => item.id)
    }
  }

  /* ---------------------------------------------------------------- việc hôm nay trong thế giới */
  const todayTasks = () => data()?.today?.enabled ? data().today.tasks : []
  const todayTask = code => todayTasks().find(task => task.code === code)
  const placement = (mapId = currentMap()) => window.World3D?.place?.(todayTasks(), mapId, data().V.unlockedOf(data().data.stars).map(item => item.key)) || new Map()
  /** Nơi có việc đang mở (ready) hoặc sẽ mở sau; nơi đã có việc đang mở thì không đánh dấu "sau". */
  function markers(mapId, ready) {
    const open = new Set(), soon = new Set()
    for (const [code, spot] of placement(mapId)) {
      const task = todayTask(code), status = task && World3D.taskStatus(task, clockNow()).key
      if (status === 'open' || status === 'running') open.add(spot); else if (status === 'later') soon.add(spot)
    }
    return [...(ready ? open : [...soon].filter(spot => !open.has(spot)))].sort()
  }
  const clockNow = () => new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Ho_Chi_Minh', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(new Date())
  const kindOf = spot => spot.startsWith('play:') ? World3D.mapInfo(currentMap()).activities.find(item => `play:${item.id}` === spot)?.kind : ''
  /** Cảnh của góc hoạt động đi theo trạng thái thật của việc: chưa làm đứng yên, đang đếm giờ tiến theo đồng hồ, xong thì hoàn tất. */
  function stageTask(code) {
    const task = todayTask(code), spot = placement().get(code)
    if (!task || !spot?.startsWith('play:')) return World3D.setPlay(null)
    const progress = task.completed ? 1 : World3D.timerProgress(task.startedAt, task.minSeconds)
    const running = Boolean(task.startedAt) && !task.completed
    World3D.setPlay({ id: spot.slice(5), progress, active: running, posed: running || task.completed })
    if (running && progress < 1 && !ticker) ticker = setInterval(() => { if (game().panel !== 'activity' || game().arg !== code) return stopTicker(); stageTask(code) }, 1000)
  }
  const tasksAt = spot => [...placement()].filter(([, at]) => at === spot).map(([code]) => todayTask(code))
  const npcName = spot => spot.startsWith('npc:') ? World3D.mapInfo(currentMap()).npcs.find(item => `npc:${item.id}` === spot)?.name || '' : ''
  /** Điểm và lời dẫn của một việc trên bản đồ hiện tại; null khi không ở thế giới 3D. */
  function where(code) {
    const spot = placement().get(code)
    return spot ? { spot, ...World3D.taskStory(spot, World3D.baseCode(code), npcName(spot), kindOf(spot), Boolean(todayTask(code)?.available)), ...(spot.startsWith('play:') ? { place: placeName(spot.slice(5)) } : {}) } : null
  }

  /** Phần kể chuyện phía trên thẻ nhiệm vụ: lúc nào trong ngày, ở đâu, vài câu khung cảnh. Nội dung nhiệm vụ nằm nguyên ở thẻ. */
  function storyHtml(code) {
    const task = todayTask(code), info = where(code)
    if (!task || !info) return ''
    const part = World3D.dayPart(task), label = World3D.DAY_PARTS.find(item => item[0] === part)[1], status = World3D.taskStatus(task, clockNow())
    const lines = task.completed ? [info.outro] : info.intro
    return `<p class="gw-when"><span>${esc(label)}</span><span>${esc(status.text)}</span>${data().today.programDay ? `<span>Ngày ${data().today.programDay}</span>` : ''}</p>
      <section class="gw-story mood-${World3D.PART_MOOD[part] || info.mood}"><span class="gw-story-art" aria-hidden="true"></span>${lines.map(line => `<p>${esc(line)}</p>`).join('')}</section>`
  }
  /** Lối đi tiếp, đặt dưới thẻ nhiệm vụ: việc khác cùng chỗ, trò ở góc này, sổ tay. */
  function afterHtml(code) {
    const info = where(code)
    if (!info) return ''
    const others = tasksAt(info.spot).filter(item => item.code !== code), [kind, arg] = info.spot.split(':'), done = todayTask(code)?.completed
    return `<div class="gw-panel-actions gw-after">${others.map(item => `<button type="button" class="btn btn-sm" data-activity="${esc(item.code)}">${item.completed ? '✓ ' : ''}${esc(item.name)}</button>`).join('')}
      ${kind === 'play' ? (done ? `<button type="button" class="btn btn-sm" data-play-open="${esc(arg)}">Chơi ở góc này</button>` : '') : kind === 'board' ? '' : `<button type="button" class="btn btn-sm" data-spot-info="${esc(kind)}" data-spot-arg="${esc(arg)}">${kind === 'npc' ? 'Trò chuyện thêm' : 'Xem nơi này'}</button>`}
      <button type="button" class="btn btn-sm" data-goto="quests">Sổ tay</button></div>`
  }

  /** Sổ tay: một ngày trong làng, xếp theo lúc trong ngày; mỗi việc vẫn mở được ngay (không bắt buộc đi bộ tới). */
  function journalHtml(unit) {
    const tasks = todayTasks(), corners = activitiesOf(currentMap())
    if (!corners.length || !tasks.every(task => where(task.code))) return null          // cảnh chưa sẵn sàng: dùng danh sách thường
    const now = clockNow(), day = data().today.programDay
    const row = task => {
      const info = where(task.code), status = World3D.taskStatus(task, now)
      return `<li class="is-${status.key}"><span class="gw-journal-art mood-${info.mood}" aria-hidden="true"></span>
        <span class="gw-journal-copy"><b>${esc(task.name)}</b><small>${esc(info.place)} · +${task.points} ${esc(unit.icon)}</small><small class="gw-status">${esc(status.text)}</small></span>
        <button type="button" class="btn btn-sm${['open', 'running'].includes(status.key) ? ' pri' : ''}" data-activity="${esc(task.code)}" aria-label="Mở việc ${esc(task.name)}">${task.completed ? 'Xem' : 'Mở'}</button></li>`
    }
    const groups = World3D.DAY_PARTS.map(([key, label]) => [label, tasks.filter(task => World3D.dayPart(task) === key).sort((a, b) => (a.window?.start || '').localeCompare(b.window?.start || ''))]).filter(([, list]) => list.length)
    return `<h3 class="gw-sub">${day ? `Ngày ${day} của bạn ở làng` : 'Một ngày ở làng'}</h3><p class="tk-hint">${tasks.length ? 'Mỗi việc đợi ở một nơi: dấu sao vàng là đang mở, dấu tím nhạt là chưa đến giờ. Đi tới rồi bấm E, hoặc mở thẳng từ đây.' : 'Hôm nay chưa có việc nào cho bạn. Bạn vẫn có thể ghé những góc bên dưới.'}</p>
      ${groups.map(([label, list]) => `<h4 class="gw-sub2">${esc(label)}</h4><ul class="gw-journal">${list.map(row).join('')}</ul>`).join('')}
      <h3 class="gw-sub">Góc để khám phá (${corners.filter(item => isOwned(item.id)).length}/${corners.length} của bạn)</h3><p class="tk-hint">Trò nhỏ ở bản đồ này. Chơi xong, nơi đó thành của bạn; không tính Sao.</p>
      <ul class="gw-journal">${corners.map(item => { const info = World3D.storyFor(`play:${item.id}`), mine = isOwned(item.id)
        return `<li class="${mine ? 'is-done' : ''}"><span class="gw-journal-art mood-${info.mood}" aria-hidden="true"></span><span class="gw-journal-copy"><b>${esc(placeName(item.id))}</b><small>${mine ? 'Của bạn' : esc(info.prompt)}</small></span>
          <button type="button" class="btn btn-sm" data-play-open="${esc(item.id)}" aria-label="Đến ${esc(placeName(item.id))}">Đến</button></li>` }).join('')}</ul>`
  }

  /* ---------------------------------------------------------------- hoạt động với môi trường và quyền sở hữu */
  const activitiesOf = mapId => window.World3D?.mapInfo(mapId).activities || []
  const placeOf = id => data()?.world?.maps.flatMap(map => map.places || []).find(item => item.key === `own_${id}`)
  const isOwned = id => memo.owned.has(id) || Boolean(placeOf(id)?.owned)
  const placeName = id => placeOf(id)?.name || World3D.storyFor(`play:${id}`).place

  function playPanel(body, title, id) {
    const spec = activitiesOf(currentMap()).find(item => item.id === id)
    if (!spec) return host.closePanel()
    const info = World3D.storyFor(`play:${id}`), name = placeName(id), api = World3D.play
    title.textContent = name
    stopTicker()
    let play = memo.play[id]
    if (play && api.done(play)) return ownPanel(body, id)
    if (!play && isOwned(id)) {
      body.innerHTML = `<section class="gw-story mood-${info.mood}"><span class="gw-story-art" aria-hidden="true"></span><p>${esc(info.outro)}</p></section>
        <p class="gw-tag">${svg('check')}Của bạn</p><div class="gw-panel-actions"><button type="button" class="btn" data-again>Chơi lại cho vui</button><button type="button" class="btn" data-goto="quests">Sổ tay</button></div>`
      $('[data-again]', body).onclick = () => { memo.play[id] = api.create(spec.kind); playPanel(body, title, id); World3D.setPlay({ id, progress: 0 }) }
      return
    }
    play ||= api.create(spec.kind)
    memo.play[id] = play
    const item = (kind, i, label, done) => `<button type="button" class="gw-token is-${kind}${done ? ' is-done' : ''}" data-step="${i}" aria-pressed="${done}" aria-label="${label} ${i + 1}${done ? ', xong' : ''}"><i aria-hidden="true"></i></button>`
    const TOKENS = { pick: ['flower', 'Bông hoa'], light: ['lamp', 'Đèn lồng'], discover: ['mist', 'Đám sương'] }
    const controls = TOKENS[spec.kind] ? `<div class="gw-tokens">${Array.from({ length: play.goal }, (_, i) => item(TOKENS[spec.kind][0], i, TOKENS[spec.kind][1], play.found.includes(i))).join('')}</div>`
      : spec.kind === 'swim' ? '<div class="gw-strokes"><button type="button" class="btn pri" data-side="left">‹ Quạt tay trái</button><button type="button" class="btn pri" data-side="right">Quạt tay phải ›</button></div>'
        : spec.kind === 'breathe' ? `<div class="gw-breath" data-phase="inhale" aria-hidden="true"><span></span></div><p class="gw-phase" data-phase-label aria-live="polite"></p><button type="button" class="btn pri btn-block" data-breathe>Thở cùng</button>`
          : spec.kind === 'water' ? '<button type="button" class="btn pri btn-block gw-hold" data-hold>Giữ để tưới</button><p class="tk-hint">Giữ nút, hoặc bấm từng lần.</p>'
            : `<button type="button" class="btn pri btn-block" data-tap>${spec.kind === 'rest' ? 'Đẩy võng nhẹ' : 'Ngắm thêm một chút'}</button>`
    body.innerHTML = `<section class="gw-story mood-${info.mood}"><span class="gw-story-art" aria-hidden="true"></span>${info.intro.map(line => `<p>${esc(line)}</p>`).join('')}</section>
      <div class="gw-play is-${spec.kind}"><div class="gw-xp gw-xp-lg" role="progressbar" aria-label="Tiến độ ở ${esc(name)}" aria-valuemin="0" aria-valuemax="${play.goal}" aria-valuenow="${play.progress}"><i style="width:${play.progress / play.goal * 100}%"></i></div>
        ${controls}<p class="gw-calm-say" data-say role="status"></p></div>
      <p class="tk-hint">Không có thua cuộc hay giới hạn thời gian. Đóng bảng rồi quay lại lúc nào cũng được. Đây là trò chơi, không tính vào việc hôm nay.</p>`
    const say = text => { const slot = $('[data-say]', body); if (slot) slot.textContent = text }
    const step = (input, gentle) => {
      const before = memo.play[id], next = api.step(before, input)
      if (next === before) { if (gentle) say(gentle); return false }
      memo.play[id] = next
      const bar = $('.gw-play [role=progressbar]', body); bar.setAttribute('aria-valuenow', next.progress); bar.firstElementChild.style.width = `${next.progress / next.goal * 100}%`
      World3D.setPlay({ id, progress: next.progress / next.goal })
      say(`${next.progress}/${next.goal}`)
      if (api.done(next)) { stopTicker(); ownPanel(body, id) }
      return true
    }
    $$('[data-step]', body).forEach(button => button.onclick = () => { if (step({ id: Number(button.dataset.step) })) { button.classList.add('is-done'); button.setAttribute('aria-pressed', 'true') } })
    $$('[data-side]', body).forEach(button => button.onclick = () => step({ side: button.dataset.side }, 'Đổi sang tay bên kia nhé.'))
    $('[data-tap]', body)?.addEventListener('click', () => step({}))
    const hold = $('[data-hold]', body)
    if (hold) {
      let held = false
      const release = () => { clearInterval(ticker); ticker = null }
      hold.onpointerdown = () => { held = false; release(); ticker = setInterval(() => { if (!hold.isConnected) return release(); held = true; step({}) }, 450) }
      hold.onpointerup = hold.onpointerleave = hold.onpointercancel = release
      hold.onclick = () => { if (held) { held = false; return } step({}) }
    }
    const breathe = $('[data-breathe]', body)
    if (breathe) {
      const started = Date.now()
      let shown = ''
      const paint = () => {
        const phase = RewardGames.phaseAt((Date.now() - started) / 1000), circle = $('.gw-breath', body)
        if (!circle) return stopTicker()
        if (phase.key !== shown) { shown = phase.key; circle.dataset.phase = phase.key; $('[data-phase-label]', body).textContent = phase.label }
      }
      paint(); ticker = setInterval(paint, 200)
      breathe.onclick = () => { const elapsed = (Date.now() - started) / 1000; step({ elapsed, phase: RewardGames.phaseAt(elapsed).key }, 'Cứ thong thả, đợi nhịp hít vào tiếp theo nhé.') }
    }
  }

  /** Hoàn thành hoạt động: nơi đó thành của người chơi. Chỉ lưu mã nơi; không có Sao, không gọi nhiệm vụ nào. */
  function ownPanel(body, id) {
    stopTicker()
    const info = World3D.storyFor(`play:${id}`), name = placeName(id), collecting = data().world.collecting && Boolean(placeOf(id)), had = isOwned(id)
    delete memo.play[id]
    if (!collecting) memo.owned.add(id)
    body.innerHTML = `<section class="gw-story mood-${info.mood}"><span class="gw-story-art" aria-hidden="true"></span><p>${esc(info.outro)}</p></section>
      <div class="gw-reward"><span class="gw-reward-art" aria-hidden="true"></span><h3>${esc(name)} ${had ? 'vẫn là của bạn' : 'giờ là của bạn'}</h3>
      <p data-owned role="status">${had || !collecting ? (collecting ? 'Bạn ghé lại lúc nào cũng được.' : data().world.collecting ? 'Chưa lưu được lúc này; nơi này là của bạn trong lượt chơi này.' : 'Sưu tầm đang tắt nên chưa lưu được: nơi này là của bạn trong lượt chơi này.') : 'Đang ghi vào sổ của bạn…'}</p>
      <button type="button" class="btn pri" data-done>Tiếp tục khám phá</button></div>`
    $('[data-done]', body).onclick = () => host.closePanel()
    window.RewardGames?.celebrate($('.gw-reward', body))
    World3D.update({ owned: state().owned }); World3D.setPlay({ id, progress: 1 })
    if (!had && collecting) collect(`own_${id}`).then(result => {
      const slot = $('[data-owned]', body)
      if (result) { World3D.update({ owned: state().owned }); if (slot) slot.textContent = 'Đã ghi vào Túi đồ của bạn.'; return }
      if (!slot) return
      slot.textContent = 'Chưa lưu được. '
      slot.insertAdjacentHTML('beforeend', '<button type="button" class="btn btn-sm" data-retry>Thử lại</button>')
      $('[data-retry]', slot).onclick = () => ownPanel(body, id)
    })
  }

  /* ---------------------------------------------------------------- nhân vật trao Sao */
  const wait = ms => new Promise(resolve => setTimeout(resolve, ms))
  /** Sau khi máy chủ ghi nhận một việc: nhân vật gần đó vui mừng, ĐÚNG số Sao được cấp bay về ô Sao.
   *  Trả false nếu không ở thế giới 3D (dùng cách ăn mừng cũ). */
  async function celebrateTask(code, result) {
    if (!data()?.world || !window.World3D?.isMounted($('#gw-world'))) return false
    if (result.duplicate) return false                       // gửi lặp: chỉ báo đã ghi nhận, không diễn
    stopTicker()
    const spot = placement().get(code), npc = spot && World3D.giver(currentMap(), spot), body = $('#gw-panel-body')
    const name = npc?.name || 'Làng nhỏ', points = result.points
    if (body) body.innerHTML = `<div class="gw-reward gw-gift">${npc ? `<span class="gw-npc-face" aria-hidden="true">${data().V.avatarSvg(npc.avatar, npc.name)}</span>` : ''}
      <h3>${esc(name)}${points > 0 ? ` tặng bạn ${points} ${esc(data().unit.name)}` : ' cảm ơn bạn'}</h3>
      <p role="status">${points > 0 ? '“Cảm ơn bạn đã làm một việc nhỏ cho mình.”' : '“Việc bạn làm vẫn rất đáng quý.”'}</p>${window.RewardGames.capNote(result) ? `<p class="tk-hint">${esc(window.RewardGames.capNote(result))}</p>` : ''}</div>`
    const panel = $('#gw-panel')
    if (panel) panel.dataset.kind = 'gift'                  // điện thoại: hiện lại ô Sao để sao có chỗ bay về
    if (npc) { World3D.focusSpot(`npc:${npc.id}`); World3D.cheer(npc.id) }
    if (reduced()) { await wait(1600); return true }
    await wait(900)
    if (points > 0) await flyStars(npc ? World3D.project(`npc:${npc.id}`) : null, points)
    else await wait(900)
    return true
  }
  function flyStars(from, count) {
    const root = $('#gw'), target = $('#gw-ui [data-stars]')
    if (!root || !target) return wait(300)
    const box = root.getBoundingClientRect(), end = target.getBoundingClientRect(), number = $('b', target)
    const start = from && from.x > 0 && from.x < box.width && from.y > 0 && from.y < box.height ? from : { x: box.width * 0.4, y: box.height * 0.3 }
    if (!end.width) return wait(300)
    const base = Number(number.textContent) || 0, gap = Math.min(90, 1600 / count)
    let arrived = 0
    return Promise.all(Array.from({ length: count }, (_, i) => new Promise(resolve => {
      const star = document.createElement('span')
      star.className = 'gw-star-fly'; star.setAttribute('aria-hidden', 'true'); star.textContent = data().unit.icon
      star.style.left = `${start.x}px`; star.style.top = `${start.y}px`
      root.append(star)
      const dx = end.left - box.left + end.width / 2 - start.x, dy = end.top - box.top + end.height / 2 - start.y, bend = ((i % 5) - 2) * 36
      const done = () => {
        star.remove()
        if (number.isConnected) number.textContent = base + (++arrived)
        target.animate?.([{ transform: 'scale(1)' }, { transform: 'scale(1.16,.88)' }, { transform: 'scale(.96,1.05)' }, { transform: 'scale(1)' }], { duration: 240, easing: 'ease-out' })   // nén rồi bật lại
        resolve()
      }
      if (!star.animate) return done()
      const flight = star.animate([
        { transform: 'translate(-50%,-50%) scale(.4)', opacity: 0 },
        { transform: `translate(calc(-50% - ${dx * 0.04}px), calc(-50% + 14px)) scale(1.1,.85)`, opacity: 1, offset: 0.14 },          // lấy đà
        { transform: `translate(calc(-50% + ${dx * 0.35 + bend}px), calc(-50% + ${dy * 0.2 - 60}px)) scale(1.3,1.15)`, opacity: 1, offset: 0.45 },   // bay theo cung
        { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(.7,.85)`, opacity: 1 }
      ], { duration: 760, delay: i * gap, easing: 'cubic-bezier(.45,.05,.3,1)', fill: 'both' })
      flight.onfinish = done; flight.oncancel = done
    })))
  }

  /* ---------------------------------------------------------------- sự kiện từ cảnh */
  function promptLabel(target) {
    const { V, data: village } = data()
    if (target.kind === 'play' && !tasksAt(`play:${target.arg}`).some(task => !task.completed)) return isOwned(target.arg) ? `${placeName(target.arg)} (của bạn)` : World3D.storyFor(`play:${target.arg}`).prompt
    if (target.kind !== 'quests') {
      const spot = World3D.spotKey(target)
      const waiting = tasksAt(spot).find(task => !task.completed)
      if (waiting) return `${waiting.name}${target.kind === 'npc' ? ` · ${target.label}` : ''}`
    }
    if (target.kind === 'building') {
      const b = V.BUILDINGS.find(item => item.key === target.arg)
      return village.stars >= b.stars ? `Xem ${b.name}` : `Nền đất: ${b.name}`
    }
    if (target.kind === 'guardian') return `Gặp ${mapInfo(target.arg)?.guardian.name || 'người gác'}`
    if (target.kind === 'npc') return `Trò chuyện với ${target.label}`
    return target.label
  }
  function interact(target) {
    if (!target || !data()) return
    memo.target = target; memo.npcPage = 0
    const waiting = target.kind === 'quests' ? [] : tasksAt(World3D.spotKey(target)).filter(task => !task.completed)
    const pending = waiting.find(task => task.available) || waiting[0]                  // việc đang mở được ưu tiên
    if (pending) host.openPanel('activity', pending.code, $('#gw-prompt'))
    else host.openPanel(target.kind, target.arg, $('#gw-prompt'))
  }
  function showPrompt(target) {
    const button = $('#gw-prompt')
    if (!button || !data()) return
    memo.target = target || memo.target
    button.hidden = !target
    if (!target) return
    button.innerHTML = `<kbd aria-hidden="true">E</kbd><span>${esc(promptLabel(target))}</span>`
    button.onclick = () => interact(target)
  }

  async function collect(key) {
    const world = data()?.world
    if (!world?.collecting) return null
    try {
      const result = await host.tapi('POST', '/track/rewards/world/collect', { key })
      for (const map of data()?.world.maps || []) {
        for (const item of map.treasures) if (item.key === key) item.found = true
        if (map.guardian.key === key) map.guardian.calmed = true
        for (const item of map.places || []) if (item.key === key) item.owned = true
      }
      if (!result.duplicate) toast(result.kind === 'keepsake' ? `Bạn nhận được kỷ vật: ${result.name}` : result.kind === 'place' ? `Của bạn: ${result.name}` : `Tìm thấy: ${result.name}`)
      if (window.World3D?.isMounted($('#gw-world'))) World3D.update({ maps: [...data().world.maps] })
      return result
    } catch (error) {
      toast(error.status >= 500 || !error.status ? 'Chưa lưu được món đồ này. Lần sau ghé lại nhé.' : error.message, 'error')
      return null
    }
  }

  function orb(id) {
    const run = memo.orbRun
    if (!run) return
    run.calm = World3D.calm.orb(run.calm, id)
    World3D.update({ orbs: run.calm.found })
    if (!World3D.calm.done(run.calm)) return toast(`Đốm sương ${run.calm.progress}/${run.calm.goal}`)
    host.openPanel('guardian', run.mapId, null)
  }

  const handlers = {
    isBlocked: () => { const panel = $('#gw-panel'); return !panel || !panel.hidden || Boolean($('dialog[open]')) },
    onPrompt: showPrompt, onInteract: interact, onCollect: collect, onOrb: orb,
    onSlow: () => toast('Máy có vẻ chạy chậm. Trong Cài đặt có chất lượng Nhẹ và làng 2D.'),
    onLost: () => fail('Cảnh 3D bị dừng, chuyển sang làng 2D.')
  }

  function fail(message) {
    toast(message)
    host.rebuild('light')                                    // không ghi đè lựa chọn đã lưu: lần sau vẫn thử lại được
  }

  /** Gắn hoặc cập nhật cảnh 3D trong #gw-world. Tải thư viện lần đầu; người dùng rời đi giữa chừng thì bỏ. */
  async function show(element) {
    if (window.World3D?.isMounted(element)) { World3D.update(state()); return }
    if (loading) return
    loading = true
    const session = game().session
    if (!element.querySelector('.gw-loading3d')) element.insertAdjacentHTML('beforeend', '<p class="gw-loading3d" role="status">Đang dựng thế giới…</p>')
    try {
      if (!await World3DSupport.loadEngine()) throw new Error('engine')
      await import('/js/world3d/index.js')
      if (session !== game().session || !element.isConnected) return
      World3D.mount(element, state(), handlers)
      element.querySelector('.gw-loading3d')?.remove()
      onPanel(game().panel, game().arg)
      if (['activity', 'quests', 'play'].includes(game().panel)) host.openPanel(game().panel, game().arg, null, { instant: true })   // dựng lại khi cảnh đã sẵn sàng
      if (!game().panel && !read(sessionStorage, INTRO_KEY)) { write(sessionStorage, INTRO_KEY, '1'); host.openPanel('title', null, null) }
    } catch {
      if (session === game().session) fail('Thiết bị chưa chạy được thế giới 3D, bạn đang ở làng 2D.')
    } finally { if (session === game().session) loading = false }
  }

  /** Tạm dừng/xem trước theo bảng đang mở. */
  function onPanel(kind, arg) {
    if (!['guardian', 'play', 'activity'].includes(kind)) stopTicker()
    if (!window.World3D?.isMounted($('#gw-world'))) return
    World3D.focusHero(kind === 'hero')
    World3D.focusSpot(kind === 'activity' && data() ? placement().get(arg) || null : kind === 'play' ? `play:${arg}` : null)
    if (kind === 'activity' && data()) { stopTicker(); stageTask(arg) }
    else World3D.setPlay(kind === 'play' && data() ? { id: arg, progress: memo.play[arg] ? memo.play[arg].progress / memo.play[arg].goal : 0 } : null)
    if (kind !== 'hero' && data()) World3D.update({ avatar: data().V.cleanAvatar(data().data.avatar), pet: data().data.pet })   // bỏ bản xem thử chưa lưu
    World3D.pause(Boolean(kind), { keepLive: ['hero', 'title', 'guardian', 'activity', 'play'].includes(kind) })
  }
  const preview = (avatar, pet) => { if (window.World3D?.isMounted($('#gw-world'))) World3D.update({ avatar: { ...avatar }, pet }) }

  function reset() { stopTicker(); loading = false; memo.target = null; memo.play = {}; memo.owned.clear() }

  /* ---------------------------------------------------------------- các bảng */
  function switchMode(mode) {
    World3DSupport.setPreference(mode)
    host.closePanel()
    host.rebuild(mode)
  }

  function mapPanel(body, title) {
    title.textContent = 'Bản đồ'
    const { data: village, world, unit } = data(), here = currentMap()
    body.innerHTML = `<p class="tk-hint">Bản đồ mới mở theo tổng ${esc(unit.name)} bạn đã nhận. Không mất ${esc(unit.name)} khi đi lại. Ngưỡng đang là bản thử nghiệm.</p>
      <ul class="gw-maps">${world.maps.map(map => `<li class="gw-map is-${map.id}${map.open ? '' : ' is-locked'}"><span class="gw-map-art" aria-hidden="true"></span>
        <span class="gw-map-copy"><b>${esc(map.name)}</b><small>${map.open ? `Kho báu ${map.treasures.filter(item => item.found).length}/${map.treasures.length}` : `Mở khi có ${map.stars} ${esc(unit.icon)} (còn ${Math.max(0, map.stars - village.stars)})`}</small></span>
        ${map.id === here ? '<span class="gw-tag">Đang ở đây</span>' : map.open ? `<button type="button" class="btn pri" data-travel="${map.id}">Đi tới</button>` : `<span class="gw-lock">${svg('lock')}Chưa mở</span>`}</li>`).join('')}</ul>`
    $$('[data-travel]', body).forEach(button => button.onclick = () => {
      memo.map = button.dataset.travel; write(sessionStorage, MAP_KEY, memo.map)
      World3D.update({ ...state() })
      host.closePanel()
      World3D.focusCanvas()
      toast(`Bạn đang ở ${mapInfo(memo.map).name}`)
    })
  }

  function npcPanel(body, title, arg) {
    const npc = World3D.mapInfo(currentMap()).npcs.find(item => item.id === arg)
    if (!npc) return host.closePanel()
    const { V } = data()
    title.textContent = npc.name
    const render = () => {
      const code = npc.codes[memo.npcPage % npc.codes.length]
      body.innerHTML = `<div class="gw-npc"><span class="gw-npc-face" aria-hidden="true">${V.avatarSvg(npc.avatar, npc.name)}</span><p class="gw-say" aria-live="polite">${esc(V.MECHANISMS[code] || 'Chúc bạn một ngày dễ chịu!')}</p></div>
        <div class="gw-panel-actions"><button type="button" class="btn pri" data-more>Kể thêm</button><button type="button" class="btn" data-goto="quests">Việc hôm nay</button></div>
        <p class="tk-hint">Đây là kiến thức phổ thông, không phải chẩn đoán hay lời khuyên y khoa.</p>`
      $('[data-more]', body).onclick = () => { memo.npcPage++; render(); $('[data-more]', body).focus() }
      $$('[data-goto]', body).forEach(button => button.onclick = () => host.openPanel(button.dataset.goto, null, null))
    }
    render()
  }

  function guardianPanel(body, title, mapId) {
    stopTicker()
    const info = mapInfo(mapId)
    if (!info) return host.closePanel()
    const guardian = info.guardian, village = data().data, name = esc(guardian.name)
    title.textContent = guardian.name
    if (!guardian.awake && !guardian.calmed) {
      body.innerHTML = `<p class="gw-tag is-soon">Đang ngủ ngon</p><p>${name} sẽ thức khi bạn đã làm <b>${guardian.completions}</b> việc nhỏ. Hiện bạn đã làm <b>${village.completions}</b>.</p>
        <div class="gw-xp gw-xp-lg" role="progressbar" aria-label="Tiến độ để ${name} thức" aria-valuemin="0" aria-valuemax="${guardian.completions}" aria-valuenow="${Math.min(village.completions, guardian.completions)}"><i style="width:${Math.min(100, village.completions / guardian.completions * 100)}%"></i></div>
        <p class="tk-hint">Không có hạn chót. ${name} luôn chờ ở đây.</p><button type="button" class="btn pri" data-goto="quests">Xem việc hôm nay</button>`
      $$('[data-goto]', body).forEach(button => button.onclick = () => host.openPanel(button.dataset.goto, null, null))
      return
    }
    const api = World3D.calm
    let calm = memo.calm[mapId] || (memo.orbRun?.mapId === mapId ? memo.orbRun.calm : null)
    if (calm && api.done(calm)) return celebrate(body, mapId)
    if (guardian.calmed && !calm) {
      body.innerHTML = `<p class="gw-tag">${svg('check')}Đã dịu lại</p><p>${name} đang vui. Kỷ vật của bạn: <b>${esc(guardian.keepsake)}</b>.</p><button type="button" class="btn" data-again>Chơi lại cho vui</button>`
      $('[data-again]', body).onclick = () => { memo.calm[mapId] = api.create(guardian.game, guardian.goal); if (memo.orbRun?.mapId === mapId) memo.orbRun = null; guardianPanel(body, title, mapId) }
      return
    }
    calm ||= api.create(guardian.game, guardian.goal)
    memo.calm[mapId] = calm
    const meter = () => `<div class="gw-calm"><span>Bình yên <b data-calm-count>${memo.calm[mapId].progress}/${calm.goal}</b></span><div class="gw-xp gw-xp-lg" role="progressbar" aria-label="Mức bình yên của ${name}" aria-valuemin="0" aria-valuemax="${calm.goal}" aria-valuenow="${memo.calm[mapId].progress}"><i style="width:${memo.calm[mapId].progress / calm.goal * 100}%"></i></div></div>`
    const step = (next, message) => {
      memo.calm[mapId] = next
      $('[data-calm-count]', body).textContent = `${next.progress}/${next.goal}`
      const bar = $('.gw-calm [role=progressbar]', body); bar.setAttribute('aria-valuenow', next.progress); bar.firstElementChild.style.width = `${next.progress / next.goal * 100}%`
      $('[data-calm-say]', body).textContent = message
      if (api.done(next)) { stopTicker(); celebrate(body, mapId) }
    }
    const frame = inner => `${meter()}${inner}<p class="gw-calm-say" data-calm-say role="status"></p><p class="tk-hint">Không có thua cuộc hay giới hạn thời gian. Đóng bảng rồi quay lại lúc nào cũng được.</p>`

    if (guardian.game === 'breath') {
      const started = Date.now()
      body.innerHTML = frame(`<p>Bấm <b>Thở cùng</b> trong lúc vòng tròn đang <b>hít vào</b>. Bạn thở theo nhịp thoải mái của mình, không cần nín thở.</p>
        <div class="gw-breath" data-phase="inhale" aria-hidden="true"><span></span></div><p class="gw-phase" data-phase-label aria-live="polite"></p><button type="button" class="btn pri btn-block" data-breathe>Thở cùng ${name}</button>`)
      let shown = ''
      const paint = () => {
        const phase = RewardGames.phaseAt((Date.now() - started) / 1000)
        if (phase.key === shown || !body.isConnected) return
        shown = phase.key
        const circle = $('.gw-breath', body); if (!circle) return stopTicker()
        circle.dataset.phase = phase.key; $('[data-phase-label]', body).textContent = phase.label
      }
      paint(); ticker = setInterval(paint, 200)
      $('[data-breathe]', body).onclick = () => {
        const elapsed = (Date.now() - started) / 1000, next = api.breath(memo.calm[mapId], elapsed, RewardGames.phaseAt(elapsed).key)
        step(next, next === memo.calm[mapId] ? 'Cứ thong thả, đợi nhịp hít vào tiếp theo nhé.' : `${guardian.name} dịu thêm một chút.`)
      }
    } else if (guardian.game === 'order') {
      const render = () => {
        body.innerHTML = frame(`<p>Thắp đèn lồng lần lượt <b>từ nhỏ đến lớn</b> để ${name} dễ ngủ.</p>
          <div class="gw-lanterns">${api.lanterns.map(size => `<button type="button" class="gw-lantern${size <= memo.calm[mapId].progress ? ' is-lit' : ''}" style="--size:${size}" data-lantern="${size}" aria-label="Đèn cỡ ${size}${size <= memo.calm[mapId].progress ? ', đã thắp' : ''}"><i aria-hidden="true"></i><b>${size}</b></button>`).join('')}</div>`)
        $$('[data-lantern]', body).forEach(button => button.onclick = () => {
          const before = memo.calm[mapId], next = api.order(before, Number(button.dataset.lantern))
          if (next === before) return step(before, 'Thử chiếc đèn khác nhé.')
          memo.calm[mapId] = next
          if (api.done(next)) return celebrate(body, mapId)
          render(); $('[data-calm-say]', body).textContent = 'Một chiếc đèn nữa đã sáng.'; $(`[data-lantern="${next.progress + 1}"]`, body)?.focus()
        })
      }
      render()
    } else {
      body.innerHTML = frame(`<p>Quanh hồ có <b>${calm.goal} đốm sương</b>. Đi chạm vào từng đốm để ${name} thấy mát lành.</p>
        <button type="button" class="btn pri btn-block" data-orbs>${memo.orbRun?.mapId === mapId ? 'Tiếp tục tìm' : 'Bắt đầu tìm đốm sương'}</button>`)
      $('[data-orbs]', body).onclick = () => {
        if (memo.orbRun?.mapId !== mapId) memo.orbRun = { mapId, calm: memo.calm[mapId] }
        delete memo.calm[mapId]                                  // tiến độ nằm trong memo.orbRun
        host.closePanel()
        World3D.update({ orbs: memo.orbRun.calm.found }); World3D.focusCanvas()
        toast('Các đốm sương đã hiện ra quanh hồ')
      }
    }
  }

  function celebrate(body, mapId) {
    stopTicker()
    const info = mapInfo(mapId), guardian = info.guardian, collecting = data().world.collecting, name = esc(guardian.name)
    delete memo.calm[mapId]
    if (memo.orbRun?.mapId === mapId) { memo.orbRun = null; World3D.update({ orbs: null }) }
    body.innerHTML = `<div class="gw-reward"><span class="gw-reward-art" aria-hidden="true"></span><h3>${name} đã dịu lại</h3>
      <p data-keepsake role="status">${guardian.calmed ? `Kỷ vật <b>${esc(guardian.keepsake)}</b> đã ở trong túi của bạn.` : collecting ? 'Đang cất kỷ vật…' : `Cảm ơn bạn! Kỷ vật sẽ được cất khi nhóm nghiên cứu bật sưu tầm.`}</p>
      <button type="button" class="btn pri" data-done>Tiếp tục khám phá</button></div>`
    $('[data-done]', body).onclick = () => host.closePanel()
    window.RewardGames?.celebrate($('.gw-reward', body))
    if (!guardian.calmed && collecting) collect(guardian.key).then(result => {
      const slot = $('[data-keepsake]', body)
      if (!slot) return
      if (result) slot.innerHTML = `Kỷ vật <b>${esc(guardian.keepsake)}</b> đã ở trong túi của bạn.`
      else { slot.textContent = 'Chưa cất được kỷ vật. '; slot.insertAdjacentHTML('beforeend', '<button type="button" class="btn btn-sm" data-retry>Thử lại</button>'); $('[data-retry]', slot).onclick = () => celebrate(body, mapId) }
    })
  }

  function titlePanel(body, title) {
    title.textContent = 'Chào mừng đến Làng nhỏ 3D'
    body.innerHTML = `<p><span class="gw-beta">BETA</span> Thế giới 3D đang thử nghiệm.</p><p>Đi dạo, trò chuyện, tìm kho báu và làm những việc nhỏ cho giấc ngủ của bạn. Việc hôm nay đang đợi ở những nơi có dấu sao vàng; bạn cũng mở được ngay trong Sổ tay.</p>
      <div class="gw-title-actions"><button type="button" class="btn pri btn-block" data-play>Chơi</button><button type="button" class="btn btn-block" data-goto="hero">Chọn nhân vật</button>
      <button type="button" class="btn btn-block" data-goto="settings">Cài đặt</button><button type="button" class="btn btn-block" data-light>Chế độ nhẹ (làng 2D)</button></div>
      <p class="tk-hint"><b>Chuột:</b> bấm vào cảnh rồi rê chuột để xoay camera, cuộn để phóng to hoặc thu nhỏ, bấm Esc để lấy lại chuột.<br><b>Phím:</b> WASD hoặc mũi tên để đi, Shift chạy, Space nhảy, E tương tác, Q và R xoay góc nhìn.<br><b>Điện thoại:</b> dùng cần gạt, kéo để xoay.</p>`
    $('[data-play]', body).onclick = () => { host.closePanel(); World3D.focusCanvas(); World3D.lockMouse() }
    $('[data-light]', body).onclick = () => switchMode('light')
  }

  /** Bảng chỉ có trong thế giới 3D. Trả true nếu đã dựng (hoặc đã đóng). */
  function panel(kind, arg, body, title) {
    if (!['map', 'npc', 'guardian', 'title', 'play'].includes(kind)) return false
    if (!data()?.world || !window.World3D?.isMounted($('#gw-world'))) { host.closePanel(); return true }
    if (kind === 'map') mapPanel(body, title)
    else if (kind === 'npc') npcPanel(body, title, arg)
    else if (kind === 'guardian') guardianPanel(body, title, arg || currentMap())
    else if (kind === 'play') playPanel(body, title, arg)
    else titlePanel(body, title)
    return true
  }

  /** Phần thêm vào các bảng sẵn có. */
  function extend(kind, body) {
    const ctx = data(), world = ctx.world
    if (kind === 'bag' && world) {
      body.insertAdjacentHTML('beforeend', `<h3 class="gw-sub">Kho báu và kỷ vật</h3>${world.collecting ? '' : '<p class="tk-hint">Sưu tầm chưa được bật, nên kho báu chưa xuất hiện trong thế giới.</p>'}
        ${world.maps.map(map => `<h4 class="gw-sub2">${esc(map.name)}</h4>${(map.places || []).some(item => isOwned(item.key.slice(4))) ? `<ul class="gw-owned" aria-label="Nơi của bạn">${map.places.filter(item => isOwned(item.key.slice(4))).map(item => `<li>${svg('check')}${esc(item.name)}</li>`).join('')}</ul>` : ''}<ul class="gw-finds">${[...map.treasures.map(item => ({ name: item.name, found: item.found })), { name: map.guardian.keepsake, found: map.guardian.calmed, special: true }]
          .map(item => `<li class="${item.found ? 'is-found' : ''}${item.special ? ' is-keep' : ''}"><i aria-hidden="true"></i><span>${item.found ? esc(item.name) : 'Chưa tìm thấy'}</span></li>`).join('')}</ul>`).join('')}`)
    }
    if (kind === 'codex' && world) {
      const list = window.World3D?.achievements(ctx.data, world.maps) || []
      body.insertAdjacentHTML('beforeend', `<h3 class="gw-sub">Thành tích của bạn (${list.filter(item => item.done).length}/${list.length})</h3><p class="tk-hint">Chỉ của riêng bạn, không so sánh với ai, không có hạn.</p>
        <ul class="gw-awards">${list.map(item => `<li class="${item.done ? 'is-done' : ''}">${item.done ? svg('check') : '<i aria-hidden="true"></i>'}<span>${esc(item.title)}</span><span class="sr-only">${item.done ? ' (đã đạt)' : ' (chưa đạt)'}</span></li>`).join('')}</ul>`)
    }
    if (kind === 'settings') {
      const inside = Boolean(world)
      if (!inside && !canUse3d()) return
      body.insertAdjacentHTML('afterbegin', `<div class="gw-setting"><span><b>Thế giới</b><small>${inside ? 'Bạn đang ở thế giới 3D (beta).' : 'Bạn đang ở làng 2D (chế độ nhẹ).'}</small></span>
        ${inside ? `<label class="gw-quality">Chất lượng hình<select class="sel" id="gw-quality"><option value="normal"${quality() === 'normal' ? ' selected' : ''}>Bình thường</option><option value="low"${quality() === 'low' ? ' selected' : ''}>Nhẹ (máy yếu)</option></select></label><button type="button" class="btn" id="gw-to-2d">Chuyển sang làng 2D</button>` : '<button type="button" class="btn pri" id="gw-to-3d">Vào thế giới 3D <span class="gw-beta">BETA</span></button>'}</div>`)
      const select = $('#gw-quality', body)
      if (select) select.onchange = () => { write(localStorage, QUALITY_KEY, select.value); World3D.update({ quality: select.value }) }
      $('#gw-to-2d', body)?.addEventListener('click', () => switchMode('light'))
      $('#gw-to-3d', body)?.addEventListener('click', () => switchMode('3d'))
    }
  }

  window.WorldUI = { connect: api => { host = api }, canUse3d, prepare, show, onPanel, preview, panel, extend, reset, where, storyHtml, afterHtml, journalHtml, celebrateTask }
})()
