# Graph Report - lumen-survey-fullstack  (2026-12-10)

## Corpus Check
- 134 files · ~166,598 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 10 file(s) not represented in the graph (top: .css 5, (none) 3, .before-2026-12-10 1)

## Summary
- 1181 nodes · 3206 edges · 60 communities (49 shown, 11 thin omitted)
- Extraction: 93% EXTRACTED · 7% INFERRED · 0% AMBIGUOUS · INFERRED: 239 edges (avg confidence: 0.87)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `6beee513`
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
- public.js
- seed.js
- yellow-tasks.js
- Single Express process serving API and SPA frontend
- services/tracking.js
- reward.test.js
- world3d/package.json
- middleware/auth.js
- 5. Lộ trình chi tiết
- tracking-pure.test.js
- controllers/auth.js
- Hero SVG illustration scene
- Spacing and layout (4px base, grid)
- survey-templates.js
- owner-decisions.test.js
- createRewardService
- tracking-history.js
- README.md
- middleware/auth.js
- world3d/index.js
- seed-demo-study.js
- createFakeDb
- HttpError
- stories.js
- resolveTask
- tracking-service.test.js
- Kế hoạch: Làng nhỏ 3D thành "mô phỏng cuộc sống có cốt truyện"
- voxel.js
- createSurveyVotesService
- useRestCard
- itemResult
- createInput
- addYellowSurveyTasks
- Plan: "Làng nhỏ" as a cute 3D voxel adventure

## God Nodes (most connected - your core abstractions)
1. `HttpError` - 138 edges
2. `ok()` - 89 edges
3. `createTrackingService()` - 68 edges
4. `createRewardService()` - 57 edges
5. `logActivity()` - 40 edges
6. `createFakeDb()` - 37 edges
7. `createEngine()` - 34 edges
8. `Nhật ký triển khai` - 31 edges
9. `esc()` - 29 edges
10. `adminView()` - 27 edges

## Surprising Connections (you probably didn't know these)
- `Tài khoản học sinh (migration 019) - đã làm, chờ chạy migration` --references--> `mintCredential()`  [INFERRED]
  docs/implementation-log.md → backend/src/services/tracking.js
- `Mini-game "Làng nhỏ" - đã làm` --references--> `village()`  [INFERRED]
  docs/implementation-log.md → backend/src/services/reward.js
- `Giao diện nhiệm vụ theo kiểu + câu hỏi giờ trong ngày + tải ảnh (2026-11-22)` --references--> `textareaField()`  [INFERRED]
  docs/implementation-log.md → frontend/js/components.js
- `UI/UX tổng thể + cảnh báo tốc độ + màn hình kết quả + nút nhiệm vụ (2026-11-22)` --references--> `surveyView()`  [INFERRED]
  docs/implementation-log.md → frontend/js/app.js
- `Ba kiểu nhân vật + đổi thú cưng nhanh hơn (2026-11-22, theo newtask.md)` --references--> `normalizeAvatar()`  [INFERRED]
  docs/implementation-log.md → backend/src/services/reward.js

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Cozy Purple UI style system** — design_spec_cozy_purple_design_tokens, design_spec_cozy_purple_typography, design_spec_cozy_purple_chunky_edge, design_spec_cozy_purple_starter_css [EXTRACTED 1.00]
- **Reward system open decision categories** — docs_reward_system_open_decisions_task_content, docs_reward_system_open_decisions_points_cap, docs_reward_system_open_decisions_bands, docs_reward_system_open_decisions_consent [EXTRACTED 1.00]
- **Reward System design source documents** — docs_answer_decisions, claude_reward_system_plan, claude_invariant_principles, docs_answer_overall_principles [INFERRED 0.85]
- **Standard scale instruments feeding templates and score bands** — pittsburgh_sleep_quality_index_psqi_instrument, the_london_psychiatry_centre_hcl_32_instrument, claude_survey_templates, claude_score_bands [INFERRED 0.85]
- **Student game flow: account gate, unified game screen, village, pet** — claude_student_accounts, claude_game_gate, claude_unified_game_screen, claude_village_game, claude_companion_pet [INFERRED 0.85]

## Communities (60 total, 11 thin omitted)

### Community 0 - "createEngine"
Cohesion: 0.11
Nodes (33): clamp(), createEngine(), animate(), buildHero(), buildMap(), buildPet(), cheer(), followClock() (+25 more)

### Community 1 - "Frontend App SPA"
Cohesion: 0.08
Nodes (91): Giao diện nhiệm vụ theo kiểu + câu hỏi giờ trong ngày + tải ảnh (2026-11-22), ACTIVITY_GROUPS, addQuestion(), adminActivityView(), adminPager(), adminQualityLabel, adminQuestion(), adminRewardsView() (+83 more)

### Community 2 - "createTrackingService"
Cohesion: 0.19
Nodes (24): consentHash(), createTrackingService(), attachForSubmit(), attachSession(), authenticate(), createRecoveryLink(), enabledConfigForSlug(), enroll() (+16 more)

### Community 3 - "reward.js"
Cohesion: 0.13
Nodes (24): AVATAR_LIMITS, AVATAR_PRESETS, baseTaskCode(), clock(), COMPLETION_TYPES, currentGroup(), DEFAULT_AVATAR, groupsForBands() (+16 more)

### Community 4 - "controllers/tracking.js"
Cohesion: 0.07
Nodes (50): addYellowSurveyTasks(), adminCreateItem(), adminCreateTask(), adminSaveSettings(), cancelStart(), collectWorld(), complete(), createSurveyTask() (+42 more)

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
Cohesion: 0.08
Nodes (29): dependencies, bcrypt@^6.0.0, cookie-parser@^1.4.6, cors@^2.8.5, dotenv@^16.4.5, exceljs@^4.4.0, express@^4.19.2, express-rate-limit@^7.4.0 (+21 more)

### Community 10 - "analytics.js"
Cohesion: 0.13
Nodes (32): supabase, activity(), bars(), bySurvey(), calculateCompletionRate(), calculateCorrelation(), calculateCronbachAlpha(), describeNumeric() (+24 more)

### Community 11 - "tracking-scoring.js"
Cohesion: 0.13
Nodes (19): bandForSubmit(), isMissingTable(), BAND_DIRECTIONS, BAND_TONES, bandFor(), bandForParticipant(), computeScore(), defaultLabels() (+11 more)

### Community 12 - "ok"
Cohesion: 0.17
Nodes (29): ok(), overview(), addMember(), addNote(), addParticipant(), create(), createDatasetVersion(), datasetVersionResult() (+21 more)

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
Cohesion: 0.23
Nodes (11): makeAccounts(), checkPassword(), createTrackingAccountService(), changePassword(), createAccount(), login(), getDummyHash(), MISSING (+3 more)

### Community 18 - "world-ui.js"
Cohesion: 0.12
Nodes (27): afterHtml(), celebrate(), celebrateTask(), collect(), currentMap(), extend(), fail(), flyStars() (+19 more)

### Community 19 - "public.js"
Cohesion: 0.22
Nodes (10): surveyVotes, getBySlug(), published(), start(), submit(), hashIp(), cleanImages(), cleanQuestion() (+2 more)

### Community 20 - "seed.js"
Cohesion: 0.18
Nodes (10): old, survey, texts, user, evaluate(), findInconsistentAnswers(), normalize(), SCALE (+2 more)

### Community 22 - "yellow-tasks.js"
Cohesion: 0.19
Nodes (13): apply, cap, own, plan, service, COMPARED, content(), DAILY_CAP (+5 more)

### Community 23 - "Single Express process serving API and SPA frontend"
Cohesion: 0.50
Nodes (4): Activity log (logActivity never throws), Single Express process serving API and SPA frontend, Default survey by admin vote (migration 020), Role-based access (getSurveyAccess / READ_ROLES, viewer read-only)

### Community 24 - "services/tracking.js"
Cohesion: 0.21
Nodes (10): COOKIE_NAME, KINDS, normalizeRecoveryCode(), parseCredentialInput(), tokenSecret(), TTL, MIN_GROUP_SIZE, MISSING_TABLE (+2 more)

### Community 25 - "reward.test.js"
Cohesion: 0.09
Nodes (17): WORLD_MAPS, boot(), CONSTRAINTS, FIXTURE_TASKS, session(), thresholds(), db(), survey (+9 more)

### Community 27 - "middleware/auth.js"
Cohesion: 0.11
Nodes (17): requireAdmin(), requireAuth(), a, ad, p, r, rp, s (+9 more)

### Community 28 - "5. Lộ trình chi tiết"
Cohesion: 0.13
Nodes (14): 3. Quyết định đã chốt, 5. Lộ trình chi tiết, 6. Việc cần người có thẩm quyền quyết định (AI **không** tự làm), 7. Checklist trước khi báo hoàn thành một giai đoạn, Giai đoạn 3A — Chuỗi ngày và Thẻ nghỉ (migration `010`) — Đã triển khai, người dùng báo đã chạy, Giai đoạn 3B — Danh mục vật phẩm mở khóa (migration `012`), Giai đoạn 3C — Thú cưng (không cần migration mới, dùng `reward_profile_prefs`), Giai đoạn 3D — Khung điều hướng học sinh và nhắc nhẹ (+6 more)

### Community 29 - "tracking-pure.test.js"
Cohesion: 0.14
Nodes (16): configWarnings(), researcherSummary(), saveConfig(), serializeConfig(), DEFAULT_SCHEDULE, intOrNull(), normalizeSchedule(), scheduleStatus() (+8 more)

### Community 34 - "controllers/auth.js"
Cohesion: 0.25
Nodes (12): likeText(), searchUsers(), login(), logout(), me(), pub(), register(), cookieOpts() (+4 more)

### Community 38 - "survey-templates.js"
Cohesion: 0.11
Nodes (18): args, service, user, username, createSurvey(), list(), tracking, createSurveyFromTemplate() (+10 more)

### Community 39 - "owner-decisions.test.js"
Cohesion: 0.21
Nodes (11): psqiStudy(), answered(), boot(), CONFIRMED, CONSTRAINTS, permutations(), psqiSession(), session() (+3 more)

### Community 40 - "createRewardService"
Cohesion: 0.22
Nodes (21): createRewardService(), assertAudience(), collect(), createSurveyTask(), createTask(), getSettings(), saveSettings(), surveyGroups() (+13 more)

### Community 41 - "tracking-history.js"
Cohesion: 0.25
Nodes (13): assessmentDetail(), currentAssessment(), describe(), excludedResponseIds(), loadProfileSessions(), overview(), assessmentRef(), buildHistory() (+5 more)

### Community 43 - "middleware/auth.js"
Cohesion: 0.13
Nodes (18): jsonwebtoken@^9.0.2, useSupabaseForTests(), useRewardService(), errorHandler(), asAdmin, asUser, boot(), asAlice (+10 more)

### Community 44 - "world3d/index.js"
Cohesion: 0.12
Nodes (31): Làng 3D có cốt truyện, giai đoạn B–E (2026-11-29), World3D, achievements(), advance(), baseCode(), calmBreath(), calmOrb(), calmOrder() (+23 more)

### Community 45 - "seed-demo-study.js"
Cohesion: 0.13
Nodes (14): args, dry, project, psqiBands(), survey, tracking, user, existing (+6 more)

### Community 46 - "createFakeDb"
Cohesion: 0.15
Nodes (16): useTrackingService(), createFakeDb(), TRACKING_CONSTRAINTS, bootDb(), boot(), call(), Q, SNAP (+8 more)

### Community 47 - "HttpError"
Cohesion: 0.12
Nodes (40): cleanPassword(), cleanUsername(), createSurvey(), createUser(), getSurvey(), listResponses(), listSurveys(), listUsers() (+32 more)

### Community 48 - "stories.js"
Cohesion: 0.17
Nodes (11): BY_CODE, BY_GAME, BY_TYPE, FRAMES, HELP, LEADS, PLAYS, STORIES (+3 more)

### Community 49 - "resolveTask"
Cohesion: 0.28
Nodes (13): cancelStart(), complete(), completeNow(), groupFor(), resolveTask(), start(), today(), totals() (+5 more)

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

### Community 54 - "useRestCard"
Cohesion: 0.39
Nodes (8): asDate(), computeStreak(), getStreak(), useRestCard(), shiftDate(), streakResult(), weekStart(), 8. Roadmap

### Community 55 - "itemResult"
Cohesion: 0.36
Nodes (8): createItem(), equip(), inventory(), setReminders(), updateItem(), itemResult(), normalizeAvatar(), normalizeItem()

### Community 56 - "createInput"
Cohesion: 0.53
Nodes (4): activatable(), createInput(), typing(), keyAction()

### Community 57 - "addYellowSurveyTasks"
Cohesion: 0.33
Nodes (7): addYellowSurveyTasks(), listSurveyTasks(), missingYellowTasks(), scheduleMissing(), scheduleResult(), surveyCopyCode(), taskGameResult()

### Community 108 - "Plan: "Làng nhỏ" as a cute 3D voxel adventure"
Cohesion: 0.18
Nodes (11): 10. Still needing an authorised person, 1. Context, 2. What exists and is reused, 3. Technology and architecture, 4. Gameplay design, 5. UI/UX, 6. Backend changes (only Phase 3 onward), 7. Risks (+3 more)

## Knowledge Gaps
- **31 isolated node(s):** `Activity log (logActivity never throws)`, `Default survey by admin vote (migration 020)`, `Hero SVG illustration scene`, `Icon and illustration style (flat sticker, ground shadow, pink cheeks)`, `Spacing and layout (4px base, grid)` (+26 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 329 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **11 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Nhật ký triển khai` connect `Nhật ký triển khai` to `Frontend App SPA`, `world3d/index.js`, `resolveTask`?**
  _High betweenness centrality (0.217) - this node is a cross-community bridge._
- **Are the 21 inferred relationships involving `createTrackingService()` (e.g. with `assessmentDetail()` and `attachForSubmit()`) actually correct?**
  _`createTrackingService()` has 21 INFERRED edges - model-reasoned connections that need verification._
- **What connects `Activity log (logActivity never throws)`, `Default survey by admin vote (migration 020)`, `Hero SVG illustration scene` to the rest of the system?**
  _31 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `createEngine` be split into smaller, more focused modules?**
  _Cohesion score 0.1106612685560054 - nodes in this community are weakly interconnected._
- **Why does `HttpError` connect `HttpError` to `createTrackingService`, `reward.js`, `controllers/tracking.js`, `exports.js`, `analytics.js`, `tracking-scoring.js`, `ok`, `Nhật ký triển khai`, `tracking-accounts.test.js`, `public.js`, `services/tracking.js`, `reward.test.js`, `middleware/auth.js`, `tracking-pure.test.js`, `controllers/auth.js`, `survey-templates.js`, `createRewardService`, `tracking-history.js`, `resolveTask`, `createSurveyVotesService`, `useRestCard`, `itemResult`, `addYellowSurveyTasks`?**
  _High betweenness centrality (0.167) - this node is a cross-community bridge._
- **Are the 23 inferred relationships involving `createRewardService()` (e.g. with `addYellowSurveyTasks()` and `cancelStart()`) actually correct?**
  _`createRewardService()` has 23 INFERRED edges - model-reasoned connections that need verification._
- **Should `Frontend App SPA` be split into smaller, more focused modules?**
  _Cohesion score 0.0778786430960344 - nodes in this community are weakly interconnected._