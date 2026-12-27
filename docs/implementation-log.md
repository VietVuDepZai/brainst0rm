# Nhật ký triển khai

Tách ra từ `CLAUDE.md`. Mỗi mục: đã làm gì, file/migration, cách kiểm tra, điều chưa kiểm chứng. Thêm mục mới ở cuối.

#### Reward inventory stage 3B (migration 012) - implemented; user reported migration applied

- New migration: `backend/migrations/012_reward_inventory.sql`; run manually after 011. Never edit an applied migration.
- Tables: `reward_items`, `reward_unlocks`, and `reward_profile_prefs`; RLS is enabled and direct anon/authenticated access is revoked.
- `backend/src/services/reward.js` manages the catalog, idempotent unlocks based on cumulative stars, inventory, and equip rules. Student APIs: `GET /api/track/rewards/inventory`, `POST /api/track/rewards/equip`; admin APIs: `GET|POST /api/admin/rewards/items`, `PUT /api/admin/rewards/items/:id`.
- Student page: `#/track/inventory`; admin catalog management: `#/admin/rewards` (create, edit, hide, and show). Inline SVG uses an allowlist. The catalog starts empty so admins can add approved content.
- Changed modules: `backend/migrations/012_reward_inventory.sql`, `backend/src/services/reward.js`, `backend/src/controllers/rewards.js`, `backend/src/routes/index.js`, `backend/src/services/activity.js`, `frontend/js/tracking.js`, `frontend/js/app.js`, `frontend/css/tracking.css`.
- No tests or browser checks were run for stage 3B. User reported migration 012 applied; manual browser verification remains pending.

#### Companion pet stage 3C - implemented; manual verification pending

- No migration is needed. The selected companion is stored in `reward_profile_prefs.equipped.pet`; the server accepts only the fixed species `cat`, `bunny`, `fox`, and `bear`. The companion defaults to `cat`.
- Student page: `#/track/pet`; companion shortcut is on the tracking dashboard, and reward tabs link to the companion, tasks, and inventory.
- `frontend/js/pet.js` renders local inline SVG companions with a small pre-approved species list and positive/neutral greetings only. Its only background movement is gentle breathing under `prefers-reduced-motion: no-preference`; no free-text pet names or care schedule are used. An equipped `pet_item` appears as decoration.
- `POST /api/track/rewards/equip` accepts `{kind:'pet',itemCode:<species>}` or `{kind:'pet',itemCode:null}`. This shares the existing profile preferences table and tracker authorization.
- `reward_profile_prefs.reminders_enabled` is changed through tracker-only `PUT /api/track/rewards/reminders` with `{enabled:boolean}`. The in-app reminder appears only on the tracking dashboard when enabled. A browser notification is optional, requested only by a direct student click, limited to once per local device day, and never runs in the background; no email/SMS or contact data is used.
- The student nav is rendered in `frontend/js/tracking.js` for all `#/track` routes and styled in `frontend/css/tracking.css`: fixed bottom under 768px with safe-area padding, floating pill at 768-1023px, and a sticky vertical sidebar at 1024px+. It links to progress, pet, tasks, and inventory.
- No tests or browser checks were run. Stage 3D is implemented; manual responsive and opt-in verification remains pending. Stage 4 mini-game code is implemented; apply migration 013 and manually verify.


#### Tài khoản học sinh (migration 019) - đã làm, chờ chạy migration

- Theo quyết định của chủ dự án (2026-11-20): học sinh đăng nhập bằng **tên đăng nhập + mật khẩu** (không email/SĐT). Bảng `tracking_accounts(profile_id unique, username unique ^[a-z0-9_]{3,30}$, password_hash bcrypt)`; xóa hồ sơ thì xóa tài khoản (cascade).
- Tài khoản chỉ tạo được khi **đã có hồ sơ** (sau khảo sát + đồng ý), nên không tạo hồ sơ trước khi đồng ý. Mã khôi phục vẫn giữ làm dự phòng.
- Service `services/tracking-accounts.js` (factory nhận `db`, `mintCredential`); controller `accounts` trong `controllers/tracking.js` (`useTrackingService(service, db)` thay cả hai trong test). API: `POST /api/track/account/login` (công khai, giới hạn tần suất), `GET|POST /api/track/account`, `PUT /api/track/account/password` (cần cookie). Thiếu 019 → đọc trả `available:false`, ghi trả 503.
- UI: `#/track/login` (khung `frame(..., { bare: true })` không có thanh tab), form tạo tài khoản sau khi lưu kết quả và ở trang Tiến độ, link "Khu học sinh" trên trang đăng nhập chính. Mọi 401 ở trang học sinh chuyển về `loginView()`.
- Test: `test/tracking-accounts.test.js`.
- Form đồng ý của khảo sát có thêm khối **tùy chọn** "Tạo tài khoản đăng nhập" (`#track-user`/`#track-pass`): enroll xong mới gọi `POST /track/account`; lỗi tạo tài khoản không làm mất hồ sơ (hiện toast, form tạo tài khoản vẫn còn ở trang Tiến độ). Chưa chạy kiểm tra trình duyệt cho khối này.

#### Game một màn hình thống nhất (2026-11-21) - đã làm

- Chủ dự án yêu cầu game như trò chơi thật (tham khảo Rise of Kingdoms): **một giao diện chơi**, thế giới ở giữa, HUD, nhấn vào nhân vật/công trình để tương tác, mọi chức năng mở bằng panel trong game. **Cấm** chia tab Nhân vật/Công trình/Việc hôm nay, cấm chuyển trang, cấm giao diện kiểu dashboard.
- `gameView(open, arg)` + `renderGame` + `openPanel(kind)` trong `frontend/js/tracking.js`; CSS riêng `frontend/css/game.css` (tiền tố `.gw-`, nạp sau tracking.css). Màn hình game chiếm toàn bộ viewport (`app bare gw-app`), KHÔNG dùng `frame()`.
- Thế giới: `Village.scene(state, { interactive: true })` thêm `role=button`/`tabindex`/`data-building`/`data-hero`/`data-pet-sprite`, `preserveAspectRatio="xMidYMax slice"`; kéo chuột để xem, chạm thì cuộn ngang tự nhiên (`.gw-world` cuộn ngang, trang không tràn). Mobile dùng `aspect-ratio:1.85` để cắt bớt trời.
- HUD: chân dung + cấp làng (`Village.levelOf` = số công trình, chỉ hiển thị), thanh tiến độ tới công trình kế tiếp, Sao/công trình/chuỗi, nút hỗ trợ (luôn có khi khảo sát có kênh hỗ trợ), cài đặt, thoát. Theo dõi "Việc hôm nay" ở góc trái; thanh hành động: Nhiệm vụ · Túi đồ · Nhân vật · Sổ làng.
- Panel: `quests` (dùng `tasksBody` + `wireTasks(data, refresh, root)`), `building` (giải thích + việc liên quan làm ngay tại chỗ, nền đất chưa mở hiện tiến độ), `hero` (tùy chỉnh, nhân vật trong làng đổi ngay), `bag` (vật phẩm, trang bị/gỡ), `codex`, `support`, `settings` (lời nhắc + thông báo thiết bị). Esc đóng panel; `frame()` gỡ `document.onkeydown` khi rời game.
- Đã xóa trang riêng `tasksView`, `petView`, `inventoryView`; `#/track/tasks|pet|inventory` mở thẳng panel tương ứng trong game. Điều hướng trang học sinh ngoài game còn: Tiến độ · Vào game.
- Researcher dashboard: căn đều chiều cao ô lọc (`.survey-filters`, `.response-card .review-tools` = 48px), lưới lọc phản hồi 4 cột, ẩn thanh admin trống trên mobile. Chưa đổi bố cục lớn các trang khác (đã chụp kiểm tra: không tràn ngang ở 390).

#### Nâng cấp khảo sát + game (2026-11-20, theo tieu-chi-giao-dien-game.md) - đã làm, chờ chạy migration 020

- **Khảo sát**: không tự chuyển câu sau khi chọn (chỉ khi bấm Tiếp tục); sửa lỗi "Quay lại" không khôi phục đáp án (restore chạy sau wire); câu hỏi giờ giấc (key kết thúc bằng `bedtime`/`waketime` hoặc `settings.input='time'`) dùng bộ chọn giờ/phút + "Bây giờ" + gợi ý nhanh, ghi `HH:MM` vào cùng ô nhập nên `collect()`/`parseClock` không đổi. Tín hiệu chất lượng (too_fast, straight-lining…) là cờ nhà nghiên cứu xem, không chặn hay bắt người tham gia chờ: giữ nguyên. Khảo sát có thể đăng nhập tài khoản học sinh ngay ở màn hình hoàn thành để gắn kết quả vào hồ sơ cũ (`/track/enroll` cùng `responseId`, trong 2 giờ).
- **Cổng game**: `requireStudentAccount` (controllers/tracking.js) chặn mọi `/api/track/rewards/*` nếu hồ sơ không có `tracking_accounts` (403, `code: student_account_required`); thiếu 019 → 503. KHÔNG chặn `/me`, `/assessments`, `/credentials`, `/account*`, `/signout`, `/profile`: người chỉ có mã định danh vẫn khảo sát và xem tiến triển. Frontend: `lockedView()` (tạo tài khoản tại chỗ), thẻ "Game" ở trang Tiến độ.
- **Khảo sát mặc định (migration 020)**: bảng `survey_votes(admin_id pk, survey_id)`; mỗi admin một phiếu đổi được; chỉ khảo sát đã xuất bản được tính; nhiều phiếu nhất thắng, hòa → nhận phiếu sớm nhất → theo id; không có phiếu → không có mặc định. `GET /api/public/default-survey` (công khai, chỉ slug/title/description); admin: `GET|PUT|DELETE /api/admin/survey-votes`, trang `#/admin/vote`. Trang chủ `#/` khi CHƯA đăng nhập hiển thị đúng một khảo sát đó (`surveyView(slug,null,{home:true})`); người đã đăng nhập vẫn vào bảng điều khiển. Đăng nhập nhà nghiên cứu: `#/login`. Tôi hiểu "không hiển thị danh sách nhiều khảo sát" là phía người tham gia.
- **Game "Làng nhỏ" là một màn hình**: HUD + cảnh pixel + 3 tab trong game (Việc hôm nay = `tasksBody()` dùng lại `wireTasks(data, refresh)`; Nhân vật; Công trình). Nhân vật tùy chỉnh: chỉ số bộ phận (`AVATAR_LIMITS` trong reward.js khớp `AVATAR_PARTS` trong village.js), lưu ở `reward_profile_prefs.equipped.avatar` qua `equip {kind:'avatar', avatar}`, validate nghiêm ngặt; bộ lọc `inventory()` không được xóa `avatar`. Điều hướng học sinh còn 4 mục: Tiến độ, Game, Kho đồ, Thú cưng; `#/track/tasks` chuyển vào tab Việc hôm nay. Không thêm nguồn Sao mới (Sao chỉ từ nhiệm vụ).
- Công cụ kiểm tra trình duyệt: script CDP ở scratchpad (Chrome headless qua `--remote-debugging-port`, `Runtime.evaluate`, `Page.captureScreenshot`) + harness tạm `backend/_harness.mjs` (đã xóa; dựng lại từ `test/helpers/fake-db.js`, cần hàng `tracking_accounts` thì game mới mở).
- Chưa làm: viết lại toàn bộ giao diện bảng điều khiển nhà nghiên cứu (chỉ tinh chỉnh khảo sát, màn hình hoàn thành, game); câu hỏi theo dõi sau nhiệm vụ kiểu "có thấy tỉnh táo hơn không" (cần quyết định về dữ liệu thu thập).

#### Mini-game "Làng nhỏ" - đã làm

- `frontend/js/village.js` (nạp sau `games.js`, trước `tracking.js`): pixel art SVG nội tuyến, 11 công trình mở theo **tổng Sao đã nhận** (không tiêu, không mất, không ngẫu nhiên), nhân vật + mèo chỉ vui, ngày/đêm theo giờ máy, hoạt ảnh chỉ khi `prefers-reduced-motion: no-preference`. Ngưỡng mở là **bản thử nghiệm** cần người có thẩm quyền xác nhận.
- `MECHANISMS` diễn giải cơ chế sinh học từ `solution.md` cho từng mã nhiệm vụ; hiện ở thẻ công trình và mục "Vì sao việc này có ích?" trên thẻ nhiệm vụ. Không phải chẩn đoán.
- API chỉ đọc `GET /api/track/rewards/village` (`reward.village()`, chỉ cần migration 009). Lưu ý: nhóm (và do đó nhiệm vụ) cần `tracking_sessions.band` không null, nên DB thật **phải chạy 018** thì nhiệm vụ mới mở cho học sinh mới.
- Kiểm tra trình duyệt: Chrome headless có bề rộng cửa sổ tối thiểu ~500px nên ảnh 390px trông bị cắt; đo tràn ngang bằng iframe 390px (`scrollWidth`).

#### Reward mini-games stage 4 (migration 013) - implemented; migration and manual verification pending

- Migration: `backend/migrations/013_reward_task_games.sql` adds nullable `reward_tasks.game` with a strict allowlist and matching completion-type constraint. It attaches games only to known placeholder seed rows R-03, Y-01, and R-05. Apply manually after migration 012. The planned migrations shift: assent 014, control-group exports 015, retention 016, per-response bands 017.
- Admin chooses an allowlisted game in the task editor. Service validation requires timer for `breathing` and `rest_timer`, and count_chars for `three_plans`. When 013 is absent, ordinary task edits without a game retain compatibility; assigning a game returns a migration hint.
- Student games reuse existing start/complete endpoints and scoring. R-03 uses a breathing circle with no breath holds and an explicit stop action that deletes its server timer start; Y-01 uses the existing server-timed rest flow; R-05 has three browser-only text fields and sends only the combined character count. No user text is stored or sent.
- Standard participant flow: create a research project, link a survey, configure tracking/bands/rewards from that linked survey's `#/tracking/:surveyId` page, and publish the survey. After submission, the participant can explicitly agree to create the anonymous tracker profile; only then does the completion screen offer `#/track/tasks` when rewards are enabled. The game profile is not created before completion or consent.
- Completion confetti uses 5-8 decorative pieces for 600ms and is disabled under reduced motion. There is no leaderboard, random prize, penalty, or change to points.
- Files: `backend/migrations/013_reward_task_games.sql`, `backend/src/services/reward.js`, `backend/src/services/reward-seed-tasks.js`, `frontend/js/games.js`, `frontend/js/tracking.js`, `frontend/js/app.js`, `frontend/index.html`, `frontend/css/tracking.css`. No tests or browser checks were run.

#### UI kit dùng chung (2026-11-21, theo tieu-chi-website-dep.md) - đã làm, chưa kiểm tra trình duyệt

- `frontend/js/components.js` xuất `window.UIKit` (hàm trả chuỗi HTML, tự thoát văn bản): `button({label,variant:'primary|secondary|outline|danger|text-danger',icon,href,size:'sm',block,attrs})`, `card`, `chip({text,tone})`, `field({label,control,hint,error,id})` (id phụ `${id}-hint`/`${id}-err`; tự đặt `aria-describedby` trên control), `emptyState`, `skipLink(targetId)`. `icon`/`body`/`action` là HTML tin cậy (svg()); chỉ nhãn/tiêu đề được thoát. `emptyState()` trong app.js giờ gọi UIKit; chưa chuyển hàng loạt các chỗ dùng `class="btn"` cũ (cố ý, chỉ chuyển khi đang sửa chỗ đó).
- `frontend/css/components.css`: token `--focus-ring` thay các chuỗi `.card .btn:focus-visible…`, hover thật cho `.btn` (nâng 1px chỉ khi không `prefers-reduced-motion: reduce`), `.btn-sm` (vẫn 44px), `.btn-block`, `.uk-field`, `.skip-link`, `.not-found`. Không đổi phông Nunito hay bảng màu Cozy Purple. Chưa gỡ các chuỗi trùng cũ trong cozy.css (chờ có ảnh so sánh).
- Đã thêm: liên kết "Bỏ qua tới nội dung" (`#main-content` ở `shell()`, `#tk-main` ở `frame()`; chưa có ở trang khảo sát `.sv` và game), meta description + Open Graph + favicon trong `index.html`, trang 404 SPA `notFoundView()` (hash lạ không còn rơi về tổng quan). Skip link dùng `data-skip` + JS vì định tuyến bằng hash.
- Đã kiểm tra bằng Firefox headless + geckodriver (snap, `/snap/bin/geckodriver`) với harness tạm (dựng từ `fake-db`, đã xóa; nhớ `useSurveyVotes/useTrackingService/useRewardService` để route công khai dùng fake DB). Kiểm tra 320/390/1440 bằng iframe: 0 tràn ngang, 0 điều khiển <44px, 0 ô chưa có nhãn, 0 chữ <12px, mỗi trang đúng 1 `h1`.
- Cũng đã làm: skip link + `role="main"` cho trang khảo sát `.sv`, nhãn `for` cho `#qt/#qo` ở trình tạo, `h1` ẩn ở trình tạo, 404 dùng `h1` (`emptyState({level})`), `robots.txt`, chữ phụ 11px nâng lên 12px, vùng chạm 44px cho tab/breadcrumb/bảng/credit.
- Chưa làm (cần quyết định của chủ dự án, không tự bịa): trang chính sách bảo mật/điều khoản và thông tin liên hệ (§8), chế độ tối, sitemap (định tuyến bằng hash nên không có URL riêng). Chưa gỡ các chuỗi chồng trong cozy.css; game (`.gw-`) chưa kiểm tra theo bộ này.
- Sửa sau ảnh thật (2026-11-21): quy tắc `.nav a>span{12px}` từng làm nhỏ nhãn menu bên (đã gỡ; chỉ thanh tab mobile dùng 12px); `.sv nav a{padding:5px 0}` (style.css) ép hai nút trang chủ khảo sát sát chữ (đã sửa bằng `.sv .home-links a`); `main.workspace-main` căn giữa trên ≥1024px (trước dính trái ở màn 1920/2560); đầu trang tổng quan gom hai nút về phải; tiêu đề khảo sát không còn bị bó `max-width`; tiêu đề hoạt động admin xuống dòng thay vì bị cắt. Bài học: khi thêm quy tắc kích thước chữ chung, kiểm tra ảnh thật vì các selector cũ trong style.css/cozy.css có độ ưu tiên cao hơn hoặc bị ghi đè bất ngờ. Harness kiểm tra nằm ở scratchpad, dùng symlink `node_modules` của backend (không để file trong repo).
- Đăng nhập học sinh (2026-11-21): thẻ lệch phải vì `.tk` ≥1024px là lưới 2 cột chừa chỗ menu dù trang `bare` không có menu (đã sửa trong components.css bằng `:has(.tk-bottom-nav)`); thêm placeholder cho hai ô; ẩn `<p class="err">` rỗng (gây khoảng trống lớn trước nút).
- Game UI/UX theo tieu-chi-giao-dien-game.md + tomorrow.md (2026-11-21): chip dùng SVG thay emoji, vùng chạm >=44px (kể cả nút tròn trên mobile), chữ >=12px, lời chào có nút 'Xem việc nhỏ' (gợi ý nhẹ, không ép; ẩn tên việc ở mobile), nền đất của công trình kế tiếp sáng nhẹ (`.vl-next`, chỉ chuyển động khi không reduced-motion), Sổ làng thành bộ sưu tập (tiến độ khám phá, câu mở đầu từng mục, số lần làm việc liên quan). Giữ nguyên quy tắc: Sao chỉ từ nhiệm vụ, không ngẫu nhiên/xếp hạng/mất mát. Khảo sát vẫn là khung riêng; chưa thêm quest đánh giá lại (cần chủ dự án quyết định có cho đánh giá lại trong game và có thưởng hay không; mặc định không thưởng Sao). Harness game ở scratchpad (gharness.mjs, dựng tracking_accounts + phiên có band + hoàn thành mẫu).
- Nhiệm vụ riêng của khảo sát + lịch theo ngày (2026-11-21, migration `021_survey_reward_tasks.sql`, chờ chạy tay): `reward_tasks` thêm `survey_id` (cascade), `start_day`/`end_day` (1–365); `reward_completions.task_id` đổi từ restrict sang cascade để xóa được khảo sát. Quy tắc: khảo sát có ≥1 nhiệm vụ riêng đang hiện thì học sinh CHỈ thấy các nhiệm vụ riêng (`taskPool`), không có thì dùng bộ chung như cũ; ngày 1 = ngày giờ VN của lần đánh giá xác định nhóm (`programDay`, `groupFor` trả `startedAt`); `resolveTask` (start/complete) áp cùng quy tắc nên gọi API trực tiếp cũng không làm được việc của khảo sát khác hoặc ngoài lịch. Mã nhiệm vụ do máy chủ sinh (`S<6 hex>-NN`). API `GET|POST /api/tracking/surveys/:surveyId/tasks`, `PUT .../tasks/:taskId` (chỉ chủ sở hữu ghi, như cấu hình theo dõi; 404 nếu nhiệm vụ không thuộc khảo sát; thiếu 021 → ghi 503, đọc `available:false`). `#/admin/rewards` chỉ liệt kê nhiệm vụ chung. UI: mục "Nhiệm vụ và lịch" ở `#/tracking/:surveyId` (`loadSchedule` trong tracking.js, bảng nhiệm vụ × ngày, cột đầu dính, cuộn trong khung; `taskDialog(task,{surveyId})` dùng chung với admin). "Câu trả lời nhiệm vụ" = `completion_type` (tự báo cáo/đếm giờ/đếm ký tự/chọn loại); không có kiểu chữ tự do, lựa chọn không ảnh hưởng điểm. Test: `test/survey-reward-tasks.test.js` (9), toàn bộ `npm test` xanh. Kiểm tra trình duyệt bằng harness game (scratchpad bị dọn định kỳ: dựng lại `gharness.mjs`; geckodriver cũ giữ cổng nên dùng cổng khác).

#### Rút gọn CLAUDE.md + mô hình subagent graphify (2026-11-22)

- `CLAUDE.md` từ 301 dòng/55 KB xuống 97 dòng/15 KB: lộ trình và trạng thái chuyển sang `docs/reward-roadmap.md`, nhật ký này nằm ở `docs/implementation-log.md`. Không xóa nội dung. Bản gốc trước khi tách chỉ ở scratchpad (có thể đã bị dọn).
- `~/.claude/skills/graphify/SKILL.md` Step B2: thêm `model="haiku"` cho subagent trích xuất (sửa cục bộ, có thể bị ghi đè khi nâng cấp graphify). Kiểm tra một lần trên `docs/reward-roadmap.md`: JSON hợp lệ, 18 nút/22 cạnh, không cạnh treo, đọc hết file; chưa so với bản Sonnet cùng file nên chưa kết luận chất lượng ngang nhau: nếu đồ thị thưa hơn rõ rệt thì bỏ `model` hoặc dùng `sonnet`.

#### Giao diện nhiệm vụ theo kiểu + câu hỏi giờ trong ngày + tải ảnh (2026-11-22)

- Mục tiêu: làm đa dạng giao diện thêm nhiệm vụ từng khảo sát, dùng chung biểu mẫu với trình tạo câu hỏi, thêm dạng câu hỏi "Giờ trong ngày", cho phép tải ảnh khi chọn dạng câu hỏi "Hình ảnh".
- Backend: thêm `'time'` vào `TYPES` trong `backend/src/services/surveys.js`; `cleanQuestion` export, thêm `cleanImages` và `settings.images` (PNG/JPEG/WebP/GIF data URL; tối đa 200.000 ký tự/ảnh và 800.000 ký tự/câu); nhãn/giá trị lựa chọn được trim và giới hạn 200 ký tự. `saveQuestions` bọc insert/update để lỗi `23514` trên `question_type` trả HTTP 503 kèm gợi ý chạy migration `022`. Migration mới `backend/migrations/022_question_type_time.sql` bỏ mọi ràng buộc CHECK nhắc `question_type` rồi tạo lại gồm `time`.
- Frontend trình tạo câu hỏi: thêm `time` vào `types`, `mk()`, nhóm `Nhập liệu` (text, longtext, time); `isTimeQuestion` hỗ trợ `question_type='time'`; preset generic `day`; `collect()`/`restore()` xử lý time qua `.tpick-val`; `imgSrc` và render ảnh thật cho câu hỏi `image`; `compressImage()` (tối đa 720px, WebP/JPEG, <180 KB, đầu vào tối đa 8 MB); xem trước trực tiếp `pp-preview`; khu tải ảnh từng lựa chọn; tìm kiếm trong thư viện; `drawCv()` gọi `wireTime`.
- Hộp thoại nhiệm vụ: `TASK_STYLES` (self_report/timer/count_chars/choice) xuất qua `window.TaskStyles`; `taskDialog` mới có thẻ kiểu, trường theo kiểu, chi tiết nâng cao, xem trước học sinh, kiểm tra đầu vào, giữ nguyên body API. `tracking.js` `loadSchedule()` thêm dải thêm nhanh theo kiểu (`[data-sched-add-style]`) và nút tùy chỉnh `#tk-sched-add`, gọi `taskDialog(null,{surveyId,completionType})`.
- CSS: `.lib-search`, `.pp-preview`, `.pp-section`, `.pp-hint`, `.img-uploads`, `.img-upload*`, mở rộng `.task-dialog` 980px và `.task-dialog-head`, `.task-styles`, `.task-style*`, `.task-dialog-body`, `.task-advanced`, `.task-preview*`; `.tk-task-styles`, `.tk-style-add*`.
- UI kit dùng chung: thêm `UIKit.inputField`/`textareaField` trong `components.js`; `app.js` dùng chung cho `taskDialog`, `rewardItemDialog` và trình tạo câu hỏi.
- Test: `backend/test/survey-questions.test.js` (7) và `backend/test/survey-question-time-http.test.js` (3); toàn bộ `npm test` xanh (209 test). Kiểm tra cú pháp `node --check` cho `app.js`, `components.js`, `tracking.js`, `surveys.js` đều qua.
- Chưa kiểm chứng: ảnh render thật ở 1440/820/390 px (Firefox headless trong môi trường này không khởi chạy được qua playwright-core; harness Chrome trước đây đã bị dọn); migration `022` chưa chạy trên Supabase thật; cần người dùng chạy tay.

#### UI/UX tổng thể + cảnh báo tốc độ + màn hình kết quả + nút nhiệm vụ (2026-11-22)

- **Cảnh báo hoàn thành quá nhanh**: thêm `speedViolationModal(duration, minSec)` trong `frontend/js/app.js` (modal có icon cờ 🚩, giải thích và 2 nút Xem lại / Vẫn gửi). Trong `surveyView`, khi nộp bài cuối cùng, nếu thời gian làm < `Math.max(8, round(n*2.5))` giây thì hiện modal trước khi gửi; người dùng có thể xem lại hoặc tiếp tục. CSS `.speed-modal*` trong `cozy.css`.
- **Màn hình kết quả**: `stage-done` được làm lại với illustration SVG pastel, thẻ `.result-card`, thống kê câu đã trả lời / thời gian / tổng câu hỏi, feedback theo chất lượng (`normal`/`suspicious`/`spam`) và band tracking. CSS `.result-*` trong `cozy.css`.
- **Nhiệm vụ & phần thưởng**: thêm nút "Nhiệm vụ & phần thưởng" trong `adminView('surveys',...)` liên kết tới `#/tracking/:surveyId` để researcher cấu hình nhiệm vụ, lịch và phần thưởng cho từng khảo sát.
- **Tài liệu**: cập nhật `docs/implementation-log.md`; graphify-out đã cập nhật.
- Kiểm tra: `node --check frontend/js/app.js` qua, `npm test` 210/210 pass, `git diff --check` sạch. Chưa kiểm chứng bằng trình duyệt thật.

#### Ba kiểu nhân vật + đổi thú cưng nhanh hơn (2026-11-22, theo newtask.md)

- Nhân vật: giữ **Mặc định** (tùy chỉnh màu da/tóc/áo như cũ), thêm **Emma** (mũ lông trắng trùm đầu, áo đen kiểu gấu trúc, tóc đen, mắt to, má hồng, môi chúm chím) và **Tịnh** (chó bông đầu kem, tai cụp, thân trắng, mắt to). Cả hai vẽ bằng SVG pixel nội tuyến trong `frontend/js/village.js`, chỉ tham khảo ảnh người dùng gửi, không tải/nhúng ảnh thật và không thu thêm dữ liệu.
- Backend: `reward.js` thêm `AVATAR_PRESETS = ['default','emma','tinh']`; `normalizeAvatar` chỉ lưu khóa `preset` khi là nhân vật dựng sẵn (bỏ qua/không lưu `default` để dữ liệu cũ giữ nguyên hình dạng), preset lạ bị bỏ qua khi đọc và trả 400 khi ghi nghiêm ngặt. Không cần migration mới (`equipped` là JSONB).
- Giao diện: `tracking.js` `avatarEditor` thêm ba thẻ chọn kiểu nhân vật (có ảnh xem trước); khi chọn Emma/Tịnh thì ẩn phần chỉnh bộ phận, chọn Mặc định thì hiện lại. `village.js` xuất `CHARACTER_PRESETS`, `heroMarkup`, `companionMarkup`.
- Tốc độ đổi thú cưng/nhân vật: trước đây mỗi lần bấm là dựng lại **toàn bộ cảnh làng** (~12–14 KB SVG) rồi thay hai nhóm; nay chỉ thay phần thân bên trong `.vl-hero`/`.vl-cat` và chân dung HUD. Đổi thú cưng vẫn lạc quan (hiện ngay), thêm spinner trên nút đang lưu + dòng trạng thái `aria-live`, hoàn tác nếu API lỗi. Lưu nhân vật không còn gọi lại `gameView('hero')` (không tải lại 3 API).
- CSS: `.vl-presets`, `.vl-preset*`, `#vl-parts[hidden]`, `.vl-pet-status`, `.vl-pill.is-saving`, hoạt ảnh `.vl-swap` (tắt khi `prefers-reduced-motion: reduce`); mobile ≤380px xếp thẻ 2 cột.
- Test: thêm 1 test preset trong `backend/test/reward.test.js`; `npm test` xanh 210/210. Đã kiểm tra cú pháp `node --check` cho `village.js`, `tracking.js`, `reward.js`.
- Chưa kiểm chứng: ảnh render thật trong trình duyệt (chỉ raster hóa các `<rect>` bằng PIL để xem hình pixel; chưa chạy Chrome/Firefox headless trong môi trường này). Cần người dùng mở `#/track/village` → Nhân vật để xem ở 1440/820/390 px.
#### Game 3D, giai đoạn 0: nền tảng (2026-11-26)

- Kế hoạch đã được chủ dự án duyệt: `docs/world3d-plan.md` (Three.js cục bộ, trùm boss không thể thua và không cho Sao, vật phẩm lưu máy chủ ở migration 023, điện thoại có điều khiển chạm, giữ làng 2D làm chế độ nhẹ). Làm từng giai đoạn, duyệt xong mới sang giai đoạn sau.
- Game giờ **dựng khung một lần** (`mountGame`: `#gw-world`, `#gw-ui`, `#gw-panel`), sau mỗi hành động chỉ cập nhật cảnh/HUD/bảng (canvas 3D sau này không bị hủy). `openPanel` gỡ xử lý sự kiện cũ trên thân bảng.
- Dọn dẹp: `Tracking.disposeGame()` được gọi từ `render()` (khi route không phải game) và `frame()`; phím Esc dùng `addEventListener` có gỡ; `game.token` bỏ kết quả tải về muộn. `disposeGame` gọi `window.World3D?.dispose()` cho giai đoạn 1.
- three.js 0.187.0 chép vào `frontend/vendor/three/` (chưa thu nhỏ, ~2,1 MB thô / ~0,42 MB gzip). `frontend/js/world-support.js`: chọn chế độ (3D mặc định tắt, thử bằng `?world=3d`; thiếu WebGL2 hoặc người dùng chọn → nhẹ) và tải thư viện, lỗi trả null. Chưa có cảnh 3D nên người dùng không thấy gì khác.
- Test: `test/world3d-foundation.test.js` (6: computeStreak, Thẻ nghỉ, mở khóa, cancelStart/village, chọn chế độ, tải thư viện); `npm test` 216/216. Trình duyệt (Firefox + DB giả): hoàn thành việc trong bảng giữ nguyên khung và cập nhật Sao; đổi route trong game; Esc; rời game; rời khi đang tải; `/vendor` trả đúng MIME; không lỗi JS; 390px không tràn.
- **Chưa kiểm chứng:** triển khai Vercel có phục vụ `/vendor/*.js` đúng hay không (cần bản preview của chủ dự án); test không tốn công đo tốc độ khung hình.
- Hồi quy ngắn: mở khảo sát công khai và sang câu 1, `#/track`, `#/track/login`, trang đăng nhập nhà nghiên cứu: không lỗi JS (chưa chạy lại hành trình nộp bài, theo dõi tiến triển và các trang nhà nghiên cứu sau đăng nhập). Thêm `.graphifyignore` loại `frontend/vendor/`.

#### Game 3D, giai đoạn 1–5 (2026-11-26)

- Vercel: `https://brainst0rm-exe.vercel.app/vendor/three/*.js` trả 200 `application/javascript` (chỉ đọc bằng HEAD).
- Frontend: `world3d/` (`logic`, `world`, `maps/*`, `voxel`, `scene`, `input`, `engine`, `index`), `world-ui.js` (bản đồ, trùm, nhân vật phụ, màn chính, sưu tầm, thành tích, chọn chế độ/chất lượng), nối vào `tracking.js`; CSS ở cuối `game.css`. 3 bản đồ (đồng cỏ, rừng đèn lồng, hồ trên mây), đi/chạy/nhảy, WASD/mũi tên/E/Q/R, kéo xoay camera, cần gạt và nút nhảy cho cảm ứng. 3 trùm không thể thua: thở theo nhịp, thắp đèn từ nhỏ đến lớn, gom đốm sương.
- Backend: migration `023_world3d.sql` (`world3d_enabled`, `reward_world_items`), `services/world3d-content.js`, `reward.world()/collect()`, `GET|POST /api/track/rewards/world[/collect]`, `village()` trả `world3d`; công tắc ở `#/admin/rewards`.
- Test: `npm test` 233/233 (thêm `world3d.test.js` 9, `world3d-client.test.js` 8). Firefox headless có WebGL (Intel) + DB giả: đi/nhảy, E mở bảng, hoàn thành việc giữ nguyên canvas và cập nhật Sao, nhặt đồ, 3 trùm, đổi bản đồ, 2D↔3D, đổi route 4 lần (tối đa 1 canvas, rời game còn 0), 390/320/820 không tràn, nút ≥44px, cần gạt, giảm chuyển động, không WebGL → 2D, tắt → 2D và không tải three.js, xem thử khi tắt, tải thư viện lỗi → 2D, công tắc admin, nộp khảo sát, các trang nhà nghiên cứu: không lỗi JS. Khoảng 85–110 lệnh vẽ, ≤40k tam giác.
- **Chưa kiểm chứng:** tốc độ khung hình và cảm ứng trên máy/điện thoại thật, Safari; migration 023 chưa chạy trên Supabase thật.
- Không làm: âm thanh; thu nhỏ three.js (gói 0.187 không kèm bản .min). Nhiệm vụ không gắn được với trùm theo mã (nhiệm vụ khảo sát có mã sinh tự động) nên cổng dùng Sao và số việc đã làm.
- Sửa: nhặt đồ lưu lỗi (vd 429) thì món đồ hiện lại, bước ra rồi vào lại để thử. Rủi ro còn lại: giới hạn 60 lần/15 phút của `/world/collect` tính theo IP nên cả lớp chung mạng có thể chạm giới hạn.

#### Chuột điều khiển camera và màn chọn 2D / 3D beta (2026-11-26)

- Yêu cầu chủ dự án. **Thay đổi quyết định cũ "3D mặc định tắt":** mọi học sinh có WebGL2 được chọn Làng 2D hoặc Thế giới 3D (BETA) mỗi lần vào game (đánh dấu lựa chọn lần trước, lưu trên thiết bị). Không ai bị chuyển sang 3D nếu không chọn. `?world=3d` không còn tác dụng. Công tắc admin giờ chỉ bật sưu tầm; không còn cách tắt hẳn 3D từ trang admin.
- Chuột (`world3d/input.js`): bấm vào cảnh để khóa con trỏ và rê để xoay; Esc (trình duyệt) hoặc mở bảng thì nhả; nút "Chơi" ở màn chào cũng khóa; không khóa được thì kéo chuột; cảm ứng giữ cách cũ. Góc nhìn dọc nới 0.1–1.2.
- Bỏ trường `world3d` trong `GET village`. Nhãn "3D BETA" trên HUD.
- Kiểm tra: `npm test` 233/233; Firefox headless: màn chọn (390px không tràn), khóa chuột thật sau cú bấm, rê chuột xoay camera, E/mở bảng nhả chuột, kéo dự phòng, rời game nhả, chọn lại, đổi trong Cài đặt không hỏi lại, đường `#/track/tasks`, không WebGL → 2D, hành trình 3D đầy đủ. **Chưa kiểm chứng:** phím Esc nhả chuột (trình duyệt headless không xử lý phím Esc giả), độ nhạy chuột trên máy thật, Safari.
- Màn chọn dùng lại dữ liệu vừa tải (không gọi lại village/today/inventory; quá 2 phút mới tải lại), chỉ 3D gọi thêm `/world`. Ghi chú đã thêm vào `docs/world3d-plan.md`.

#### Nhiệm vụ nhóm vàng, mức HCL-32, bảng nhân vật 3D (2026-11-27)

- Quyết định chủ dự án (đóng một phần mục §6 lộ trình): Y-01…Y-05 theo `task-for-yellow-one.md`: 15/15/20/15/20 Sao. Trần 50/ngày giữ nguyên. Vẫn đánh dấu tạm. **Bảng đỏ trong cùng file chưa áp dụng** (R-01 đòi gõ tên hoạt động trái nguyên tắc 3; điểm đỏ cao hơn cần xem lại nguyên tắc 1; cờ "thời gian online" là giám sát bị loại).
- Y-01: đếm giờ 11:00–14:00 (cột hành động ghi 12h30–14h00, gợi ý kiểm chứng ghi 11h–14h) + câu hỏi không bắt buộc, lưu nhãn. Y-02: chọn khoảng thời gian vào giấc, khung 04:00–12:00. Y-03/04 tự báo cáo. Y-05 mốc xác nhận 04:00–11:00 (±30 phút không kiểm được khi không lưu giờ dậy cố định).
- Sửa: nhiệm vụ đếm giờ bắt đầu đúng khung mà xong sau khung trước đây bị từ chối.
- HCL-32 `publishedBands` thành ba mức 0–13 / 14–20 / 21–32; cách chấm giữ nguyên.
- 3D, bảng nhân vật: đổi nhân vật/thú cưng không còn dịch thú cưng đi chỗ khác; thú cưng đứng cạnh khi xem; camera chuyển mượt; nảy nhẹ khi đổi; ẩn khung xem trước 2D trong 3D; bạn đồng hành xếp trên phần tùy chỉnh; nút Lưu dính đáy; điện thoại ẩn thanh trên khi xem.
- Test: `yellow-tasks.test.js` (6); `npm test` 239/239 (trước bản sửa tiếp theo). Firefox + DB giả: 5 việc vàng đúng điểm, Y-01/Y-02 hoàn thành, bảng nhân vật 1300 và 390px, không lỗi JS. Chưa chạy `apply-yellow-tasks.js` trên Supabase thật.
- Sửa tiếp: `today()` trả `startedAt` và vẫn cho hoàn thành lượt đếm giờ đã bắt đầu đúng khung (mở lại trang sau 14:00 vẫn có nút); bỏ lưu mốc bắt đầu trong sessionStorage. Điện thoại giữ nút hỗ trợ khi xem nhân vật 3D. `npm test` 241/241. Firefox: ngủ trưa bắt đầu trước 14:00, tải lại sau 14:00, hoàn thành +15; 3D đi/chuột/đổi 3 bản đồ/0-1-0 canvas, không lỗi JS.

#### Quyết định chủ dự án: trần 85, bỏ nhãn mẫu, PSQI, dữ liệu Y-01/Y-02 (2026-11-27)

- Trần ngày 85 (mặc định trong code); trần tuần giữ 250 (đã hỏi). Hoàn thành song song được xếp hàng theo hồ sơ trong tiến trình.
- Y-01…Y-05 `is_placeholder: false`; Y-01 ghi 11:00–14:00 ở mô tả, khung giờ và kiểm tra. Y-05 giữ xác nhận 04:00–11:00 + mốc thời gian. Nhóm đỏ và xanh không đổi (vẫn nhãn mẫu).
- PSQI: `backend/config/psqi-bands.json` (ngưỡng công bố + `study` chưa xác nhận); bỏ mốc 11 khỏi `seed-demo-study.js`; nhóm vàng PSQI tắt đến khi xác nhận; trang cấu hình theo dõi hiện thông báo.
- Dữ liệu Y-01/Y-02: `GET /api/tracking/surveys/:id/task-answers[.csv|.xlsx]` (owner/researcher), mục "Câu trả lời nhiệm vụ" ở `#/tracking/:id`; Excel mỗi nhiệm vụ một trang tính; xuất file ghi nhật ký `export.task_answers`. Không migration mới.
- `apply-yellow-tasks.js` thêm đổi trần ngày (chỉ khi còn 50) và nhận cả bản nạp 2026-11-27. Chưa chạy trên Supabase thật.
- Test: `owner-decisions.test.js`; `npm test` 253/253. Firefox + DB giả: thẻ vàng không còn "Nhiệm vụ mẫu", trần 85, mục câu trả lời (lọc, tải CSV/Excel), 390px không tràn, không lỗi JS.
- Chạy thử `apply-yellow-tasks.js` trên DB giả (xem → ghi → chạy lại): đúng kỳ vọng, dòng admin sửa được giữ (kể cả nhãn mẫu), trần 50 → 85, trần tuần 250 không đổi.
- Đổi đường dẫn quản trị sau đăng xuất/hết phiên từ `#/bakhibakhi` sang `#/blebleble` (3 chỗ trong app.js); bỏ liên kết 'Bạn là học sinh? Vào Khu học sinh' ở trang đăng nhập nhà nghiên cứu. Chưa kiểm tra trên trình duyệt (harness đã dọn), chỉ kiểm tra cú pháp và test.

#### HCL-32: chia 3 mức, nhiệm vụ vàng trong lịch khảo sát, thống kê nhiệm vụ (2026-11-28)

- Làm lại theo ý chủ dự án. `#/tracking/:id`: nút "Chia 3 mức theo HCL-32" (bật chia mức, điền 14/21; kênh hỗ trợ do người dùng nhập, chỉ lưu khi bấm Lưu); trong "Nhiệm vụ và lịch" nút thêm 5 nhiệm vụ vàng thành nhiệm vụ riêng của khảo sát (`POST /api/tracking/surveys/:id/tasks/yellow`, mã `Y-01-<12 hex>`, không tạo trùng, không ghi đè bản đã sửa).
- Thay mục câu trả lời Y-01/Y-02 bằng "Thống kê câu trả lời nhiệm vụ" cho mọi nhiệm vụ: tổng quan, theo nhiệm vụ (tỉ lệ từng câu trả lời, số ký tự), theo ngày, từng lượt; `GET .../task-stats[.csv|.xlsx]` (Excel: "Tổng hợp", "Chi tiết"). `task-answers.js` bỏ, thay bằng `task-stats.js`; mọi lượt mới lưu `meta.survey`. Không migration mới.
- Hộp xác nhận có thể không mang nhãn "Không thể hoàn tác" (`destructive: false`).
- Test: `npm test` 257/257. Chrome headless + DB giả: hai nút, lưu mức, thêm 5 việc, thống kê và lọc, tải Excel, 1440/820/390px (390 không tràn, nút ≥44px), không lỗi JS.
- Chỉ đọc Supabase thật: khảo sát HCL-32 còn nháp, theo dõi tắt, chưa có nội dung đồng ý, kênh hỗ trợ, nhiệm vụ riêng; khóa câu hỏi khớp, nhãn Đúng/Sai theo cấu hình chấm điểm đã lưu. Chưa ghi gì lên hệ thống thật.

#### Bỏ nút thu gọn thanh quản trị trên máy tính (2026-11-28)

- Nút tròn "‹" cạnh logo ở khu quản trị (`.admin-nav-toggle`) trông thừa: ẩn trên màn hình > 760px (`cozy.css`), thanh bên luôn mở (`app.js` không còn đọc trạng thái thu gọn). Điện thoại giữ nút ☰ mở menu.
- Kiểm tra: `node --check app.js`. **Chưa xem trên trình duyệt**; cần xác nhận lại trên máy tính và điện thoại.

#### Menu ☰ khu quản trị trên điện thoại (2026-11-28)

- Đầu trang một hàng: logo, ảnh đại diện (ẩn khi ≤400px), đăng xuất, ☰ ở góc phải. Nút ☰ chuyển ra sau khối `.who` trong `app.js`.
- Menu: đúng thứ tự nhãn nhóm rồi mục (trước đó hai nhãn dồn lên đầu), 2 cột, 1 cột khi ≤340px, cuộn được khi màn thấp. Đóng bằng ×, Esc, chạm ra ngoài, chọn mục. Bỏ phần mã thu gọn còn lại.
- Chrome headless + DB giả: 320, 390, 700×360, 760, 1440px; không tràn ngang, thao tác đóng/mở đạt, không lỗi JS. Chưa thử trên điện thoại thật.

#### Menu ☰ cho không gian làm việc (không phải quản trị) (2026-11-28)

- Màn < 1024px: thanh tab đáy được thay bằng nút ☰ ở đầu trang, cùng cách đóng mở với khu quản trị (`setNavMenu`, id `nav-toggle`); menu 2 cột, 1 cột khi ≤340px; bỏ khoảng đệm đáy, thông báo nổi hạ xuống sát đáy. Máy tính không đổi. Trang học sinh (`#/track…`) giữ thanh điều hướng riêng.
- Chrome headless + DB giả: 320, 390, 820, 900×420, 1440px; tổng quan, trình tạo, phân tích, nghiên cứu, theo dõi và quản trị; không tràn ngang, không lỗi JS. Chưa thử trên điện thoại thật.

#### Sửa mô hình nhân vật 3D bị vỡ (2026-11-28)

- Lỗi: sau đầu Emma hở lộ ô đen; nhân vật mặc định bị một tấm phẳng che mũ; các khối trùng mặt gây sọc; tua lông thành thanh dài.
- `village.js` thêm `heroBack` (hình đầu nhìn từ sau); `voxel.js`: đầu gồm nửa trước (hình mặt) và nửa sau, khối sau nở thêm rất nhỏ để không trùng mặt, tua lông mỏng lại. Hình 2D không đổi.
- Kiểm tra: `npm test` 257/257; Chrome headless (WebGL phần mềm) dựng riêng 6 nhân vật ở 6 góc, trước và sau khi sửa. **Chưa xem trong màn chơi thật** và trên GPU thật.

#### Cuộn chuột phóng to, thu nhỏ trong 3D (2026-11-28)

- Cuộn chuột hoặc hai ngón trên bàn di đổi khoảng cách camera trong khoảng 0,65–1,45 lần mặc định (`input.js`, `engine.js`); trang không cuộn theo; mở bảng thì không đổi; giữ mức khi đổi bản đồ, rời game thì về mặc định. Gợi ý chuột và phần hướng dẫn có nhắc; ô gợi ý được xuống dòng.
- Kiểm tra: `npm test`; Chrome headless (WebGL phần mềm) cuộn thật: một nấc, hai giới hạn, lúc bị chặn, đổi bản đồ, không lỗi JS. Chụm hai ngón trên màn cảm ứng chưa có.

#### Làng 3D có cốt truyện, giai đoạn A: điểm hoạt động, lời dẫn, sổ tay (2026-11-28)

- Kế hoạch đã duyệt: `docs/world3d-story-plan.md`. Chủ dự án chọn: Sao chỉ từ nhiệm vụ thật; danh sách trong 3D thành sổ tay; quyền sở hữu là vật riêng; làm Làng Khởi Đầu trước.
- Mới: `world3d/stories.js` (lời dẫn, nội dung thử nghiệm), `placeActivities` (logic.js), dấu sao vàng ở nơi có việc, gợi ý theo nơi, camera lướt tới nơi đó, màn hoạt động (lời dẫn + thẻ nhiệm vụ cũ), Sổ tay. API, cách cộng Sao, làng 2D không đổi.
- Test: `npm test` (thêm xếp chỗ và lời dẫn). Chrome headless + dịch vụ thưởng trên DB giả (bỏ qua đăng nhập): đi tới võng, bấm E, bắt đầu đếm giờ, làm việc từ sổ tay, việc do nhà nghiên cứu tạo, 1280/820/390, chuyển 2D, không lỗi JS.
- Chưa làm: sao bay từ NPC (B), quyền sở hữu (C), hoạt động và cảnh riêng như bơi, tưới, hái hoa (D), hai bản đồ còn lại được trau chuốt (E). Chưa thử trên GPU và điện thoại thật.

#### Làng 3D có cốt truyện, giai đoạn B–E (2026-11-29)

- B: sau khi máy chủ ghi nhận, nhân vật gần đó quay lại nhún nhảy, đúng số Sao được cấp bay về ô Sao; đạt trần thì chỉ cảm ơn; giảm chuyển động thì không bay.
- C: 17 nơi sở hữu (`places` trong `world3d-content.js`, khóa `own_*`, dùng `collect`, không migration mới); cờ tại nơi đó, hiện trong Túi đồ và Sổ tay; sưu tầm tắt thì chỉ giữ trong lượt chơi và nói rõ.
- D, E: tám kiểu hoạt động (`world3d/activities.js`: võng, tưới, hái hoa, ngắm, bơi, thở bên hồ, thắp đèn, vén sương) trên cả ba bản đồ, mỗi kiểu có đạo cụ, tư thế, màu trời và cách chơi riêng; vùng nước lội/bơi được; góc máy tự tránh vật che (`sceneView`).
- Test: `npm test` 265/265. Chrome headless (WebGL phần mềm) + dịch vụ thưởng trên DB giả, bỏ qua đăng nhập: sao bay đúng số (20, 15), đạt trần, giảm chuyển động, đóng bảng giữa lúc bay, 15 hoạt động lưu đúng và không đổi Sao, bơi bằng cách đi, sưu tầm tắt, 390/820/1280, làng 2D (hoàn thành một việc), máy chủ cũ (thiếu `places`), ngày không có việc (sổ tay vẫn liệt kê các góc), không lỗi JS.
- Chưa kiểm chứng: GPU và điện thoại thật, tốc độ khung hình, nút giữ để tưới bằng chuột/cảm ứng thật (thử bằng click), Supabase thật. Cần khởi động lại server; sở hữu cần migration 023 và công tắc 3D ở admin.

#### Lồng "Nhiệm vụ và lịch" vào làng 3D, trời theo giờ thật (2026-11-29)

- Đọc (chỉ đọc) danh sách thật: 5 bản riêng của HCL-32 (Y-01…Y-05 có khung giờ), 8 nhiệm vụ mẫu G/R, 5 bản Y chung cũ; không nhiệm vụ nào có lịch theo ngày.
- Mỗi việc đặt ở nơi hợp cảnh, ưu tiên góc hoạt động (luôn có), công trình chỉ khi đã xây; cảnh góc đi theo trạng thái thật (đếm giờ tiến theo `startedAt`). Màn việc: lúc trong ngày, trạng thái khung giờ, "Ngày N", vài câu khung cảnh, rồi thẻ nhiệm vụ nguyên văn. Sổ tay xếp theo sáng/trưa/trong ngày/tối; dấu vàng là đang mở, tím nhạt là chưa đến giờ.
- Yêu cầu chủ dự án: trời sáng tối theo giờ hiện tại (giờ Việt Nam), đổi dần; khung trò chơi và làng 2D dùng cùng mốc đêm 19:00–05:00.
- Chỉ sửa giao diện (tải lại trang). Test: `npm test`; Chrome headless + DB giả chép đúng danh sách thật, ba nhóm vàng/xanh/đỏ, việc đếm giờ G-03 từ bấm E tới nhận Sao, trời lúc 6/12/17:48/22 giờ, 390px không tràn, không lỗi JS. Chưa thử khung Power Nap lúc giữa trưa trên trình duyệt (chỉ kiểm bằng test), chưa thử GPU/điện thoại thật.

#### Bật tính năng trên hệ thống thật (2026-11-29)

- Sao lưu trước/sau: `backend/.backups/2026-11-29-{before,after}.json` (ngoài git). Đã ghi lên Supabase thật: `reward_settings.daily_cap` 50 → 85, `world3d_enabled` false → true (trần tuần 250 giữ nguyên); 5 nhiệm vụ vàng chung Y-01…Y-05 cập nhật theo `task-for-yellow-one.md` (`apply-yellow-tasks.js --apply`). Đối chiếu: không dòng nào khác đổi, số bản ghi học sinh không đổi.
- Chưa bật: HCL-32 theo dõi và thưởng (thiếu nội dung đồng ý và kênh hỗ trợ được duyệt); nhóm vàng PSQI (thiếu ngưỡng chính thức, người và ngày xác nhận).
- Phát hiện, chưa sửa: cấu hình PSQI đang chạy dùng phần mô tả nghiên cứu làm "kênh hỗ trợ" (5 phiên mức cao), nhãn mức là nhãn của HCL, nội dung đồng ý còn ghi "mẫu tham khảo".
- Thêm test đăng xuất rồi đăng nhập lại vẫn giữ nơi sở hữu, Sao và việc đã làm. `npm test` 268/268. Đọc thật 5 hồ sơ: 3 PSQI mức đỏ thấy R-01…R-05, trần 85, 3D bật.
- Chủ dự án trả lời (cùng ngày): **xác nhận ngưỡng PSQI 5 và 10** → `config/psqi-bands.json` `study.confirmed: true` (người xác nhận ghi "Chủ dự án brainst0rm", cần bổ sung họ tên); cần khởi động lại server thì nhóm vàng mới bật. Nội dung đồng ý và kênh hỗ trợ: chủ dự án tự nhập trên web. Không tạo học sinh thử trên hệ thống thật.
- Mô phỏng trên DB giả với cấu hình thật (không ghi): PSQI xanh 3 việc 30/85, vàng 5 việc 85/85, đỏ 5 việc 50/85; HCL đang tắt không có việc; giả định đã bật: vàng 85/85, xanh và đỏ 0 việc.

#### Hộp thêm nhiệm vụ theo số mức của khảo sát (2026-11-29)

- "Nhóm áp dụng" chỉ hiện nhóm mà khảo sát thật sự chia (2 mức: Duy trì và Đồng hành; 3 mức trở lên: ba nhóm), kèm mức điểm từng nhóm; máy chủ từ chối nhóm không có (`groupsForBands`, `GET tasks` trả `groups`). Lịch cảnh báo nhóm chưa có việc; khảo sát 2 mức không còn nút thêm nhiệm vụ vàng.
- Sửa hộp bị bóp còn 460px làm khung xem trước đè lên ô nhập (nay rộng tới 980px, một cột khi hẹp).
- `npm test` 270/270; Chrome headless + DB giả ở 1280/860/390, 2 mức và 3 mức, không chồng lấn, không lỗi JS. Cần khởi động lại server.
- Đọc hệ thống thật: HCL-32 đã được chủ dự án bật (theo dõi, thưởng, đồng ý, kênh hỗ trợ, 3 mức).
- Chủ dự án duyệt G-01…G-03, R-01…R-05 là chính thức: đã đổi trên Supabase thật đúng cột `is_placeholder` (và `updated_at`) của 8 dòng, nội dung và điểm giữ nguyên; sao lưu `backend/.backups/2026-11-29-before-official-tasks.json`. Chủ dự án tự khởi động lại server.

#### Chuyển động game theo nguyên tắc hoạt hình và UX (2026-12-10)

- Rút thời lượng chuyển động giao diện về ≤300ms (bảng lời dẫn 0,5s → 0,26s, lời chào 0,4s → 0,24s, nhịp Sao 0,6s → 0,3s, chạm công trình 0,35s → 0,2s).
- Sao bay: lấy đà, bay theo cung, căng dãn theo hướng bay; ô Sao nén rồi bật lại mỗi khi một sao chạm. Nhân vật trao Sao nhún có nén và nảy lại. Gợi ý "E" trồi lên một lần, nút nhấn nén nhẹ; nút dùng thường xuyên chỉ có phản hồi nhấn ngắn. Nút tròn có vùng bấm rộng hơn 6px. Giảm chuyển động vẫn tắt hết.
- `npm test` 270/270. Chưa xem lại bằng ảnh render trên trình duyệt.

#### Rà soát toàn dự án: bảo mật và logic (2026-12-10)

- **Sửa (đã tái hiện trước):** tên đăng nhập so khớp bằng `ilike` nên `_`/`%` là ký tự đại diện: `r__t` đăng nhập được vào `root` (nếu đúng mật khẩu), mẫu khớp nhiều tài khoản gây lỗi 500 và lộ sự tồn tại tài khoản, kiểm tra "tên đã tồn tại" báo nhầm. Thêm `likeText()` và áp dụng cho đăng nhập, đăng ký, admin tạo/tìm tài khoản, lọc tiêu đề khảo sát, lọc nhật ký; đăng nhập từ chối tên sai định dạng trước khi truy vấn. Fake DB nay xử lý `_` và `\` như Postgres. Kiểm chứng chỉ đọc trên Supabase thật: mẫu chưa thoát khớp 2 tài khoản, đã thoát khớp 0.
- **Sửa:** `backend/.env.example` (git theo dõi) chứa URL và khóa service role của một dự án Supabase khác với `.env` hiện tại: thay bằng placeholder; bản cũ sao lưu ngoài git ở `backend/.backups/`. Khóa đó vẫn nằm trong lịch sử git và repo trên GitHub nên phải xoay.
- **Thêm:** header bảo mật (X-Frame-Options, nosniff, Referrer-Policy, Permissions-Policy), tắt `x-powered-by`.
- **Không đổi, ghi nhận:** `npm audit` 2 lỗi cao (unzipper, archiver qua exceljs 4.4.0); bản sửa duy nhất là hạ exceljs xuống 1.7 (phá vỡ). Ứng dụng chỉ ghi xlsx, không giải nén tệp tải lên, nên đường khai thác không dùng tới. JWT 7 ngày không bị thu hồi khi xóa tài khoản (trang admin vẫn kiểm tra lại quyền). Cookie chỉ `secure` khi `NODE_ENV=production`. Trần Sao chỉ an toàn trong một tiến trình. Quét XSS mẫu: dữ liệu người dùng đều qua `esc()`/`textContent`.
- `npm test` 271/271; server tạm cổng 3999: header có đủ, `a%` → 401.

#### Cách tính vùng mới và nhiệm vụ Đỏ theo `Cach_tinh_diem_moi_va_giai_phap_moi.md` (2026-12-27)

- Vùng tính chung PSQI + HCL-32 (`services/zones.js`, `config/intervention.json`); thay việc giữ nhóm vàng PSQI. R-01/R-02/R-04 thành hai bước (`services/task-flows.js`, không cần migration); R-05 thêm đường ghi giấy; R-03 nền tối, âm thanh/rung, tạm dừng khi rời lâu. Thống kê thêm phút ngủ, lượt mở lại, cờ. Y-01 đổi khung 12:00–14:30.
- Sửa khi rà: R-01 bắt đầu sau 18:00 chỉ xác nhận từ sáng hôm sau (trước đó bấm liền hai bước được); chế độ im lặng chặn cả lời nhắc trong trang và nút gợi ý trong làng.
- Trải nghiệm: việc chờ xác nhận lên đầu và có viền, việc đã xong xuống cuối và thu gọn; ô ghi giấy cùng hàng với chữ, ô chạm ≥44px; bị trần điểm cắt bớt thì nói rõ; nút bỏ lượt gọn lại.
- Kiểm: `npm test` 284/284; Chrome headless + DB giả ở 1440/820/390 (đủ R-01…R-05 qua hai ngày, 3D, không lỗi JS, không tràn ngang).
- Rà lần hai: thông báo chạm trần nói đúng ngày (Sao bước xác nhận tính cho hôm qua), thế giới 3D cũng giải thích; `flow.earlier`/`earlier` từ máy chủ; ngủ dậy xác nhận đứng đầu; có việc chờ thì danh sách lên trên ví. Chạy lại harness với đúng cấu hình sẽ phát hành (tín hiệu tắt): trình duyệt không gửi thời gian chọn hay lượt mở lại, `meta` không có `reopens`/`quick_choice`. Code mới khởi động với DB thật (`/api/public/default-survey` 200). Khi commit phải thêm tường minh các file mới (`config/intervention.json`, `zones.js`, `task-flows.js`, `scoring-update.js`).
- DB thật (đã sao lưu `backend/.backups/before-scoring-2026-12-27.json`): áp 7 dòng rồi phát hiện bản Vercel dùng chung DB và chạy code cũ, nên **hoàn tác R-01…R-05**; chỉ còn Y-01 và bản sao HCL-32 đổi khung giờ. Không có lượt hoàn thành nhiệm vụ Đỏ nào sau 2026-11-27.
- **Chưa làm:** đưa code lên Vercel, rồi `node scripts/apply-scoring-2026-12.js --apply`; bật `signals` (cần cập nhật đồng ý); kênh hỗ trợ PSQI thật. Chưa thử trên điện thoại thật; chưa commit.
- **Phát hành (2026-12-27, chủ dự án cho phép đẩy lên `main`):** commit `8a0fa5f`; Vercel báo thành công, file tĩnh trên bản chạy khớp HEAD, `/api/public/default-survey` 200. Sau đó chạy `apply-scoring-2026-12.js --apply`: so với bản sao lưu đổi đúng 7 dòng (Y-01, bản sao HCL-32, R-01…R-05). Mô phỏng đọc dữ liệu thật: 3 hồ sơ PSQI ở nhóm vàng, thấy Y-01…Y-05. Dòng "Chưa làm: đưa code lên Vercel…" ở trên đã xong; còn lại: `signals`, kênh hỗ trợ PSQI, thử điện thoại thật.
