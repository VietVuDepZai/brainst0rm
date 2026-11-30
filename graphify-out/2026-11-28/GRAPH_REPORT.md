# Graph Report - lumen-survey-fullstack  (2026-11-28)

## Corpus Check
- 129 files · ~147,190 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 9 file(s) not represented in the graph (top: .css 5, (none) 3, .example 1)

## Summary
- 1121 nodes · 3067 edges · 62 communities (51 shown, 11 thin omitted)
- Extraction: 93% EXTRACTED · 7% INFERRED · 0% AMBIGUOUS · INFERRED: 223 edges (avg confidence: 0.87)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `7427403c`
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
- seed.js
- analytics.js
- services/tracking.js
- ok
- Nhật ký triển khai
- Seed Data Script
- scene.js
- instruments-templates.test.js
- seed.js
- world-ui.js
- createFakeDb
- score-bands.test.js
- yellow-tasks.test.js
- Single Express process serving API and SPA frontend
- tracking-pure.test.js
- services/surveys.js
- world3d/package.json
- middleware/auth.js
- 5. Lộ trình chi tiết
- tracking-schedule.js
- HttpError
- Hero SVG illustration scene
- Spacing and layout (4px base, grid)
- survey-templates.js
- owner-decisions.test.js
- ref_node_crypto
- createRewardService
- assessmentDetail
- tracking-service.test.js
- world3d/index.js
- supabase.js
- ref_node_assert
- admin.js
- HttpError
- world3d-client.test.js
- resolveTask
- Kế hoạch: Làng nhỏ 3D thành "mô phỏng cuộc sống có cốt truyện"
- voxel.js
- createSurveyVotesService
- useRestCard
- reward.test.js
- createInput
- world.js
- scripts
- maps/index.js
- Plan: "Làng nhỏ" as a cute 3D voxel adventure

## God Nodes (most connected - your core abstractions)
1. `HttpError` - 137 edges
2. `ok()` - 89 edges
3. `createTrackingService()` - 68 edges
4. `createRewardService()` - 55 edges
5. `logActivity()` - 40 edges
6. `createFakeDb()` - 37 edges
7. `esc()` - 28 edges
8. `adminView()` - 27 edges
9. `createEngine()` - 26 edges
10. `Nhật ký triển khai` - 25 edges

## Surprising Connections (you probably didn't know these)
- `Làng 3D có cốt truyện, giai đoạn A: điểm hoạt động, lời dẫn, sổ tay (2026-11-28)` --references--> `placeActivities()`  [INFERRED]
  docs/implementation-log.md → frontend/js/world3d/logic.js
- `Tài khoản học sinh (migration 019) - đã làm, chờ chạy migration` --references--> `mintCredential()`  [INFERRED]
  docs/implementation-log.md → backend/src/services/tracking.js
- `Mini-game "Làng nhỏ" - đã làm` --references--> `village()`  [INFERRED]
  docs/implementation-log.md → backend/src/services/reward.js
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

## Communities (62 total, 11 thin omitted)

### Community 0 - "createEngine"
Cohesion: 0.21
Nodes (23): clamp(), createEngine(), animate(), buildMap(), interact(), placeCamera(), renderOnce(), resize() (+15 more)

### Community 1 - "Frontend App SPA"
Cohesion: 0.08
Nodes (91): Giao diện nhiệm vụ theo kiểu + câu hỏi giờ trong ngày + tải ảnh (2026-11-22), ACTIVITY_GROUPS, addQuestion(), adminActivityView(), adminPager(), adminQualityLabel, adminQuestion(), adminRewardsView() (+83 more)

### Community 2 - "createTrackingService"
Cohesion: 0.17
Nodes (24): consentHash(), createTrackingService(), attachForSubmit(), attachSession(), bandForSubmit(), createRecoveryLink(), enabledConfigForSlug(), enroll() (+16 more)

### Community 3 - "reward.js"
Cohesion: 0.10
Nodes (37): AVATAR_LIMITS, AVATAR_PRESETS, clock(), COMPLETION_TYPES, addYellowSurveyTasks(), createSurveyTask(), createTask(), listSurveyTasks() (+29 more)

### Community 4 - "controllers/tracking.js"
Cohesion: 0.07
Nodes (50): addYellowSurveyTasks(), adminCreateItem(), adminCreateTask(), adminSaveSettings(), cancelStart(), collectWorld(), complete(), createSurveyTask() (+42 more)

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

### Community 9 - "seed.js"
Cohesion: 0.10
Nodes (24): dependencies, bcrypt@^6.0.0, cookie-parser@^1.4.6, cors@^2.8.5, dotenv@^16.4.5, exceljs@^4.4.0, express@^4.19.2, express-rate-limit@^7.4.0 (+16 more)

### Community 10 - "analytics.js"
Cohesion: 0.13
Nodes (33): activity(), listSurveys(), bars(), bySurvey(), calculateCompletionRate(), calculateCorrelation(), calculateCronbachAlpha(), describeNumeric() (+25 more)

### Community 11 - "services/tracking.js"
Cohesion: 0.14
Nodes (22): saveConfig(), KINDS, MISSING_TABLE, BAND_DIRECTIONS, buildSnapshot(), computeScore(), defaultLabels(), fingerprintOf() (+14 more)

### Community 12 - "ok"
Cohesion: 0.17
Nodes (29): ok(), addMember(), addNote(), addParticipant(), create(), createDatasetVersion(), datasetVersionResult(), get() (+21 more)

### Community 13 - "Nhật ký triển khai"
Cohesion: 0.06
Nodes (39): requireStudentAccount(), Ba kiểu nhân vật + đổi thú cưng nhanh hơn (2026-11-22, theo newtask.md), Bỏ nút thu gọn thanh quản trị trên máy tính (2026-11-28), Chuột điều khiển camera và màn chọn 2D / 3D beta (2026-11-26), Companion pet stage 3C - implemented; manual verification pending, Cuộn chuột phóng to, thu nhỏ trong 3D (2026-11-28), Game 3D, giai đoạn 0: nền tảng (2026-11-26), Game 3D, giai đoạn 1–5 (2026-11-26) (+31 more)

### Community 14 - "Seed Data Script"
Cohesion: 0.28
Nodes (16): accessibleName(), choose(), close(), dismiss(), enabledOptions(), enhance(), enhanceTree(), focusOption() (+8 more)

### Community 15 - "scene.js"
Cohesion: 0.23
Nodes (16): 2. Hiện trạng dùng lại, backdrop(), board(), buildScene(), ground(), guardianModel(), marker(), pick() (+8 more)

### Community 16 - "instruments-templates.test.js"
Cohesion: 0.19
Nodes (14): computeHcl32(), computePsqi(), detectInstruments(), frequency(), HCL32_KEYS, instrumentIds, INSTRUMENTS, mapInstrumentItems() (+6 more)

### Community 17 - "seed.js"
Cohesion: 0.13
Nodes (17): old, survey, texts, user, surveyVotes, getBySlug(), published(), start() (+9 more)

### Community 18 - "world-ui.js"
Cohesion: 0.15
Nodes (20): celebrate(), collect(), currentMap(), extend(), fail(), guardianPanel(), interact(), journalHtml() (+12 more)

### Community 19 - "createFakeDb"
Cohesion: 0.18
Nodes (21): useSupabaseForTests(), useRewardService(), useTrackingService(), errorHandler(), boot(), createFakeDb(), bootDb(), boot() (+13 more)

### Community 20 - "score-bands.test.js"
Cohesion: 0.25
Nodes (7): MIN_GROUP_SIZE, BAND_TONES, call(), Q, SNAP, submitWith(), valid()

### Community 22 - "yellow-tasks.test.js"
Cohesion: 0.11
Nodes (20): apply, cap, own, plan, service, existing, service, baseTaskCode() (+12 more)

### Community 23 - "Single Express process serving API and SPA frontend"
Cohesion: 0.50
Nodes (4): Activity log (logActivity never throws), Single Express process serving API and SPA frontend, Default survey by admin vote (migration 020), Role-based access (getSurveyAccess / READ_ROLES, viewer read-only)

### Community 24 - "tracking-pure.test.js"
Cohesion: 0.20
Nodes (12): authenticate(), listCredentials(), recover(), deviceLabel(), hashToken(), isUsable(), normalizeRecoveryCode(), parseCredentialInput() (+4 more)

### Community 25 - "services/surveys.js"
Cohesion: 0.21
Nodes (15): createSurvey(), updateSurvey(), create(), get(), remove(), STATUSES, update(), createSurveyFromTemplate() (+7 more)

### Community 27 - "middleware/auth.js"
Cohesion: 0.11
Nodes (14): app, web, requireAdmin(), requireAuth(), a, ad, p, r (+6 more)

### Community 28 - "5. Lộ trình chi tiết"
Cohesion: 0.13
Nodes (14): 3. Quyết định đã chốt, 5. Lộ trình chi tiết, 6. Việc cần người có thẩm quyền quyết định (AI **không** tự làm), 7. Checklist trước khi báo hoàn thành một giai đoạn, Giai đoạn 3A — Chuỗi ngày và Thẻ nghỉ (migration `010`) — Đã triển khai, người dùng báo đã chạy, Giai đoạn 3B — Danh mục vật phẩm mở khóa (migration `012`), Giai đoạn 3C — Thú cưng (không cần migration mới, dùng `reward_profile_prefs`), Giai đoạn 3D — Khung điều hướng học sinh và nhắc nhẹ (+6 more)

### Community 29 - "tracking-schedule.js"
Cohesion: 0.29
Nodes (7): configWarnings(), researcherSummary(), serializeConfig(), DEFAULT_SCHEDULE, intOrNull(), normalizeSchedule(), scheduleStatus()

### Community 34 - "HttpError"
Cohesion: 0.15
Nodes (27): cleanPassword(), cleanUsername(), createUser(), getSurvey(), listResponses(), removeResponse(), removeSurvey(), removeUser() (+19 more)

### Community 38 - "survey-templates.js"
Cohesion: 0.07
Nodes (27): args, dry, project, psqiBands(), survey, tracking, user, args (+19 more)

### Community 39 - "owner-decisions.test.js"
Cohesion: 0.23
Nodes (10): answered(), boot(), CONFIRMED, CONSTRAINTS, permutations(), psqiSession(), session(), TIMES (+2 more)

### Community 40 - "ref_node_crypto"
Cohesion: 0.46
Nodes (6): buildHistory(), difference(), round2(), usable(), explainIncompatibility(), isCompatible()

### Community 41 - "createRewardService"
Cohesion: 0.28
Nodes (17): createRewardService(), collect(), createItem(), equip(), getSettings(), inventory(), setReminders(), updateItem() (+9 more)

### Community 42 - "assessmentDetail"
Cohesion: 0.43
Nodes (7): assessmentDetail(), currentAssessment(), describe(), excludedResponseIds(), loadProfileSessions(), overview(), assessmentRef()

### Community 43 - "tracking-service.test.js"
Cohesion: 0.28
Nodes (7): addResponse(), consent, enrollFirst(), questions, secondSession(), setup(), surveyRow

### Community 44 - "world3d/index.js"
Cohesion: 0.18
Nodes (14): World3D, achievements(), advance(), calmBreath(), calmOrb(), calmOrder(), createCalm(), isCalm() (+6 more)

### Community 45 - "supabase.js"
Cohesion: 0.33
Nodes (5): @supabase/supabase-js@^2.45.0, make(), survey(), UNIQUE, @supabase/supabase-js

### Community 46 - "ref_node_assert"
Cohesion: 0.14
Nodes (7): TRACKING_CONSTRAINTS, db(), survey, consent, questions, survey, Q

### Community 47 - "admin.js"
Cohesion: 0.18
Nodes (13): supabase, listUsers(), overview(), pageNumber(), saveSharedEditingSettings(), searchUsers(), sharedEditingSettings(), STATUSES (+5 more)

### Community 48 - "HttpError"
Cohesion: 0.23
Nodes (11): makeAccounts(), checkPassword(), createTrackingAccountService(), changePassword(), createAccount(), login(), getDummyHash(), MISSING (+3 more)

### Community 49 - "world3d-client.test.js"
Cohesion: 0.15
Nodes (10): WORLD_MAPS, allBuilt, flat, run(), still, walk(), window, base (+2 more)

### Community 50 - "resolveTask"
Cohesion: 0.25
Nodes (14): psqiYellowAllowed(), cancelStart(), complete(), completeNow(), groupFor(), resolveTask(), start(), today() (+6 more)

### Community 51 - "Kế hoạch: Làng nhỏ 3D thành "mô phỏng cuộc sống có cốt truyện""
Cohesion: 0.16
Nodes (13): 1. Bối cảnh, 3.1 Lớp "điểm hoạt động" (cốt lõi), 3.2 Màn hoạt động, 3.3 Phần thưởng, 3.4 Sổ tay gợi ý (thay danh sách trong 3D), 3.5 Kỹ thuật cần thêm, 3. Thiết kế, 4. Giai đoạn (duyệt từng giai đoạn) (+5 more)

### Community 52 - "voxel.js"
Cohesion: 0.30
Nodes (10): buildHero(), buildPet(), bounds(), BUILDING_DEPTH, characterModel(), companionModel(), disposeTree(), extrude() (+2 more)

### Community 53 - "createSurveyVotesService"
Cohesion: 0.28
Nodes (7): createSurveyVotesService(), defaultSurvey(), publishedSurveys(), tally(), vote(), MISSING, votesResult()

### Community 54 - "useRestCard"
Cohesion: 0.39
Nodes (8): asDate(), computeStreak(), getStreak(), useRestCard(), shiftDate(), streakResult(), weekStart(), 8. Roadmap

### Community 55 - "reward.test.js"
Cohesion: 0.38
Nodes (5): boot(), CONSTRAINTS, FIXTURE_TASKS, session(), thresholds()

### Community 56 - "createInput"
Cohesion: 0.53
Nodes (4): activatable(), createInput(), typing(), keyAction()

### Community 57 - "world.js"
Cohesion: 0.47
Nodes (5): BUILDING_SIZE, createWorld(), heightAt(), terrainAt(), inRect()

### Community 58 - "scripts"
Cohesion: 0.40
Nodes (5): scripts, dev, seed, start, test

### Community 108 - "Plan: "Làng nhỏ" as a cute 3D voxel adventure"
Cohesion: 0.20
Nodes (10): 10. Still needing an authorised person, 1. Context, 2. What exists and is reused, 3. Technology and architecture, 4. Gameplay design, 5. UI/UX, 7. Risks, 9. Verification (+2 more)

## Knowledge Gaps
- **31 isolated node(s):** `Activity log (logActivity never throws)`, `Default survey by admin vote (migration 020)`, `Hero SVG illustration scene`, `Icon and illustration style (flat sticker, ground shadow, pink cheeks)`, `Spacing and layout (4px base, grid)` (+26 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 311 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **11 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Nhật ký triển khai` connect `Nhật ký triển khai` to `Frontend App SPA`, `resolveTask`?**
  _High betweenness centrality (0.187) - this node is a cross-community bridge._
- **Are the 21 inferred relationships involving `createTrackingService()` (e.g. with `assessmentDetail()` and `attachForSubmit()`) actually correct?**
  _`createTrackingService()` has 21 INFERRED edges - model-reasoned connections that need verification._
- **What connects `Activity log (logActivity never throws)`, `Default survey by admin vote (migration 020)`, `Hero SVG illustration scene` to the rest of the system?**
  _31 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Frontend App SPA` be split into smaller, more focused modules?**
  _Cohesion score 0.0778786430960344 - nodes in this community are weakly interconnected._
- **Why does `HttpError` connect `HttpError` to `createTrackingService`, `reward.js`, `controllers/tracking.js`, `exports.js`, `analytics.js`, `services/tracking.js`, `ok`, `Nhật ký triển khai`, `seed.js`, `tracking-pure.test.js`, `services/surveys.js`, `middleware/auth.js`, `tracking-schedule.js`, `survey-templates.js`, `createRewardService`, `assessmentDetail`, `ref_node_assert`, `admin.js`, `HttpError`, `resolveTask`, `createSurveyVotesService`, `useRestCard`?**
  _High betweenness centrality (0.165) - this node is a cross-community bridge._
- **Are the 22 inferred relationships involving `createRewardService()` (e.g. with `addYellowSurveyTasks()` and `cancelStart()`) actually correct?**
  _`createRewardService()` has 22 INFERRED edges - model-reasoned connections that need verification._
- **Should `reward.js` be split into smaller, more focused modules?**
  _Cohesion score 0.09815078236130868 - nodes in this community are weakly interconnected._