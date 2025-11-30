import express from 'express';
import * as alertController from '../controllers/alertController.js';
import { verifyToken, isAdmin } from '../middleware/auth.js';

const router = express.Router();

// Public route for viewing active alerts
router.get('/active', alertController.getActiveAlerts);

// All alerts - requires auth
router.get('/', verifyToken, alertController.getAllAlerts);

// Protected routes
router.post('/', verifyToken, alertController.createAlert);
router.get('/:id', verifyToken, alertController.getAlertById);
router.put('/:id', verifyToken, isAdmin, alertController.updateAlert);
router.patch('/:id/deactivate', verifyToken, isAdmin, alertController.deactivateAlert);
router.delete('/:id', verifyToken, isAdmin, alertController.deleteAlert);

export default router;