import { Router } from 'express'
import rateLimit from 'express-rate-limit'
import { requireAdmin, requireAuth } from '../middleware/auth.js'
import * as auth from '../controllers/auth.js'
import * as surveys from '../controllers/surveys.js'
import * as pub from '../controllers/public.js'
import * as responses from '../controllers/responses.js'
import * as analytics from '../controllers/analytics.js'
import * as admin from '../controllers/admin.js'
import * as templates from '../controllers/templates.js'
import * as rewards from '../controllers/rewards.js'
import * as researchProjects from '../controllers/research-projects.js'
import * as exports from '../controllers/exports.js'
import * as trackingCtl from '../controllers/tracking.js'

// Bọc handler async để lỗi đi vào errorHandler
const w = fn => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next)
const limit = (max, windowMs = 15 * 60 * 1000) => rateLimit({ windowMs, max, standardHeaders: true, legacyHeaders: false, message: { error: 'Quá nhiều yêu cầu, vui lòng thử lại sau' } })

const r = Router()

const a = Router()
a.post('/register', limit(20), w(auth.register))
a.post('/login', limit(30), w(auth.login))
a.post('/logout', auth.logout)
a.get('/me', requireAuth, w(auth.me))
r.use('/auth', a)

const s = Router().use(requireAuth)
s.get('/', w(surveys.list)).post('/', w(surveys.create))
s.get('/:id', w(surveys.get)).put('/:id', w(surveys.update)).delete('/:id', w(surveys.remove))
r.use('/surveys', s)
r.get('/templates', requireAuth, w(templates.list))
r.post('/templates/:key/survey', requireAuth, limit(30), w(templates.createSurvey))

const p = Router()
p.get('/default-survey', limit(120), w(pub.defaultSurvey))
p.get('/surveys/:slug', w(pub.getBySlug))
p.post('/surveys/:slug/start', limit(60), w(pub.start))
p.post('/surveys/:slug/responses', limit(30), w(pub.submit))
r.use('/public', p)

r.get('/responses/survey/:surveyId', requireAuth, w(responses.listBySurvey))
r.put('/responses/:responseId/review', requireAuth, w(responses.review))
r.get('/analytics/overview', requireAuth, w(analytics.overview))
r.get('/analytics/survey/:surveyId', requireAuth, w(analytics.bySurvey))
r.post('/analytics/survey/:surveyId/reliability', requireAuth, w(analytics.reliability))
r.post('/analytics/survey/:surveyId/analysis', requireAuth, w(analytics.relationshipAnalysis))
r.get('/exports/survey/:surveyId.csv', requireAuth, limit(10), w(exports.surveyCsv))
r.get('/exports/survey/:surveyId.xlsx', requireAuth, limit(10), w(exports.surveyXlsx))

const rp = Router().use(requireAuth)
rp.get('/', w(researchProjects.list)).post('/', w(researchProjects.create))
rp.get('/:id', w(researchProjects.get)).patch('/:id', w(researchProjects.update))
rp.get('/:id/participants', w(researchProjects.listParticipants))
rp.post('/:id/participants', w(researchProjects.addParticipant))
rp.get('/:id/dataset-versions', w(researchProjects.listDatasetVersions))
rp.post('/:id/dataset-versions', limit(5), w(researchProjects.createDatasetVersion))
rp.patch('/:id/participants/:participantId', w(researchProjects.updateParticipant))
rp.post('/:id/members', w(researchProjects.addMember))
rp.delete('/:id/members/:userId', w(researchProjects.removeMember))
rp.post('/:id/surveys/:surveyId', w(researchProjects.linkSurvey))
rp.delete('/:id/surveys/:surveyId', w(researchProjects.unlinkSurvey))
rp.post('/:id/notes', w(researchProjects.addNote))
r.use('/research/projects', rp)
r.get('/research/surveys', requireAuth, w(researchProjects.listAccessibleSurveys))

// Progress Tracking — người tham gia (cookie hồ sơ theo dõi, KHÔNG dùng JWT tài khoản)
const t = Router()
t.get('/context/:slug', limit(120), w(trackingCtl.context))
t.post('/enroll', limit(20), w(trackingCtl.enroll))
t.post('/recover', limit(10), w(trackingCtl.recover))
t.post('/account/login', limit(10), w(trackingCtl.accountLogin))
t.use(trackingCtl.requireTracker)
t.get('/account', limit(120), w(trackingCtl.getAccount))
t.post('/account', limit(10), w(trackingCtl.createAccount))
t.put('/account/password', limit(10), w(trackingCtl.changeAccountPassword))
t.get('/me', limit(200), w(trackingCtl.me))
t.get('/assessments/:ref', limit(200), w(trackingCtl.assessment))
t.get('/credentials', limit(60), w(trackingCtl.credentials))
t.post('/credentials/recovery-code', limit(10), w(trackingCtl.newRecoveryCode))
t.post('/credentials/recovery-link', limit(10), w(trackingCtl.newRecoveryLink))
t.delete('/credentials/:credentialId', limit(30), w(trackingCtl.revokeCredential))
t.use('/rewards', trackingCtl.requireStudentAccount)
t.get('/rewards/today', limit(200), w(rewards.today))
t.post('/rewards/rest-card', limit(20), w(rewards.useRestCard))
t.get('/rewards/inventory', limit(200), w(rewards.inventory))
t.get('/rewards/village', limit(200), w(rewards.village))
t.get('/rewards/world', limit(200), w(rewards.world))
t.post('/rewards/world/collect', limit(60), w(rewards.collectWorld))
t.post('/rewards/equip', limit(30), w(rewards.equip))
t.put('/rewards/reminders', limit(30), w(rewards.setReminders))
t.post('/rewards/tasks/:code/start', limit(60), w(rewards.start))
t.post('/rewards/tasks/:code/cancel', limit(60), w(rewards.cancelStart))
t.post('/rewards/tasks/:code/complete', limit(60), w(rewards.complete))
t.post('/signout', w(trackingCtl.signOut))
t.delete('/profile', limit(10), w(trackingCtl.deleteProfile))
r.use('/track', t)

// Progress Tracking — cấu hình & số liệu tổng hợp cho owner/researcher/reviewer/admin (quyền khảo sát hiện có)
const tr = Router().use(requireAuth)
tr.get('/surveys/:surveyId/config', w(trackingCtl.getConfig))
tr.put('/surveys/:surveyId/config', limit(60), w(trackingCtl.putConfig))
tr.get('/surveys/:surveyId/summary', w(trackingCtl.getSummary))
tr.get('/surveys/:surveyId/task-stats', limit(60), w(exports.taskStats))
tr.get('/surveys/:surveyId/task-stats.csv', limit(10), w(exports.taskStatsCsv))
tr.get('/surveys/:surveyId/task-stats.xlsx', limit(10), w(exports.taskStatsXlsx))
tr.get('/surveys/:surveyId/tasks', w(rewards.surveyTasks)).post('/surveys/:surveyId/tasks', limit(60), w(rewards.createSurveyTask))
tr.post('/surveys/:surveyId/tasks/yellow', limit(10), w(rewards.addYellowSurveyTasks))
tr.put('/surveys/:surveyId/tasks/:taskId', limit(60), w(rewards.updateSurveyTask))
r.use('/tracking', tr)

const ad = Router().use(requireAuth, requireAdmin)
ad.get('/overview', w(admin.overview))
ad.get('/activity', w(admin.activity))
ad.get('/survey-votes', w(admin.surveyVotesList)).put('/survey-votes', limit(60), w(admin.surveyVotesCast)).delete('/survey-votes', limit(60), w(admin.surveyVotesClear))
ad.get('/settings/shared-editing', w(admin.sharedEditingSettings)).put('/settings/shared-editing', w(admin.saveSharedEditingSettings))
ad.get('/rewards/settings', w(rewards.adminSettings)).put('/rewards/settings', w(rewards.adminSaveSettings))
ad.get('/rewards/tasks', w(rewards.adminTasks)).post('/rewards/tasks', limit(60), w(rewards.adminCreateTask))
ad.put('/rewards/tasks/:id', w(rewards.adminUpdateTask))
ad.get('/rewards/items', w(rewards.adminItems)).post('/rewards/items', limit(60), w(rewards.adminCreateItem))
ad.put('/rewards/items/:id', w(rewards.adminUpdateItem))
ad.get('/users/search', w(admin.searchUsers))
ad.get('/users', w(admin.listUsers)).post('/users', limit(20), w(admin.createUser))
ad.put('/users/:id', w(admin.updateUser)).delete('/users/:id', w(admin.removeUser))
ad.get('/surveys', w(admin.listSurveys)).post('/surveys', w(admin.createSurvey))
ad.get('/surveys/:id', w(admin.getSurvey)).put('/surveys/:id', w(admin.updateSurvey)).delete('/surveys/:id', w(admin.removeSurvey))
ad.get('/surveys/:id/responses', w(admin.listResponses))
ad.delete('/responses/:id', w(admin.removeResponse))
r.use('/admin', ad)

export default r
