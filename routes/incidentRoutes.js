import express from 'express';
import * as incidentController from '../controllers/incidentController.js';
import { verifyToken } from '../middleware/auth.js';

const router = express.Router();

// All routes require authentication
router.post('/', verifyToken, incidentController.createIncident);
router.get('/', verifyToken, incidentController.getAllIncidents);
router.get('/stats', verifyToken, incidentController.getIncidentStats);
router.get('/my-incidents', verifyToken, incidentController.getUserIncidents);
router.get('/:id', verifyToken, incidentController.getIncidentById);
router.put('/:id', verifyToken, incidentController.updateIncident);
router.delete('/:id', verifyToken, incidentController.deleteIncident);

export default router;