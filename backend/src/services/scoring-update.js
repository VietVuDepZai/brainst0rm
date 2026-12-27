/* Kế hoạch đổi Y-01 (khung 12:00–14:30) và R-01…R-05 theo Cach_tinh_diem_moi_va_giai_phap_moi.md trên hệ thống đã nạp bản cũ.
   Thuần để kiểm thử được; script scripts/apply-scoring-2026-12.js thực hiện. Gồm cả bản sao riêng của khảo sát.
   Chỉ thay dòng còn đúng bản trước đó; dòng quản trị viên đã sửa thì giữ nguyên. */
import { SEED_TASKS } from './reward-seed-tasks.js'
import { baseTaskCode } from './reward.js'

/** Bản đang dùng trước 2026-12-27. */
export const PREVIOUS = Object.freeze({
  'Y-01': { name: 'Power Nap 20\'', description: 'Chợp mắt trưa đúng 15–20 phút (không quá 30 phút) trong khoảng 11:00–14:00.', instructions: 'Bấm bắt đầu trong khung 11:00–14:00 và nghỉ đủ 20 phút. Xong rồi bạn có thể kể mình thấy thế nào.', points: 15, completion_type: 'timer', window_start: '11:00', window_end: '14:00' },
  'R-01': { name: 'Bớt một việc hôm nay', description: 'Hoãn, nhờ giúp hoặc tạm dừng một việc không gấp để nhẹ gánh hơn.', instructions: 'Chọn cách bạn đã làm. Hệ thống chỉ lưu loại lựa chọn, không lưu nội dung.', points: 10, completion_type: 'choice', window_start: null, window_end: null },
  'R-02': { name: 'Tắt thông báo buổi tối', description: 'Ngắt thông báo công việc, câu lạc bộ, nhóm học sau 22:30.', instructions: 'Xác nhận khi bạn đã tắt.', points: 10, completion_type: 'self_report', window_start: '22:30', window_end: '23:59' },
  'R-03': { name: 'Thở hạ nhiệt 3 phút', description: 'Hít sâu hai nhịp qua mũi, thở ra chậm qua miệng, lặp lại trong 3 phút.', instructions: 'Bấm bắt đầu và giữ nguyên màn hình cho đến khi đủ 3 phút.', points: 10, completion_type: 'timer', window_start: null, window_end: null },
  'R-04': { name: 'Ngủ thêm một chút', description: 'Ngủ thêm 45–60 phút so với tuần trước.', instructions: 'Xác nhận vào buổi sáng.', points: 10, completion_type: 'self_report', window_start: '05:00', window_end: '12:00' },
  'R-05': { name: 'Ghi 3 việc ngày mai', description: 'Viết nhanh ra giấy 3 việc cần làm ngày mai trước khi lên giường.', instructions: 'Ghi ra giấy hoặc gõ vào ô; hệ thống chỉ đếm số ký tự, không đọc và không lưu nội dung.', points: 10, completion_type: 'count_chars', window_start: null, window_end: null }
})

const COMPARED = ['name','description','instructions','points','completion_type','window_start','window_end']
const content = task => Object.fromEntries(COMPARED.map(key => [key, task[key] ?? null]))
const differs = (row, reference) => COMPARED.filter(key => (row[key] ?? null) !== (reference[key] ?? null))

export function planScoringUpdate(existing) {
  return existing.filter(row => PREVIOUS[baseTaskCode(row.code)]).map(current => {
    const seed = SEED_TASKS.find(task => task.code === baseTaskCode(current.code))
    if (!differs(current, content(seed)).length && JSON.stringify(current.choices ?? null) === JSON.stringify(seed.choices ?? null)) return { action: 'same', current }
    const edited = differs(current, PREVIOUS[seed.code])
    if (edited.length) return { action: 'keep', current, edited }
    // giữ mã, khảo sát, nhóm áp dụng, ẩn/hiện và thứ tự đang dùng; mọi trường nội dung khác theo tài liệu mới
    const { code, audience, sort_order, ...fields } = seed
    return { action: 'update', current, task: { choices: null, min_seconds: null, min_count: null, duration_minutes: null, window_start: null, window_end: null, game: null, ...fields } }
  })
}
