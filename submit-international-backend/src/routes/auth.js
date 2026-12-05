import { Router } from 'express';
import { login, register, refreshToken, logout, getCurrentUser, updatePreferences } from '../controllers/authController.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();
const demoMode = process.env.DEMO_MODE === 'true';
const demoUser = {
  id: 'local-demo-admin',
  email: process.env.DEMO_EMAIL || 'admin@submit.local',
  firstName: 'SubMIT',
  lastName: 'Administrator',
  fullName: 'SubMIT Administrator',
  companyName: 'SA-iLabs',
  role: 'admin',
  companyId: 'local-demo-company',
  preferredCountryCode: 'ZA',
  preferredLocale: 'en-ZA',
};

router.post('/login', (req, res, next) => {
  if (demoMode) return res.json({ token: 'local-demo-session', user: demoUser });
  return login(req, res, next);
});
router.post('/register', (req, res, next) => demoMode
  ? res.status(403).json({ message: 'Registration is disabled in local demo mode.' })
  : register(req, res, next));
router.post('/refresh', refreshToken);
router.post('/logout', logout);
router.put('/preferences', (req, res, next) => requireAuth(req, res, () => updatePreferences(req, res, next)));
router.get('/me', (req, res, next) => {
  if (demoMode && req.headers.authorization === 'Bearer local-demo-session') return res.json(demoUser);
  return requireAuth(req, res, () => getCurrentUser(req, res, next));
});
export default router;
