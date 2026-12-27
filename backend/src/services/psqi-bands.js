/* Ngưỡng PSQI nằm ngoài code, ở backend/config/psqi-bands.json. Vùng Xanh/Vàng/Đỏ nay xếp theo
   services/zones.js (PSQI + HCL-32); phần 'study' chỉ còn dùng khi tạo nghiên cứu thử. Không bao giờ tự đặt ngưỡng. */
import file from '../../config/psqi-bands.json' with { type: 'json' }

export const PSQI_PUBLISHED = Object.freeze(file.published)

/** Hai điểm cắt đã xác nhận (ba mức), hoặc null nếu chưa xác nhận đầy đủ và hợp lệ. */
export function confirmedPsqiCutoffs(study = file.study) {
  const cutoffs = study?.cutoffs
  if (study?.confirmed !== true || !String(study.confirmedBy || '').trim() || !/^\d{4}-\d{2}-\d{2}$/.test(study.confirmedAt || '')) return null
  if (!Array.isArray(cutoffs) || cutoffs.length !== 2 || !cutoffs.every(value => Number.isInteger(value) && value >= 1 && value <= 21) || cutoffs[0] >= cutoffs[1]) return null
  return [...cutoffs]
}

export const psqiStudy = () => file.study
