// Đổi Y-01 (khung 12:00–14:30, kể cả bản sao của khảo sát) và R-01…R-05 theo Cach_tinh_diem_moi_va_giai_phap_moi.md.
//   node scripts/apply-scoring-2026-12.js            # chỉ xem (mặc định, không ghi)
//   node scripts/apply-scoring-2026-12.js --apply    # ghi vào database
// Chạy lại an toàn. Dòng quản trị viên đã sửa được liệt kê và GIỮ NGUYÊN. Không đụng nhóm xanh, Y-02…Y-05 hay trần điểm.
import 'dotenv/config'
import { supabase } from '../src/config/supabase.js'
import { createRewardService } from '../src/services/reward.js'
import { planScoringUpdate } from '../src/services/scoring-update.js'

const apply = process.argv.includes('--apply')
const service = createRewardService(supabase)
for (const item of planScoringUpdate(await service.listTasks())) {
  const { current } = item
  if (item.action === 'update') console.log(`${current.code}: cập nhật "${current.name}" (+${current.points}, ${current.window_start || '—'}–${current.window_end || '—'}) → "${item.task.name}" (+${item.task.points}, ${item.task.window_start || '—'}–${item.task.window_end || '—'})`)
  else if (item.action === 'same') console.log(`${current.code}: đã đúng, bỏ qua`)
  else console.log(`${current.code}: GIỮ NGUYÊN vì đã được sửa (khác ở: ${item.edited.join(', ')})`)
  if (apply && item.action === 'update') await service.updateTask(current.id, { ...item.task, is_active: current.is_active, sort_order: current.sort_order, audience: current.audience })
}
console.log(apply ? '\nĐã ghi xong.' : '\nChưa ghi gì. Thêm --apply để thực hiện.')
