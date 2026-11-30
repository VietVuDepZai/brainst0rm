# Kế hoạch: Làng nhỏ 3D thành "mô phỏng cuộc sống có cốt truyện"

**Chủ dự án đã chọn (2026-11-28):** Sao chỉ đến từ nhiệm vụ thật do NPC kể và trao; danh sách trong 3D thành Sổ tay gợi ý; quyền sở hữu là vật riêng, không đổi ngưỡng công trình; làm Làng Khởi Đầu trước, duyệt từng giai đoạn.

## 1. Bối cảnh
Thế giới 3D hiện là lớp trình bày mỏng: nhiệm vụ nằm trong bảng "Việc hôm nay" (danh sách), NPC chỉ nói kiến thức phổ thông, công trình chỉ để xem. Mục tiêu: người chơi **tự khám phá** hoạt động qua vật thể và NPC, mỗi hoạt động có cảnh riêng (camera, lời dẫn, animation, không khí), NPC trao Sao bằng animation, hoạt động môi trường cho quyền sở hữu. Không xây lại, không phá tính năng đang chạy.

## 2. Hiện trạng dùng lại
| Phần có sẵn | Ở đâu | Dùng cho |
|---|---|---|
| `today / start / cancel / complete`, trần Sao, khung giờ, đếm giờ | `backend/src/services/reward.js` | Nguồn Sao **duy nhất**, không đổi |
| `taskAction`, `taskCard`, `wireTasks` | `frontend/js/tracking.js` | Phần thao tác bên trong màn hoạt động (thêm hook `onDone(result, task)`) |
| `RewardGames` (thở, nghỉ, 3 việc) | `frontend/js/games.js` | Mini-game trong cảnh |
| `createWorld().targets`, `nearestTarget`, nút "E" | `world3d/world.js`, `logic.js` | Gợi ý tương tác |
| `setFocus` + `setViewOffset`, `setPaused({keepLive})` | `world3d/engine.js` | Mở rộng thành `focusOn(điểm, khung hình)` |
| `world` / `collect`, `reward_world_items` (migration 023) | `reward.js`, `world3d-content.js` | Lưu quyền sở hữu: thêm khóa vào danh sách cho phép, **không cần migration** |
| `MECHANISMS`, `Village.baseCode`, bảng NPC | `village.js`, `world-ui.js` | Lời kể |
| `buildScene`, `Blocks` | `world3d/scene.js`, `voxel.js` | Đạo cụ mới |

## 3. Thiết kế

### 3.1 Lớp "điểm hoạt động" (cốt lõi)
- Mỗi bản đồ khai `spots` trong `maps/*.js` (võng, luống cây, vườn hoa, hồ bơi, ghế bên hồ, bàn học, NPC…).
- Hàm thuần `placeActivities(tasks, map)` trong `logic.js`: gán **mọi** nhiệm vụ của `today()` vào một điểm **trên bản đồ đang đứng**. Thứ tự khớp: mã gốc (`baseCode`) → `game` → `completion_type` → bảng việc. Nên nhiệm vụ do nhà nghiên cứu tự tạo luôn có chỗ.
- Không khóa nhiệm vụ sau tiến trình: công trình chưa đủ Sao vẫn là điểm làm được (nền đất có đạo cụ tạm). Bản đồ 0 Sao đủ cho mọi nhiệm vụ.
- Điểm có việc hôm nay hiện dấu hiệu nhẹ; đến gần hiện gợi ý đúng ngữ cảnh ("Nằm nghỉ trên võng", "Giúp Cô Lan"). Ngoài khung giờ: lời hẹn dịu dàng, không trách.

### 3.2 Màn hoạt động
Bấm E → camera lướt tới điểm → bảng riêng (không phải danh sách): lời dẫn 2–3 câu → thực hiện (dùng lại `taskAction`) → kết thúc. Lời dẫn và kiểu cảnh nằm ở file dữ liệu `world3d/stories.js`, có mẫu chung cho nhiệm vụ lạ. Đóng bảng bất cứ lúc nào; đồng hồ máy chủ vẫn chạy. Không rút ngắn thời gian thật bằng animation.

Mỗi hoạt động một không khí:
| Hoạt động | Cảnh và animation | Thao tác trong game |
|---|---|---|
| Võng | trời ngả hoàng hôn, nhân vật nằm đu đưa, chữ Z | nằm nghỉ |
| Tưới cây | bình tưới, giọt nước, cây vươn lên | giữ nút để tưới |
| Hái hoa | cánh hoa bay, giỏ đầy dần | chạm từng bông |
| Ngắm hoa | camera sát, bướm lượn | thong thả nhìn quanh |
| Bơi | gợn nước, nhân vật nhấp nhô | quạt tay theo nhịp |
| Bên hồ | mặt nước lấp lánh, vòng thở | thở cùng |
| Đồ vật / địa điểm | sương tan, hé lộ nơi mới | khám phá |
Không thất bại, không đếm ngược, không ngẫu nhiên; `prefers-reduced-motion` thì cảnh tĩnh.

### 3.3 Phần thưởng
- **NPC (nhiệm vụ thật)**: sau `complete`, NPC vẫy tay, đúng `result.points` ngôi sao bay từ NPC về ô Sao trên HUD, số tăng khi sao tới. 0 điểm (đạt trần): không có sao, lời cảm ơn. `duplicate`: không diễn.
- **Môi trường**: nhận quyền sở hữu vật/khu vực: biển tên "Của bạn", đổi diện mạo (luống hoa nở, phao ở hồ, gối trên võng), có trong Túi đồ. Không Sao. Lưu bằng `collect` (khóa `own_*`); khi sưu tầm đang tắt thì chỉ giữ trong lượt chơi và nói rõ chưa lưu. Ngưỡng Sao công trình không đổi.
- Hoạt động trong game không bao giờ được tính là đã làm việc ngoài đời.

### 3.4 Sổ tay gợi ý (thay danh sách trong 3D)
Nút HUD "Sổ tay": mỗi việc hôm nay là một dòng gợi ý ("Cô Lan đang đợi ở vườn", trạng thái, khung giờ) kèm nút "Mở việc này" vào thẳng màn hoạt động, nên bàn phím và trợ năng vẫn làm được mọi việc mà không cần đi bộ (giữ quy tắc hiện hành). Ví Sao, trần ngày/tuần, Thẻ nghỉ và hộp hỗ trợ nằm trong Sổ tay. Bảng việc trong cảnh mở Sổ tay. Làng 2D giữ nguyên danh sách.

Việc mà NPC không phù hợp (ví dụ ngủ trưa trên võng) vẫn do vật thể dẫn; NPC của bản đồ là người "trao Sao" sau khi xong: animation xuất phát từ NPC gần điểm đó.

### 3.5 Kỹ thuật cần thêm
- Bơi: vùng nước (`water`) trong `logic.js`, đi vào được, nhân vật chìm nửa người, tốc độ chậm; kiểm thử đường đi tới kho báu giữ nguyên.
- `engine`: `focusOn`, tư thế nhân vật (đứng/nằm/cúi/bơi), hạt hiệu ứng, `project(điểm)` ra tọa độ màn hình cho sao bay.
- File mới: `world3d/activities.js` (cảnh), `world3d/stories.js` (dữ liệu), phần UI trong `world-ui.js`, CSS `game.css`.
- `world3d/` vẫn không gọi API; không gửi vị trí.

## 4. Giai đoạn (duyệt từng giai đoạn)
| # | Nội dung | Đạt khi |
|---|---|---|
| A | `placeActivities`, điểm hoạt động, gợi ý, camera, màn kể chuyện bọc nhiệm vụ cũ, Sổ tay | mọi loại nhiệm vụ làm được trong thế giới |
| B | NPC trao sao, sao bay, HUD cập nhật | đúng điểm, đúng khi đạt trần / gửi lặp |
| C | Quyền sở hữu: khóa mới, hiển thị, Túi đồ | lưu một lần; tắt sưu tầm vẫn chơi được |
| D | Hoạt động mới ở Làng Khởi Đầu: võng, tưới, hái/ngắm hoa, bơi, bên hồ | mỗi cảnh khác nhau, bàn phím và cảm ứng |
| E | Mang sang Rừng và Hồ Trên Mây, trau chuốt, hiệu năng | kiểm thử đủ 3 bản đồ |

## 5. Kiểm chứng
- `npm test`: `placeActivities` (mọi mã, bản sao khảo sát, nhiệm vụ lạ, chưa đủ Sao), logic cảnh chỉ tăng tiến độ, vùng nước, khóa `own_*` (gửi lặp, 403 khi tắt, thiếu 023).
- Chrome headless + DB giả: đi tới điểm → làm → nhận sao; 1440/820/390; reduced motion; ảnh render thật.
- Hồi quy: làng 2D, bảng việc, trùm, kho báu, zoom.
- Sau mỗi giai đoạn: nhật ký, graphify; không commit khi chưa yêu cầu; không ghi Supabase thật.

## 6. Cần người có thẩm quyền
Lời dẫn và tên vật sở hữu (nội dung thử nghiệm); đổi trải nghiệm giữa lúc thu dữ liệu có thể ảnh hưởng kết quả nghiên cứu.
