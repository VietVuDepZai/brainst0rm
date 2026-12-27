/**
 * Vàng (Y-01…Y-05) và đỏ (R-01…R-05): nội dung và điểm theo Cach_tinh_diem_moi_va_giai_phap_moi.md (2026-12-27), chính thức.
 * Xanh: bộ mẫu (chủ dự án duyệt dùng thật ngày 2026-11-29 trên hệ thống; bản trong mã giữ nhãn tạm).
 * Trần ngày/tuần dùng chung (reward_settings). Quản trị viên chỉnh/ẩn/thay trong trang quản trị.
 */
const self = (code, name, audience, description, instructions, extra = {}) => ({
  code, name, audience, description, instructions, points: 10, completion_type: 'self_report', is_placeholder: true, ...extra
})

export const SEED_TASKS = [
  // Y-01…Y-05: tên, hành động và điểm theo task-for-yellow-one.md (quyết định của chủ dự án, 2026-11-27)
  self('Y-01', "Power Nap 20'", ['yellow'], 'Chợp mắt trưa 15–20 phút (không quá 30 phút) trong khung 12:00–14:30.', 'Bấm bắt đầu trong khung 12:00–14:30 và nghỉ đủ 20 phút. Xong rồi bạn có thể kể mình thấy thế nào.',
    { is_placeholder: false, points: 15, completion_type: 'timer', min_seconds: 1200, duration_minutes: 20, window_start: '12:00', window_end: '14:30', choices: ['Tỉnh táo hơn rồi ✨', 'Chưa thấy khác lắm 🌙'], verification: 'Máy chủ đếm giờ; câu hỏi sau khi nghỉ không bắt buộc', game: 'rest_timer' }),
  self('Y-02', 'Caffeine Curfew', ['yellow'], 'Ngừng hoàn toàn cà phê, trà đặc, nước tăng lực ít nhất 8 tiếng trước giờ dự định ngủ.', 'Sáng hôm sau, nếu hôm qua bạn đã ngừng đúng giờ: tối qua bạn mất khoảng bao lâu để chìm vào giấc ngủ?',
    { is_placeholder: false, points: 15, completion_type: 'choice', choices: ['Dưới 15 phút', '15–30 phút', '30–60 phút', 'Hơn 60 phút'], window_start: '04:00', window_end: '12:00', verification: 'Hỏi lại vào buổi sáng, chỉ lưu khoảng thời gian đã chọn' }),
  self('Y-03', 'Screen Dimming', ['yellow'], 'Bật lọc ánh sáng xanh hoặc hạ độ sáng thiết bị điện tử xuống dưới 30% trước giờ ngủ 45 phút.', 'Xác nhận khi bạn đã điều chỉnh.', { is_placeholder: false, points: 20, verification: 'Tự báo cáo' }),
  self('Y-04', 'Peak Block Lock', ['yellow'], 'Chọn 1 khung giờ vàng (90 phút) trong ngày để giải quyết việc khó nhất, không làm đa nhiệm (multitask).', 'Xác nhận khi bạn đã dành trọn khung giờ đó.', { is_placeholder: false, points: 15, duration_minutes: 90, verification: 'Tự báo cáo' }),
  self('Y-05', 'Anchor Wake-up', ['yellow'], 'Thức dậy trong biên độ ±30 phút so với giờ dậy cố định (kể cả cuối tuần).', 'Bấm xác nhận ngay sau khi dậy; hệ thống ghi lại thời điểm bạn xác nhận.', { is_placeholder: false, points: 20, window_start: '04:00', window_end: '11:00', verification: 'Mốc thời gian xác nhận' }),
  // R-01…R-05: tên, hành động và điểm theo Cach_tinh_diem_moi_va_giai_phap_moi.md (quyết định của chủ dự án, 2026-12-27).
  // R-01, R-02, R-04 làm hai bước: khung giờ và cách xác nhận ở backend/config/intervention.json.
  self('R-01', 'Tactical Offload', ['red'], 'Cắt tải chủ động: hoãn 1 đầu việc phụ, nhờ hỗ trợ, hoặc rút khỏi 1 việc không khẩn cấp trong ngày.', 'Chọn việc bạn định làm. Cuối ngày hoặc sáng hôm sau, quay lại xác nhận. Hệ thống chỉ lưu loại lựa chọn, không lưu nội dung việc.',
    { is_placeholder: false, points: 30, completion_type: 'choice', choices: ['Hoãn một việc phụ', 'Nhờ người hỗ trợ', 'Rút khỏi một việc không khẩn cấp'], verification: 'Chọn loại hành động, xác nhận lại cuối ngày hoặc sáng hôm sau' }),
  self('R-02', 'Digital Hard-Stop', ['red'], 'Ngắt thông báo công việc, câu lạc bộ, nhóm học sau 22:30.', 'Tắt thông báo trên điện thoại rồi bấm bật chế độ im lặng. Sáng hôm sau quay lại check-in.',
    { is_placeholder: false, points: 25, window_start: '22:30', window_end: '23:59', verification: 'Bật chế độ im lặng, check-in sáng hôm sau' }),
  self('R-03', 'Physiological Sigh', ['red'], 'Thở hạ nhiệt 3 phút trước khi ngủ: 2 nhịp hít mũi liên tiếp, rồi 1 nhịp thở ra chậm và dài qua miệng.', 'Bấm bắt đầu và thở theo nhịp. Bạn có thể nhắm mắt; âm thanh hoặc rung sẽ báo nhịp.',
    { is_placeholder: false, points: 20, completion_type: 'timer', min_seconds: 180, duration_minutes: 3, verification: 'Máy chủ đếm giờ', game: 'breathing' }),
  self('R-04', 'Sleep Floor Recovery', ['red'], 'Ngủ thêm ít nhất 45–60 phút so với trung bình tuần trước, tiến dần tới 7–9 giờ mỗi đêm.', 'Bấm khi bạn đi ngủ. Sáng dậy, bấm ngay khi vừa dậy và cho biết bạn mất bao lâu mới ngủ được.',
    { is_placeholder: false, points: 35, verification: 'Mốc đi ngủ và thức dậy, trừ thời gian chờ vào giấc tự khai' }),
  self('R-05', 'Brain Dump Note', ['red'], 'Viết nhanh 3 việc cần làm ngày mai trước khi lên giường (ưu tiên giấy và bút).', 'Ghi ra giấy rồi đánh dấu ba việc, hoặc gõ vào ô. Hệ thống chỉ đếm số ký tự, không đọc và không lưu nội dung.',
    { is_placeholder: false, points: 20, completion_type: 'count_chars', min_count: 12, verification: 'Đánh dấu đã ghi giấy, hoặc chỉ đếm ký tự', game: 'three_plans' }),
  self('G-01', 'Giữ giờ ngủ quen thuộc', ['green'], 'Đi ngủ và thức dậy gần giờ quen thuộc của bạn.', 'Xác nhận khi bạn đã làm.', { verification: 'Tự báo cáo (nhiệm vụ mẫu tạm)' }),
  self('G-02', 'Nghỉ mắt 20 giây', ['green'], 'Nhìn xa 20 giây sau khi học một lúc.', 'Bấm bắt đầu và nhìn ra xa cho đến khi đủ 20 giây.',
    { completion_type: 'timer', min_seconds: 20, duration_minutes: 1, verification: 'Máy chủ đếm giờ (nhiệm vụ mẫu tạm)' }),
  self('G-03', 'Hít thở chậm 1 phút', ['green'], 'Hít vào chậm, thở ra chậm trong 1 phút.', 'Bấm bắt đầu và thở đều cho đến khi đủ 1 phút.',
    { completion_type: 'timer', min_seconds: 60, duration_minutes: 1, verification: 'Máy chủ đếm giờ (nhiệm vụ mẫu tạm)' })
].map((task, index) => ({ sort_order: index, ...task }))
