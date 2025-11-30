import * as AlertModel from '../models/alertModel.js';

export const createAlert = async (req, res) => {
  try {
    const { title, message, alert_type, severity, expires_at } = req.body;

    if (!title || !message) {
      return res.status(400).json({ message: 'Title and message are required' });
    }

    const alertData = {
      title,
      message,
      alert_type: alert_type || 'other',
      severity: severity || 'medium',
      created_by: req.userId,
      expires_at: expires_at || null
    };

    const result = await AlertModel.createAlert(alertData);

    res.status(201).json({
      message: 'Alert created successfully',
      alertId: result.insertId
    });
  } catch (error) {
    console.error('Create alert error:', error);
    res.status(500).json({ message: 'Server error while creating alert', error: error.message });
  }
};

export const getAllAlerts = async (req, res) => {
  try {
    const alerts = await AlertModel.getAllAlerts();
    res.json(alerts);
  } catch (error) {
    console.error('Get all alerts error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

export const getActiveAlerts = async (req, res) => {
  try {
    const alerts = await AlertModel.getActiveAlerts();
    res.json(alerts);
  } catch (error) {
    console.error('Get active alerts error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

export const getAlertById = async (req, res) => {
  try {
    const { id } = req.params;
    const alert = await AlertModel.getAlertById(id);
    
    if (!alert) {
      return res.status(404).json({ message: 'Alert not found' });
    }
    
    res.json(alert);
  } catch (error) {
    console.error('Get alert error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const updateAlert = async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    await AlertModel.updateAlert(id, updates);
    res.json({ message: 'Alert updated successfully' });
  } catch (error) {
    console.error('Update alert error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const deactivateAlert = async (req, res) => {
  try {
    const { id } = req.params;
    await AlertModel.deactivateAlert(id);
    res.json({ message: 'Alert deactivated successfully' });
  } catch (error) {
    console.error('Deactivate alert error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const deleteAlert = async (req, res) => {
  try {
    const { id } = req.params;
    await AlertModel.deleteAlert(id);
    res.json({ message: 'Alert deleted successfully' });
  } catch (error) {
    console.error('Delete alert error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};