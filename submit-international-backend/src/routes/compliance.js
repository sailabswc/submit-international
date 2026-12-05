import { Router } from 'express';

const router = Router();
const dashboard = {
  complianceScore: 0,
  complianceTrend: 0,
  previousScore: 0,
  pendingFilings: 0,
  pendingTrend: 0,
  dueThisMonth: 0,
  actionRequired: false,
  allUpToDate: 0,
  upToDateTrend: 0,
  overdue: 0,
  total: 0,
  scoreTrend: [],
  moduleHealth: {},
  upcomingDeadlines: [],
  overdueItems: [],
  maturityLevel: 1,
};

// Explicit demo responses keep the initial workspace usable without PostgreSQL.
// These are empty-state values, not claims about a real organisation's compliance.
router.get('/dashboard', (_req, res) => res.json(dashboard));
router.get('/report/generate', (_req, res) => res.json({
  generatedAt: new Date().toISOString(),
  overallScore: 0,
  summary: { total: 0, completed: 0, pending: 0, overdue: 0 },
  modules: {},
}));
router.get('/:module', (req, res) => res.json({
  module: req.params.module,
  requirements: [],
  summary: { total: 0, completed: 0, pending: 0, overdue: 0, atRisk: 0 },
}));
router.get('/', (_req, res) => res.json({ success: true, data: [], module: 'compliance' }));
router.get('/health', (_req, res) => res.json({ status: 'ready', module: 'compliance' }));

export default router;
