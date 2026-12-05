import { Router } from 'express';
const router = Router();
// Build 001.2 route scaffold: keeps the API bootable while this module is implemented.
router.get('/', (req, res) => res.json({ success: true, data: [], module: 'sars' }));
router.get('/health', (req, res) => res.json({ status: 'ready', module: 'sars' }));
export default router;
