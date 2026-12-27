# Graph Report - lumen-survey-fullstack  (2026-12-27)

## Corpus Check
- 146 files · ~194,735 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 3, .example 1)

## Summary
- 1234 nodes · 3352 edges · 63 communities (53 shown, 10 thin omitted)
- Extraction: 93% EXTRACTED · 7% INFERRED · 0% AMBIGUOUS · INFERRED: 247 edges (avg confidence: 0.87)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `a06d141c`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- createEngine
- Frontend App SPA
- createTrackingService
- reward.js
- controllers/tracking.js
- Admin Controller
- exports.js
- components.js
- Research Projects Controller
- backend/package.json
- analytics.js
- tracking-scoring.js
- ok
- Nhật ký triển khai
- Seed Data Script
- scene.js
- instruments-templates.test.js
- tracking-accounts.test.js
- world-ui.js
- 1. Trạng thái hiện tại
- seed.js
- owner-decisions.test.js
- Single Express process serving API and SPA frontend
- zones.js
- reward.test.js
- world3d/package.json
- middleware/auth.js
- 5. Lộ trình chi tiết
- tracking-pure.test.js
- games.js
- addYellowSurveyTasks
- Hero SVG illustration scene
- Spacing and layout (4px base, grid)
- survey-templates.js
- supabase
- useRestCard
- tracking-history.js
- README.md
- createFakeDb
- world3d/index.js
- score-bands.test.js
- world3d.test.js
- HttpError
- stories.js
- zones.test.js
- tracking-service.test.js
- Kế hoạch: Làng nhỏ 3D thành "mô phỏng cuộc sống có cốt truyện"
- voxel.js
- createSurveyVotesService
- tracking-schedule.js
- createRewardService
- createInput
- reward.test.js
- scripts
- Cach_tinh_diem_moi_va_giai_phap_moi.md
- assessmentDetail
- Plan: "Làng nhỏ" as a cute 3D voxel adventure

## God Nodes (most connected - your core abstractions)
1. `HttpError` - 139 edges
2. `ok()` - 89 edges
3. `createRewardService()` - 71 edges
4. `createTrackingService()` - 68 edges
5. `logActivity()` - 40 edges
6. `createFakeDb()` - 39 edges
7. `createEngine()` - 34 edges
8. `Nhật ký triển khai` - 32 edges
9. `esc()` - 29 edges
10. `adminView()` - 27 edges

## Surprising Connections (you probably didn't know these)
- `Ba kiểu nhân vật + đổi thú cưng nhanh hơn (2026-11-22, theo newtask.md)` --references--> `normalizeAvatar()`  [INFERRED]
  docs/implementation-log.md → backend/src/services/reward.js
- `Mini-game "Làng nhỏ" - đã làm` --references--> `village()`  [INFERRED]
  docs/implementation-log.md → backend/src/services/reward.js
- `Tài khoản học sinh (migration 019) - đã làm, chờ chạy migration` --references--> `mintCredential()`  [INFERRED]
  docs/implementation-log.md → backend/src/services/tracking.js
- `Giao diện nhiệm vụ theo kiểu + câu hỏi giờ trong ngày + tải ảnh (2026-11-22)` --references--> `textareaField()`  [INFERRED]
  docs/implementation-log.md → frontend/js/components.js
- `UI/UX tổng thể + cảnh báo tốc độ + màn hình kết quả + nút nhiệm vụ (2026-11-22)` --references--> `surveyView()`  [INFERRED]
  docs/implementation-log.md → frontend/js/app.js

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Cozy Purple UI style system** — design_spec_cozy_purple_design_tokens, design_spec_cozy_purple_typography, design_spec_cozy_purple_chunky_edge, design_spec_cozy_purple_starter_css [EXTRACTED 1.00]
- **Reward system open decision categories** — docs_reward_system_open_decisions_task_content, docs_reward_system_open_decisions_points_cap, docs_reward_system_open_decisions_bands, docs_reward_system_open_decisions_consent [EXTRACTED 1.00]
- **Reward System design source documents** — docs_answer_decisions, claude_reward_system_plan, claude_invariant_principles, docs_answer_overall_principles [INFERRED 0.85]
- **Standard scale instruments feeding templates and score bands** — pittsburgh_sleep_quality_index_psqi_instrument, the_london_psychiatry_centre_hcl_32_instrument, claude_survey_templates, claude_score_bands [INFERRED 0.85]
- **Student game flow: account gate, unified game screen, village, pet** — claude_student_accounts, claude_game_gate, claude_unified_game_screen, claude_village_game, claude_companion_pet [INFERRED 0.85]

## Communities (63 total, 10 thin omitted)

### Community 0 - "createEngine"
Cohesion: 0.11
Nodes (33): clamp(), createEngine(), animate(), buildHero(), buildMap(), buildPet(), cheer(), followClock() (+25 more)

### Community 1 - "Frontend App SPA"
Cohesion: 0.08
Nodes (92): Giao diện nhiệm vụ theo kiểu + câu hỏi giờ trong ngày + tải ảnh (2026-11-22), UI kit dùng chung (2026-11-21, theo tieu-chi-website-dep.md) - đã làm, chưa kiểm tra trình duyệt, ACTIVITY_GROUPS, addQuestion(), adminActivityView(), adminPager(), adminQualityLabel, adminQuestion() (+84 more)

### Community 2 - "createTrackingService"
Cohesion: 0.17
Nodes (24): consentHash(), createTrackingService(), attachForSubmit(), attachSession(), bandForSubmit(), createRecoveryLink(), enabledConfigForSlug(), enroll() (+16 more)

### Community 3 - "reward.js"
Cohesion: 0.11
Nodes (18): AVATAR_LIMITS, AVATAR_PRESETS, COMPLETION_TYPES, DEFAULT_AVATAR, groupsForBands(), ITEM_ASSETS, ITEM_KINDS, MISSING (+10 more)

### Community 4 - "controllers/tracking.js"
Cohesion: 0.06
Nodes (51): addYellowSurveyTasks(), adminCreateItem(), adminCreateTask(), adminSaveSettings(), cancelStart(), collectWorld(), complete(), createSurveyTask() (+43 more)

### Community 5 - "Admin Controller"
Cohesion: 0.06
Nodes (28): Accessibility (contrast, 44px targets, reduced motion), Design tokens (purple scale, amber accent, radius, edges), Design Spec Cozy Purple, Motion spec (breathing, pop 320ms, meter 600ms), Progress inset card and meter, Responsive breakpoints (tab bar to pill to sidebar), Starter CSS (tokens, layout, components), Bottom tab bar component (+20 more)

### Community 6 - "exports.js"
Cohesion: 0.10
Nodes (35): loadStats(), safeFilename(), sendExport(), sendStats(), surveyCsv(), surveyXlsx(), taskStats(), taskStatsCsv() (+27 more)

### Community 7 - "components.js"
Cohesion: 0.24
Nodes (4): attrs(), button(), card(), textareaField()

### Community 8 - "Research Projects Controller"
Cohesion: 0.05
Nodes (42): Decisions reserved for authorized people (thresholds, support channel, consent, retention), Companion pet (stage 3C, positive states only), Assent and guardian consent (stage 5, migration 014, planned), Control group and aggregated export (stage 6, migration 015, planned), Fake DB test helper (test/helpers/fake-db.js), Frontend CSS/JS load order (style, cozy, tracking, game; ui, tracking, app), Game gate requireStudentAccount (403/503), Progress Tracking (anonymous participant profile, credentials) (+34 more)

### Community 9 - "backend/package.json"
Cohesion: 0.10
Nodes (22): dependencies, bcrypt@^6.0.0, cookie-parser@^1.4.6, cors@^2.8.5, exceljs@^4.4.0, express@^4.19.2, express-rate-limit@^7.4.0, @supabase/supabase-js@^2.45.0 (+14 more)

### Community 10 - "analytics.js"
Cohesion: 0.17
Nodes (26): bars(), bySurvey(), calculateCompletionRate(), calculateCorrelation(), calculateCronbachAlpha(), describeNumeric(), fetchAll(), numericValue() (+18 more)

### Community 11 - "tracking-scoring.js"
Cohesion: 0.14
Nodes (22): saveConfig(), KINDS, MISSING_TABLE, BAND_DIRECTIONS, buildSnapshot(), computeScore(), defaultLabels(), fingerprintOf() (+14 more)

### Community 12 - "ok"
Cohesion: 0.16
Nodes (29): ok(), addMember(), addNote(), addParticipant(), create(), createDatasetVersion(), datasetVersionResult(), get() (+21 more)

### Community 13 - "Nhật ký triển khai"
Cohesion: 0.05
Nodes (44): requireStudentAccount(), Ba kiểu nhân vật + đổi thú cưng nhanh hơn (2026-11-22, theo newtask.md), Bật tính năng trên hệ thống thật (2026-11-29), Bỏ nút thu gọn thanh quản trị trên máy tính (2026-11-28), Chuyển động game theo nguyên tắc hoạt hình và UX (2026-12-10), Chuột điều khiển camera và màn chọn 2D / 3D beta (2026-11-26), Companion pet stage 3C - implemented; manual verification pending, Cuộn chuột phóng to, thu nhỏ trong 3D (2026-11-28) (+36 more)

### Community 14 - "Seed Data Script"
Cohesion: 0.28
Nodes (16): accessibleName(), choose(), close(), dismiss(), enabledOptions(), enhance(), enhanceTree(), focusOption() (+8 more)

### Community 15 - "scene.js"
Cohesion: 0.13
Nodes (27): 2. Hiện trạng dùng lại, ACTIVITY_KINDS, box(), buildActivity(), BUILDERS, particles(), sign(), backdrop() (+19 more)

### Community 16 - "instruments-templates.test.js"
Cohesion: 0.19
Nodes (14): computeHcl32(), computePsqi(), detectInstruments(), frequency(), HCL32_KEYS, instrumentIds, INSTRUMENTS, mapInstrumentItems() (+6 more)

### Community 17 - "tracking-accounts.test.js"
Cohesion: 0.26
Nodes (10): checkPassword(), createTrackingAccountService(), changePassword(), createAccount(), login(), getDummyHash(), MISSING, normalizeUsername() (+2 more)

### Community 18 - "world-ui.js"
Cohesion: 0.12
Nodes (27): afterHtml(), celebrate(), celebrateTask(), collect(), currentMap(), extend(), fail(), flyStars() (+19 more)

### Community 19 - "1. Trạng thái hiện tại"
Cohesion: 0.19
Nodes (16): requireAdmin(), clock(), createTask(), saveSettings(), updateTask(), integer(), inWindow(), normalizeSettings() (+8 more)

### Community 20 - "seed.js"
Cohesion: 0.18
Nodes (10): old, survey, texts, user, evaluate(), findInconsistentAnswers(), normalize(), SCALE (+2 more)

### Community 22 - "owner-decisions.test.js"
Cohesion: 0.05
Nodes (47): dotenv@^16.4.5, apply, service, apply, cap, own, plan, service (+39 more)

### Community 23 - "Single Express process serving API and SPA frontend"
Cohesion: 0.50
Nodes (4): Activity log (logActivity never throws), Single Express process serving API and SPA frontend, Default survey by admin vote (migration 020), Role-based access (getSurveyAccess / READ_ROLES, viewer read-only)

### Community 24 - "zones.js"
Cohesion: 0.40
Nodes (4): currentZone(), ZONE_INSTRUMENTS, ZONE_RULES, zoneFor()

### Community 25 - "reward.test.js"
Cohesion: 0.13
Nodes (12): WORLD_MAPS, db(), survey, allBuilt, flat, run(), still, walk() (+4 more)

### Community 27 - "middleware/auth.js"
Cohesion: 0.11
Nodes (17): jsonwebtoken@^9.0.2, requireAuth(), a, ad, p, r, rp, s (+9 more)

### Community 28 - "5. Lộ trình chi tiết"
Cohesion: 0.13
Nodes (14): 3. Quyết định đã chốt, 5. Lộ trình chi tiết, 6. Việc cần người có thẩm quyền quyết định (AI **không** tự làm), 7. Checklist trước khi báo hoàn thành một giai đoạn, Giai đoạn 3A — Chuỗi ngày và Thẻ nghỉ (migration `010`) — Đã triển khai, người dùng báo đã chạy, Giai đoạn 3B — Danh mục vật phẩm mở khóa (migration `012`), Giai đoạn 3C — Thú cưng (không cần migration mới, dùng `reward_profile_prefs`), Giai đoạn 3D — Khung điều hướng học sinh và nhắc nhẹ (+6 more)

### Community 29 - "tracking-pure.test.js"
Cohesion: 0.20
Nodes (12): authenticate(), listCredentials(), recover(), deviceLabel(), hashToken(), isUsable(), normalizeRecoveryCode(), parseCredentialInput() (+4 more)

### Community 33 - "games.js"
Cohesion: 0.15
Nodes (4): flowStarted(), startQuiet(), toggleSound(), unlockAudio()

### Community 34 - "addYellowSurveyTasks"
Cohesion: 0.20
Nodes (14): addYellowSurveyTasks(), assertAudience(), createSurveyTask(), listSurveyTasks(), surveyGroups(), updateSurveyTask(), missingYellowTasks(), rewardResult() (+6 more)

### Community 38 - "survey-templates.js"
Cohesion: 0.09
Nodes (25): args, service, user, username, surveyVotes, getBySlug(), published(), start() (+17 more)

### Community 39 - "supabase"
Cohesion: 0.17
Nodes (19): supabase, createSurvey(), updateSurvey(), create(), get(), list(), remove(), STATUSES (+11 more)

### Community 40 - "useRestCard"
Cohesion: 0.36
Nodes (9): asDate(), computeStreak(), getStreak(), totals(), useRestCard(), shiftDate(), streakResult(), weekStart() (+1 more)

### Community 41 - "tracking-history.js"
Cohesion: 0.46
Nodes (6): buildHistory(), difference(), round2(), usable(), explainIncompatibility(), isCompatible()

### Community 43 - "createFakeDb"
Cohesion: 0.20
Nodes (17): useSupabaseForTests(), useRewardService(), errorHandler(), asAdmin, asUser, boot(), createFakeDb(), bootDb() (+9 more)

### Community 44 - "world3d/index.js"
Cohesion: 0.12
Nodes (31): Làng 3D có cốt truyện, giai đoạn B–E (2026-11-29), World3D, achievements(), advance(), baseCode(), calmBreath(), calmOrb(), calmOrder() (+23 more)

### Community 45 - "score-bands.test.js"
Cohesion: 0.25
Nodes (7): MIN_GROUP_SIZE, BAND_TONES, call(), Q, SNAP, submitWith(), valid()

### Community 46 - "world3d.test.js"
Cohesion: 0.16
Nodes (10): makeAccounts(), useTrackingService(), TRACKING_CONSTRAINTS, boot(), consent, questions, survey, boot() (+2 more)

### Community 47 - "HttpError"
Cohesion: 0.10
Nodes (42): likeText(), activity(), cleanPassword(), cleanUsername(), createUser(), getSurvey(), listResponses(), listSurveys() (+34 more)

### Community 48 - "stories.js"
Cohesion: 0.17
Nodes (11): BY_CODE, BY_GAME, BY_TYPE, FRAMES, HELP, LEADS, PLAYS, STORIES (+3 more)

### Community 49 - "zones.test.js"
Cohesion: 0.17
Nodes (27): cancelStart(), completeNow(), resolveTask(), saveStart(), start(), startFlow(), today(), flowOf() (+19 more)

### Community 50 - "tracking-service.test.js"
Cohesion: 0.28
Nodes (7): addResponse(), consent, enrollFirst(), questions, secondSession(), setup(), surveyRow

### Community 51 - "Kế hoạch: Làng nhỏ 3D thành "mô phỏng cuộc sống có cốt truyện""
Cohesion: 0.17
Nodes (11): 1. Bối cảnh, 3.1 Lớp "điểm hoạt động" (cốt lõi), 3.2 Màn hoạt động, 3.3 Phần thưởng, 3.4 Sổ tay gợi ý (thay danh sách trong 3D), 3.5 Kỹ thuật cần thêm, 3. Thiết kế, 4. Giai đoạn (duyệt từng giai đoạn) (+3 more)

### Community 52 - "voxel.js"
Cohesion: 0.47
Nodes (8): bounds(), BUILDING_DEPTH, buildingModel(), characterModel(), companionModel(), extrude(), isLeg(), parseRects()

### Community 53 - "createSurveyVotesService"
Cohesion: 0.47
Nodes (5): createSurveyVotesService(), defaultSurvey(), publishedSurveys(), tally(), vote()

### Community 54 - "tracking-schedule.js"
Cohesion: 0.29
Nodes (7): configWarnings(), researcherSummary(), serializeConfig(), DEFAULT_SCHEDULE, intOrNull(), normalizeSchedule(), scheduleStatus()

### Community 55 - "createRewardService"
Cohesion: 0.22
Nodes (21): createRewardService(), collect(), complete(), createItem(), equip(), getSettings(), groupFor(), inventory() (+13 more)

### Community 56 - "createInput"
Cohesion: 0.53
Nodes (4): activatable(), createInput(), typing(), keyAction()

### Community 57 - "reward.test.js"
Cohesion: 0.38
Nodes (5): boot(), CONSTRAINTS, FIXTURE_TASKS, session(), thresholds()

### Community 58 - "scripts"
Cohesion: 0.40
Nodes (5): scripts, dev, seed, start, test

### Community 59 - "Cach_tinh_diem_moi_va_giai_phap_moi.md"
Cohesion: 0.40
Nodes (4): **1\. BẢNG QUY TẮC CÁCH TÍNH ĐIỂM & PHÂN LOẠI VÙNG**, **2\. GIẢI PHÁP CHO VÙNG VÀNG (CẢNH BÁO / NGUY CƠ)**, **3\. GIẢI PHÁP CHO VÙNG ĐỎ (NHÓM MỤC TIÊU CHÍNH)**, **CÁCH TÍNH ĐIỂM MỚI VÀ GIẢI PHÁP CAN THIỆP GIẤC NGỦ (PSQI & HCL-32)**

### Community 60 - "assessmentDetail"
Cohesion: 0.43
Nodes (7): assessmentDetail(), currentAssessment(), describe(), excludedResponseIds(), loadProfileSessions(), overview(), assessmentRef()

### Community 108 - "Plan: "Làng nhỏ" as a cute 3D voxel adventure"
Cohesion: 0.20
Nodes (10): 10. Still needing an authorised person, 1. Context, 2. What exists and is reused, 3. Technology and architecture, 4. Gameplay design, 5. UI/UX, 7. Risks, 9. Verification (+2 more)

## Knowledge Gaps
- **31 isolated node(s):** `Activity log (logActivity never throws)`, `Default survey by admin vote (migration 020)`, `Hero SVG illustration scene`, `Icon and illustration style (flat sticker, ground shadow, pink cheeks)`, `Spacing and layout (4px base, grid)` (+26 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 344 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **10 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Nhật ký triển khai` connect `Nhật ký triển khai` to `Frontend App SPA`, `reward.js`, `world3d/index.js`?**
  _High betweenness centrality (0.210) - this node is a cross-community bridge._
- **Are the 23 inferred relationships involving `createRewardService()` (e.g. with `addYellowSurveyTasks()` and `cancelStart()`) actually correct?**
  _`createRewardService()` has 23 INFERRED edges - model-reasoned connections that need verification._
- **What connects `Activity log (logActivity never throws)`, `Default survey by admin vote (migration 020)`, `Hero SVG illustration scene` to the rest of the system?**
  _31 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `createEngine` be split into smaller, more focused modules?**
  _Cohesion score 0.1106612685560054 - nodes in this community are weakly interconnected._
- **Why does `HttpError` connect `HttpError` to `createTrackingService`, `reward.js`, `controllers/tracking.js`, `exports.js`, `analytics.js`, `tracking-scoring.js`, `ok`, `Nhật ký triển khai`, `tracking-accounts.test.js`, `1. Trạng thái hiện tại`, `reward.test.js`, `middleware/auth.js`, `tracking-pure.test.js`, `addYellowSurveyTasks`, `survey-templates.js`, `supabase`, `useRestCard`, `zones.test.js`, `createSurveyVotesService`, `tracking-schedule.js`, `createRewardService`, `assessmentDetail`?**
  _High betweenness centrality (0.147) - this node is a cross-community bridge._
- **Are the 21 inferred relationships involving `createTrackingService()` (e.g. with `assessmentDetail()` and `attachForSubmit()`) actually correct?**
  _`createTrackingService()` has 21 INFERRED edges - model-reasoned connections that need verification._
- **Should `Frontend App SPA` be split into smaller, more focused modules?**
  _Cohesion score 0.07690509583917718 - nodes in this community are weakly interconnected._