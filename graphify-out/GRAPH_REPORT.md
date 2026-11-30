# Graph Report - lumen-survey-fullstack  (2026-11-29)

## Corpus Check
- 130 files · ~158,063 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 9 file(s) not represented in the graph (top: .css 5, (none) 3, .example 1)

## Summary
- 1175 nodes · 3192 edges · 53 communities (43 shown, 10 thin omitted)
- Extraction: 93% EXTRACTED · 7% INFERRED · 0% AMBIGUOUS · INFERRED: 237 edges (avg confidence: 0.87)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `39bf0ee0`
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
- yellow-tasks.test.js
- ok
- Nhật ký triển khai
- Seed Data Script
- scene.js
- instruments-templates.test.js
- tracking-accounts.test.js
- world-ui.js
- public.js
- seed.js
- yellow-tasks.test.js
- Single Express process serving API and SPA frontend
- services/surveys.js
- world3d/package.json
- middleware/auth.js
- 5. Lộ trình chi tiết
- controllers/auth.js
- Hero SVG illustration scene
- Spacing and layout (4px base, grid)
- survey-templates.js
- owner-decisions.test.js
- middleware/auth.js
- world3d/index.js
- seed-demo-study.js
- instruments-templates.test.js
- HttpError
- stories.js
- quality.js
- Kế hoạch: Làng nhỏ 3D thành "mô phỏng cuộc sống có cốt truyện"
- voxel.js
- createSurveyVotesService
- world3d.test.js
- reward.test.js
- createInput
- Plan: "Làng nhỏ" as a cute 3D voxel adventure

## God Nodes (most connected - your core abstractions)
1. `HttpError` - 138 edges
2. `ok()` - 89 edges
3. `createTrackingService()` - 68 edges
4. `createRewardService()` - 57 edges
5. `logActivity()` - 40 edges
6. `createFakeDb()` - 37 edges
7. `createEngine()` - 34 edges
8. `Nhật ký triển khai` - 29 edges
9. `esc()` - 28 edges
10. `adminView()` - 27 edges

## Surprising Connections (you probably didn't know these)
- `Ba kiểu nhân vật + đổi thú cưng nhanh hơn (2026-11-22, theo newtask.md)` --references--> `normalizeAvatar()`  [INFERRED]
  docs/implementation-log.md → backend/src/services/reward.js
- `Mini-game "Làng nhỏ" - đã làm` --references--> `village()`  [INFERRED]
  docs/implementation-log.md → backend/src/services/reward.js
- `UI/UX tổng thể + cảnh báo tốc độ + màn hình kết quả + nút nhiệm vụ (2026-11-22)` --references--> `surveyView()`  [INFERRED]
  docs/implementation-log.md → frontend/js/app.js
- `Tài khoản học sinh (migration 019) - đã làm, chờ chạy migration` --references--> `mintCredential()`  [INFERRED]
  docs/implementation-log.md → backend/src/services/tracking.js
- `Giao diện nhiệm vụ theo kiểu + câu hỏi giờ trong ngày + tải ảnh (2026-11-22)` --references--> `textareaField()`  [INFERRED]
  docs/implementation-log.md → frontend/js/components.js

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Cozy Purple UI style system** — design_spec_cozy_purple_design_tokens, design_spec_cozy_purple_typography, design_spec_cozy_purple_chunky_edge, design_spec_cozy_purple_starter_css [EXTRACTED 1.00]
- **Reward system open decision categories** — docs_reward_system_open_decisions_task_content, docs_reward_system_open_decisions_points_cap, docs_reward_system_open_decisions_bands, docs_reward_system_open_decisions_consent [EXTRACTED 1.00]
- **Reward System design source documents** — docs_answer_decisions, claude_reward_system_plan, claude_invariant_principles, docs_answer_overall_principles [INFERRED 0.85]
- **Standard scale instruments feeding templates and score bands** — pittsburgh_sleep_quality_index_psqi_instrument, the_london_psychiatry_centre_hcl_32_instrument, claude_survey_templates, claude_score_bands [INFERRED 0.85]
- **Student game flow: account gate, unified game screen, village, pet** — claude_student_accounts, claude_game_gate, claude_unified_game_screen, claude_village_game, claude_companion_pet [INFERRED 0.85]

## Communities (53 total, 10 thin omitted)

### Community 0 - "createEngine"
Cohesion: 0.11
Nodes (33): clamp(), createEngine(), animate(), buildHero(), buildMap(), buildPet(), cheer(), followClock() (+25 more)

### Community 1 - "Frontend App SPA"
Cohesion: 0.08
Nodes (91): Giao diện nhiệm vụ theo kiểu + câu hỏi giờ trong ngày + tải ảnh (2026-11-22), ACTIVITY_GROUPS, addQuestion(), adminActivityView(), adminPager(), adminQualityLabel, adminQuestion(), adminRewardsView() (+83 more)

### Community 2 - "createTrackingService"
Cohesion: 0.06
Nodes (81): consentHash(), createTrackingService(), assessmentDetail(), attachForSubmit(), attachSession(), authenticate(), bandForSubmit(), configWarnings() (+73 more)

### Community 3 - "reward.js"
Cohesion: 0.05
Nodes (92): requireAdmin(), asDate(), AVATAR_LIMITS, AVATAR_PRESETS, clock(), COMPLETION_TYPES, computeStreak(), createRewardService() (+84 more)

### Community 4 - "controllers/tracking.js"
Cohesion: 0.07
Nodes (48): addYellowSurveyTasks(), cancelStart(), collectWorld(), complete(), createSurveyTask(), equip(), inventory(), noStore() (+40 more)

### Community 5 - "Admin Controller"
Cohesion: 0.06
Nodes (28): Accessibility (contrast, 44px targets, reduced motion), Design tokens (purple scale, amber accent, radius, edges), Design Spec Cozy Purple, Motion spec (breathing, pop 320ms, meter 600ms), Progress inset card and meter, Responsive breakpoints (tab bar to pill to sidebar), Starter CSS (tokens, layout, components), Bottom tab bar component (+20 more)

### Community 6 - "exports.js"
Cohesion: 0.10
Nodes (34): loadStats(), safeFilename(), sendExport(), sendStats(), surveyCsv(), surveyXlsx(), taskStats(), taskStatsCsv() (+26 more)

### Community 7 - "components.js"
Cohesion: 0.24
Nodes (4): attrs(), button(), card(), textareaField()

### Community 8 - "Research Projects Controller"
Cohesion: 0.05
Nodes (42): Decisions reserved for authorized people (thresholds, support channel, consent, retention), Companion pet (stage 3C, positive states only), Assent and guardian consent (stage 5, migration 014, planned), Control group and aggregated export (stage 6, migration 015, planned), Fake DB test helper (test/helpers/fake-db.js), Frontend CSS/JS load order (style, cozy, tracking, game; ui, tracking, app), Game gate requireStudentAccount (403/503), Progress Tracking (anonymous participant profile, credentials) (+34 more)

### Community 9 - "backend/package.json"
Cohesion: 0.10
Nodes (24): dependencies, bcrypt@^6.0.0, cors@^2.8.5, dotenv@^16.4.5, exceljs@^4.4.0, express@^4.19.2, express-rate-limit@^7.4.0, jsonwebtoken@^9.0.2 (+16 more)

### Community 10 - "analytics.js"
Cohesion: 0.17
Nodes (26): bars(), bySurvey(), calculateCompletionRate(), calculateCorrelation(), calculateCronbachAlpha(), describeNumeric(), fetchAll(), numericValue() (+18 more)

### Community 11 - "yellow-tasks.test.js"
Cohesion: 0.16
Nodes (9): existing, service, baseTaskCode(), SEED_TASKS, computeHcl32(), INSTRUMENTS, OLD_YELLOW, boot() (+1 more)

### Community 12 - "ok"
Cohesion: 0.17
Nodes (29): ok(), addMember(), addNote(), addParticipant(), create(), createDatasetVersion(), datasetVersionResult(), get() (+21 more)

### Community 13 - "Nhật ký triển khai"
Cohesion: 0.06
Nodes (41): requireStudentAccount(), Ba kiểu nhân vật + đổi thú cưng nhanh hơn (2026-11-22, theo newtask.md), Bật tính năng trên hệ thống thật (2026-11-29), Bỏ nút thu gọn thanh quản trị trên máy tính (2026-11-28), Chuột điều khiển camera và màn chọn 2D / 3D beta (2026-11-26), Companion pet stage 3C - implemented; manual verification pending, Cuộn chuột phóng to, thu nhỏ trong 3D (2026-11-28), Game 3D, giai đoạn 0: nền tảng (2026-11-26) (+33 more)

### Community 14 - "Seed Data Script"
Cohesion: 0.28
Nodes (16): accessibleName(), choose(), close(), dismiss(), enabledOptions(), enhance(), enhanceTree(), focusOption() (+8 more)

### Community 15 - "scene.js"
Cohesion: 0.13
Nodes (27): 2. Hiện trạng dùng lại, ACTIVITY_KINDS, box(), buildActivity(), BUILDERS, particles(), sign(), backdrop() (+19 more)

### Community 16 - "instruments-templates.test.js"
Cohesion: 0.30
Nodes (11): computePsqi(), frequency(), HCL32_KEYS, instrumentIds, mapInstrumentItems(), parseClock(), parseHours(), parseMinutes() (+3 more)

### Community 17 - "tracking-accounts.test.js"
Cohesion: 0.23
Nodes (11): makeAccounts(), checkPassword(), createTrackingAccountService(), changePassword(), createAccount(), login(), getDummyHash(), MISSING (+3 more)

### Community 18 - "world-ui.js"
Cohesion: 0.12
Nodes (27): afterHtml(), celebrate(), celebrateTask(), collect(), currentMap(), extend(), fail(), flyStars() (+19 more)

### Community 19 - "public.js"
Cohesion: 0.36
Nodes (8): surveyVotes, getBySlug(), published(), start(), submit(), hashIp(), loadQuestions(), COOKIE_NAME

### Community 20 - "seed.js"
Cohesion: 0.25
Nodes (4): old, survey, texts, user

### Community 22 - "yellow-tasks.test.js"
Cohesion: 0.21
Nodes (12): apply, cap, own, plan, service, COMPARED, content(), DAILY_CAP (+4 more)

### Community 23 - "Single Express process serving API and SPA frontend"
Cohesion: 0.50
Nodes (4): Activity log (logActivity never throws), Single Express process serving API and SPA frontend, Default survey by admin vote (migration 020), Role-based access (getSurveyAccess / READ_ROLES, viewer read-only)

### Community 25 - "services/surveys.js"
Cohesion: 0.17
Nodes (18): supabase, createSurvey(), create(), get(), list(), remove(), STATUSES, update() (+10 more)

### Community 27 - "middleware/auth.js"
Cohesion: 0.10
Nodes (16): cookie-parser@^1.4.6, app, web, requireAuth(), a, ad, p, r (+8 more)

### Community 28 - "5. Lộ trình chi tiết"
Cohesion: 0.13
Nodes (14): 3. Quyết định đã chốt, 5. Lộ trình chi tiết, 6. Việc cần người có thẩm quyền quyết định (AI **không** tự làm), 7. Checklist trước khi báo hoàn thành một giai đoạn, Giai đoạn 3A — Chuỗi ngày và Thẻ nghỉ (migration `010`) — Đã triển khai, người dùng báo đã chạy, Giai đoạn 3B — Danh mục vật phẩm mở khóa (migration `012`), Giai đoạn 3C — Thú cưng (không cần migration mới, dùng `reward_profile_prefs`), Giai đoạn 3D — Khung điều hướng học sinh và nhắc nhẹ (+6 more)

### Community 34 - "controllers/auth.js"
Cohesion: 0.27
Nodes (10): login(), logout(), me(), pub(), register(), cookieOpts(), signToken(), ACTION_LABELS (+2 more)

### Community 38 - "survey-templates.js"
Cohesion: 0.11
Nodes (18): args, service, user, username, createSurvey(), list(), tracking, createSurveyFromTemplate() (+10 more)

### Community 39 - "owner-decisions.test.js"
Cohesion: 0.23
Nodes (10): answered(), boot(), CONFIRMED, CONSTRAINTS, permutations(), psqiSession(), session(), TIMES (+2 more)

### Community 43 - "middleware/auth.js"
Cohesion: 0.14
Nodes (19): @supabase/supabase-js@^2.45.0, useSupabaseForTests(), useRewardService(), errorHandler(), asAdmin, asUser, boot(), asAlice (+11 more)

### Community 44 - "world3d/index.js"
Cohesion: 0.12
Nodes (31): Làng 3D có cốt truyện, giai đoạn B–E (2026-11-29), World3D, achievements(), advance(), baseCode(), calmBreath(), calmOrb(), calmOrder() (+23 more)

### Community 45 - "seed-demo-study.js"
Cohesion: 0.17
Nodes (12): args, dry, project, psqiBands(), survey, tracking, user, confirmedPsqiCutoffs() (+4 more)

### Community 46 - "instruments-templates.test.js"
Cohesion: 0.08
Nodes (25): useTrackingService(), createFakeDb(), TRACKING_CONSTRAINTS, bootDb(), boot(), call(), Q, SNAP (+17 more)

### Community 47 - "HttpError"
Cohesion: 0.12
Nodes (33): activity(), cleanPassword(), cleanUsername(), createUser(), getSurvey(), listResponses(), listSurveys(), listUsers() (+25 more)

### Community 48 - "stories.js"
Cohesion: 0.17
Nodes (11): BY_CODE, BY_GAME, BY_TYPE, FRAMES, HELP, LEADS, PLAYS, STORIES (+3 more)

### Community 49 - "quality.js"
Cohesion: 0.46
Nodes (6): evaluate(), findInconsistentAnswers(), normalize(), SCALE, sig(), stableNormalize()

### Community 51 - "Kế hoạch: Làng nhỏ 3D thành "mô phỏng cuộc sống có cốt truyện""
Cohesion: 0.17
Nodes (11): 1. Bối cảnh, 3.1 Lớp "điểm hoạt động" (cốt lõi), 3.2 Màn hoạt động, 3.3 Phần thưởng, 3.4 Sổ tay gợi ý (thay danh sách trong 3D), 3.5 Kỹ thuật cần thêm, 3. Thiết kế, 4. Giai đoạn (duyệt từng giai đoạn) (+3 more)

### Community 52 - "voxel.js"
Cohesion: 0.47
Nodes (8): bounds(), BUILDING_DEPTH, buildingModel(), characterModel(), companionModel(), extrude(), isLeg(), parseRects()

### Community 53 - "createSurveyVotesService"
Cohesion: 0.28
Nodes (7): createSurveyVotesService(), defaultSurvey(), publishedSurveys(), tally(), vote(), MISSING, votesResult()

### Community 54 - "world3d.test.js"
Cohesion: 0.50
Nodes (3): boot(), CONSTRAINTS, settings()

### Community 55 - "reward.test.js"
Cohesion: 0.38
Nodes (5): boot(), CONSTRAINTS, FIXTURE_TASKS, session(), thresholds()

### Community 56 - "createInput"
Cohesion: 0.53
Nodes (4): activatable(), createInput(), typing(), keyAction()

### Community 108 - "Plan: "Làng nhỏ" as a cute 3D voxel adventure"
Cohesion: 0.20
Nodes (10): 10. Still needing an authorised person, 1. Context, 2. What exists and is reused, 3. Technology and architecture, 4. Gameplay design, 5. UI/UX, 7. Risks, 9. Verification (+2 more)

## Knowledge Gaps
- **31 isolated node(s):** `Activity log (logActivity never throws)`, `Default survey by admin vote (migration 020)`, `Hero SVG illustration scene`, `Icon and illustration style (flat sticker, ground shadow, pink cheeks)`, `Spacing and layout (4px base, grid)` (+26 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 326 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **10 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Nhật ký triển khai` connect `Nhật ký triển khai` to `Frontend App SPA`, `reward.js`, `world3d/index.js`?**
  _High betweenness centrality (0.203) - this node is a cross-community bridge._
- **Are the 21 inferred relationships involving `createTrackingService()` (e.g. with `assessmentDetail()` and `attachForSubmit()`) actually correct?**
  _`createTrackingService()` has 21 INFERRED edges - model-reasoned connections that need verification._
- **What connects `Activity log (logActivity never throws)`, `Default survey by admin vote (migration 020)`, `Hero SVG illustration scene` to the rest of the system?**
  _31 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `createEngine` be split into smaller, more focused modules?**
  _Cohesion score 0.1106612685560054 - nodes in this community are weakly interconnected._
- **Why does `HttpError` connect `HttpError` to `controllers/auth.js`, `reward.js`, `controllers/tracking.js`, `createTrackingService`, `survey-templates.js`, `exports.js`, `analytics.js`, `middleware/auth.js`, `ok`, `Nhật ký triển khai`, `instruments-templates.test.js`, `tracking-accounts.test.js`, `public.js`, `createSurveyVotesService`, `services/surveys.js`, `middleware/auth.js`?**
  _High betweenness centrality (0.163) - this node is a cross-community bridge._
- **Are the 23 inferred relationships involving `createRewardService()` (e.g. with `addYellowSurveyTasks()` and `cancelStart()`) actually correct?**
  _`createRewardService()` has 23 INFERRED edges - model-reasoned connections that need verification._
- **Should `Frontend App SPA` be split into smaller, more focused modules?**
  _Cohesion score 0.0778786430960344 - nodes in this community are weakly interconnected._