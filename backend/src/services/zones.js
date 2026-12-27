/* Xếp vùng theo CẢ PSQI lẫn HCL-32 (Cach_tinh_diem_moi_va_giai_phap_moi.md). Thuần, không đụng database.
   Ngưỡng ở backend/config/intervention.json. Vùng chỉ để gợi ý nhiệm vụ, không phải chẩn đoán. */
import file from '../../config/intervention.json' with { type: 'json' }

export const ZONE_RULES = Object.freeze({ psqiPoorFrom: file.zones.psqiPoorFrom, hclHighFrom: file.zones.hclHighFrom })
export const ZONE_INSTRUMENTS = Object.freeze(['psqi', 'hcl32'])

/** Xanh: không nguy cơ; vàng: một; đỏ: cả hai. Bài chưa làm (null) coi như chưa thấy nguy cơ. */
export function zoneFor({ psqi = null, hcl32 = null } = {}, rules = ZONE_RULES) {
  const risks = Number(psqi !== null && psqi >= rules.psqiPoorFrom) + Number(hcl32 !== null && hcl32 >= rules.hclHighFrom)
  return ['green', 'yellow', 'red'][risks]
}

/** Lời mô tả điều kiện từng vùng, cho hộp thêm nhiệm vụ của nhà nghiên cứu. */
export function zoneDescriptions(rules = ZONE_RULES) {
  const p = rules.psqiPoorFrom, h = rules.hclHighFrom
  return { green: `PSQI dưới ${p} và HCL-32 dưới ${h}`, yellow: `Chỉ một trong hai: PSQI từ ${p} hoặc HCL-32 từ ${h}`, red: `PSQI từ ${p} và HCL-32 từ ${h}` }
}

/** Mỗi bài có một lần đánh giá mốc, giữ cố định một chu kỳ (làm lại sớm không đổi vùng). Bài thứ hai làm lần đầu được
 *  tính ngay, nên vùng có thể lên đỏ giữa chu kỳ. `sessions` đã sắp xếp tăng dần, mỗi phần tử có `instrument` và `score`.
 *  Trả null nếu chưa có bài PSQI/HCL nào chấm được. */
export function currentZone(sessions, cycleDays, rules = ZONE_RULES) {
  const anchors = {}
  for (const session of sessions) {
    const { instrument } = session
    if (!ZONE_INSTRUMENTS.includes(instrument) || session.score === null || session.score === undefined) continue
    const held = anchors[instrument]
    if (!held || new Date(session.completed_at) - new Date(held.completed_at) >= cycleDays * 86400000) anchors[instrument] = session
  }
  const used = Object.values(anchors).sort((a, b) => new Date(b.completed_at) - new Date(a.completed_at))
  if (!used.length) return null
  const score = name => anchors[name] ? Number(anchors[name].score) : null
  return { tier: zoneFor({ psqi: score('psqi'), hcl32: score('hcl32') }, rules), anchors: used, startedAt: used[0].completed_at }
}
