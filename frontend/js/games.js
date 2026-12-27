/* Small reward task interactions. User-entered plan text stays in the page and is never submitted. */
(() => {
  const phaseAt = elapsedSeconds => {
    const phase = ((Math.floor(elapsedSeconds) % 8) + 8) % 8
    return phase < 3 ? { key: 'inhale', label: 'Hít vào nhẹ hai nhịp qua mũi' } : { key: 'exhale', label: 'Thở ra chậm qua miệng' }
  }

  function timer(game, elapsedSeconds = 0) {
    if (game === 'breathing') return `<div class="tk-game-breathing is-dark" data-game-breathing><button type="button" class="btn tk-sound" data-sound aria-pressed="${soundOn()}">${soundLabel()}</button><div class="tk-breath-orb" style="--breath-delay:-${(elapsedSeconds % 8).toFixed(2)}s" aria-hidden="true"><span></span></div><p data-game-phase aria-live="polite">Hít vào nhẹ hai nhịp qua mũi</p><small>Nếu không thoải mái, bạn có thể dừng mà không mất điểm hay tiến trình.</small></div>`
    if (game === 'rest_timer') return `<div class="tk-game-rest" data-game-rest><span aria-hidden="true">☾</span><p>Đặt thiết bị xuống nếu bạn muốn. Đồng hồ vẫn tiếp tục chạy.</p><div class="tk-rest-progress" role="progressbar" aria-label="Thời gian nghỉ" aria-valuemin="0" aria-valuemax="100"><i data-rest-progress></i></div></div>`
    return ''
  }

  function threePlans(code, minCount) {
    return `<div class="tk-game-plans" data-plan-for="${code}" data-min="${minCount}">
      <fieldset class="tk-paper"><legend>Ghi ra giấy (nên làm vậy)</legend>${[1, 2, 3].map(n => `<label class="tk-check"><input type="checkbox" data-paper-tap><span>Đã ghi việc thứ ${n}</span></label>`).join('')}
        <button class="btn" type="button" data-act="paper" data-code="${code}" disabled>Mình đã ghi ra giấy</button></fieldset>
      <p class="tk-hint">Hoặc gõ vào ba ô dưới đây.</p>
      <label>Việc thứ nhất<textarea class="in" data-plan-field maxlength="180" rows="2"></textarea></label>
      <label>Việc thứ hai<textarea class="in" data-plan-field maxlength="180" rows="2"></textarea></label>
      <label>Việc thứ ba<textarea class="in" data-plan-field maxlength="180" rows="2"></textarea></label>
      <p class="tk-hint" data-plan-count>${minCount} ký tự tối thiểu; nội dung chỉ ở trên thiết bị.</p>
      <button class="btn pri" type="button" data-act="complete" data-code="${code}" disabled>Ghi nhận số ký tự</button>
      <small class="tk-hint">Chỉ tổng số ký tự được gửi để xác minh. Nội dung không được lưu.</small>
    </div>`
  }

  function countPlans(root) {
    return [...root.querySelectorAll('[data-plan-field]')].reduce((sum, field) => sum + field.value.length, 0)
  }

  function celebrate(card) {
    if (!card || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    card.classList.add('tk-game-celebrating')
    const colors = ['gold', 'pink', 'white', 'mint', 'lavender']
    const count = 5 + Math.floor(Math.random() * 4)
    for (let i = 0; i < count; i++) {
      const piece = document.createElement('i')
      piece.className = `tk-game-confetti ${colors[i % colors.length]}`
      piece.style.setProperty('--confetti-x', `${Math.round((Math.random() - .5) * 180)}px`)
      card.append(piece)
      setTimeout(() => piece.remove(), 650)
    }
    setTimeout(() => card.classList.remove('tk-game-celebrating'), 650)
  }

  /* ---------------- nhịp thở: âm thanh, rung, giữ màn hình sáng; rời đi lâu thì tạm dừng nhẹ ---------------- */
  const read = key => { try { return localStorage.getItem(key) } catch { return null } }
  const write = (key, value) => { try { value === null ? localStorage.removeItem(key) : localStorage.setItem(key, value) } catch { /* không có bộ nhớ trình duyệt */ } }
  const soundOn = () => read('bs-breath-sound') !== 'off'
  const soundLabel = () => soundOn() ? 'Âm thanh và rung: bật' : 'Âm thanh và rung: tắt'
  let audio = null, wake = null
  function unlockAudio() {
    try { audio ||= new (window.AudioContext || window.webkitAudioContext)(); audio.resume?.() } catch { audio = null }
  }
  function toggleSound(button) {
    write('bs-breath-sound', soundOn() ? 'off' : 'on'); unlockAudio()
    button.textContent = soundLabel(); button.setAttribute('aria-pressed', String(soundOn()))
  }
  function cue(phase) {
    if (!soundOn()) return
    navigator.vibrate?.(phase === 'inhale' ? [60, 80, 60] : 160)
    if (!audio || audio.state !== 'running') return
    const at = audio.currentTime, tone = audio.createOscillator(), gain = audio.createGain()
    tone.type = 'sine'; tone.frequency.value = phase === 'inhale' ? 392 : 262
    gain.gain.setValueAtTime(0.0001, at); gain.gain.exponentialRampToValueAtTime(0.08, at + 0.15); gain.gain.exponentialRampToValueAtTime(0.0001, at + 0.9)
    tone.connect(gain).connect(audio.destination); tone.start(at); tone.stop(at + 1)
  }
  async function keepAwake(on) {
    try {
      if (on && !wake) wake = await navigator.wakeLock?.request('screen')
      else if (!on && wake) { const lock = wake; wake = null; await lock.release() }
    } catch { wake = null }
  }
  const AWAY_MS = 15000, paused = new Map()                 // startedAt → số giây đã rời đi (chỉ trong phiên trang này)
  let hiddenAt = 0
  const pausedSeconds = startedAt => paused.get(startedAt) || 0

  /* ---------------- việc hai bước (R-01, R-02, R-04) ---------------- */
  const esc = value => String(value ?? '').replace(/[&<>"']/g, char => `&#${char.charCodeAt(0)};`)
  const vnDate = (ms = Date.now()) => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Ho_Chi_Minh' }).format(new Date(ms))
  const readQuiet = () => { try { return JSON.parse(read('bs-quiet')) } catch { return null } }
  const quietActive = () => { const quiet = readQuiet(); return Boolean(quiet && Date.now() < quiet.endAt) }
  /** Đang im lặng (R-02): app không tự nhắc. `flow.countReopens` chỉ có khi nhà nghiên cứu đã bật tín hiệu. */
  function startQuiet(code, count) {
    const date = vnDate(), next = vnDate(Date.now() + 86400000)
    write('bs-quiet', JSON.stringify({ code, endAt: Date.parse(`${next}T04:00:00+07:00`), cutoffAt: Date.parse(`${date}T${count?.after || '22:30'}:00+07:00`), count: Boolean(count), reopens: 0, last: Date.now() }))
  }
  const clearFlow = code => { if (readQuiet()?.code === code) write('bs-quiet', null); write(`bs-flow-pick:${code}`, null) }
  function countReopen() {
    const quiet = readQuiet(), now = Date.now()
    if (!quiet?.count || now < quiet.cutoffAt || now >= quiet.endAt || now - quiet.last < 60000) return
    write('bs-quiet', JSON.stringify({ ...quiet, reopens: quiet.reopens + 1, last: now }))
  }

  const radios = (task, name, legend, values, picked) => `<fieldset class="tk-choices tk-flow-choices"><legend>${legend}</legend>${values.map(value => `<label class="tk-check"><input type="radio" name="${name}-${esc(task.code)}" value="${esc(value)}" ${value === picked ? 'checked' : ''}><span>${esc(value)}</span></label>`).join('')}</fieldset>`
  const button = (task, act, label, { primary = false, gated = false } = {}) => `<button class="btn${primary ? ' pri' : ''}" type="button" data-act="${act}" data-code="${esc(task.code)}" ${gated ? 'data-need-choice disabled' : ''}>${label}</button>`
  /** Phần thao tác của việc hai bước theo bước hiện tại do máy chủ trả về. */
  function flowAction(task) {
    const { kind, step, hint, latency } = task.flow, window_ = task.window
    if (step === 'later') return `<p class="tk-hint">Bắt đầu được trong khung giờ ${esc(window_?.start || '')}–${esc(window_?.end || '')}. ${esc(hint)}</p>`
    let body
    if (kind === 'confirm_later') {
      body = step === 'start' ? radios(task, 'tk-pick', 'Bạn định làm việc nào?', task.choices, '') + button(task, 'start', 'Mình sẽ làm việc này', { primary: true, gated: true })
        : step === 'waiting' ? `<p class="tk-hint" role="status">Đã ghi lại. ${esc(hint)}</p>${button(task, 'cancel', 'Bỏ lượt này')}`
          : radios(task, 'tk-done', 'Bạn đã làm việc nào?', task.choices, read(`bs-flow-pick:${task.code}`)) + button(task, 'complete', 'Mình đã làm được', { primary: true, gated: true }) + button(task, 'cancel', 'Lần này chưa làm')
    } else if (kind === 'quiet_night') {
      body = step === 'start' ? `<p class="tk-hint">${esc(hint)}</p>${button(task, 'start', 'Bật chế độ im lặng', { primary: true })}`
        : step === 'waiting' ? `<p class="tk-hint" role="status">Đang im lặng: brainst0rm không nhắc bạn tối nay. ${esc(hint)}</p>${button(task, 'cancel', 'Tắt chế độ im lặng')}`
          : button(task, 'complete', 'Mình đã giữ im lặng tới sáng', { primary: true }) + button(task, 'cancel', 'Lần này chưa giữ được')
    } else {
      body = step === 'start' ? `<p class="tk-hint">${esc(hint)}</p>${button(task, 'start', 'Mình đi ngủ đây', { primary: true })}`
        : step === 'waiting' ? `<p class="tk-hint" role="status">Đã ghi giờ đi ngủ. Chúc bạn ngủ ngon. ${esc(hint)}</p>${button(task, 'cancel', 'Bấm nhầm, bỏ lượt này')}`
          : radios(task, 'tk-latency', 'Bạn mất khoảng bao lâu mới ngủ được?', latency, '') + button(task, 'complete', 'Mình dậy rồi', { primary: true, gated: true }) + button(task, 'cancel', 'Bỏ lượt này')
    }
    return `<div class="tk-flow">${task.flow.earlier ? '<p class="tk-hint">Sao của việc này tính cho ngày hôm qua.</p>' : ''}${body}</div>`
  }
  /** Câu giải thích khi Sao tính cho hôm qua hoặc bị mức tối đa cắt bớt; rỗng nếu không cần. */
  function capNote(result) {
    const day = result.earlier ? 'ngày hôm qua' : 'hôm nay'
    if (result.capped || !(result.points > 0)) return `Mức tối đa của ${day} hoặc của tuần đã đủ; việc bạn làm vẫn được ghi nhận.`
    return result.earlier ? 'Sao được tính cho ngày hôm qua.' : ''
  }
  const picked = card => card.querySelector('.tk-flow-choices input:checked')?.value
  /** Nội dung gửi khi xác nhận. Không gửi chữ tự do; thời gian chọn và lượt mở lại chỉ gửi khi tín hiệu được bật. */
  function flowBody(task, card) {
    if (task.flow.kind === 'sleep_log') return { latency: picked(card) }
    if (task.flow.kind === 'quiet_night') { const quiet = readQuiet(); return { confirmed: true, ...(quiet?.code === task.code && quiet.count ? { reopens: quiet.reopens } : {}) } }
    const shown = Number(card.dataset.shown)
    return { choice: picked(card), ...(task.flow.timeChoice && shown ? { dwellMs: Date.now() - shown } : {}) }
  }
  function flowStarted(task, card) {
    if (task.flow.kind === 'quiet_night') startQuiet(task.code, task.flow.countReopens)
    else if (task.flow.kind === 'confirm_later') write(`bs-flow-pick:${task.code}`, picked(card) || null)
  }

  if (typeof document !== 'undefined' && document.addEventListener) {
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') { hiddenAt = Date.now(); return }
      countReopen()
      const away = hiddenAt ? Date.now() - hiddenAt : 0
      if (away > AWAY_MS) for (const box of document.querySelectorAll('[data-timer]')) {
        if (!box.querySelector('[data-game-breathing]')) continue
        paused.set(box.dataset.started, pausedSeconds(box.dataset.started) + away / 1000)
        if (typeof toast === 'function') toast('Đã tạm dừng khi bạn rời đi. Thở tiếp nhé.')
      }
      if (wake) { wake = null; keepAwake(true) }              // trình duyệt tự nhả khóa màn hình khi ẩn trang
    })
    countReopen()
  }

  window.RewardGames = { phaseAt, timer, threePlans, countPlans, celebrate, cue, unlockAudio, toggleSound, keepAwake, pausedSeconds, flowAction, flowBody, flowStarted, clearFlow, quietActive, capNote }
})()
