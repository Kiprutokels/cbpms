import * as IncidentModel from '../models/incidentModel.js';

export const createIncident = async (req, res) => {
  try {
    const { type, severity, area, details, latitude, longitude } = req.body;

    if (!type || !severity || !area) {
      return res.status(400).json({ message: 'Type, severity, and area are required' });
    }

    const incidentData = {
      type,
      severity,
      area,
      details: details || '',
      latitude: latitude || null,
      longitude: longitude || null,
      created_by: req.userId
    };

    const result = await IncidentModel.createIncident(incidentData);

    res.status(201).json({
      message: 'Incident reported successfully',
      incidentId: result.insertId
    });
  } catch (error) {
    console.error('Create incident error:', error);
    res.status(500).json({ message: 'Server error while reporting incident' });
  }
};

export const getAllIncidents = async (req, res) => {
  try {
    const incidents = await IncidentModel.getAllIncidents();
    res.json(incidents);
  } catch (error) {
    console.error('Get all incidents error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const getIncidentById = async (req, res) => {
  try {
    const { id } = req.params;
    const incident = await IncidentModel.getIncidentById(id);
    
    if (!incident) {
      return res.status(404).json({ message: 'Incident not found' });
    }
    
    res.json(incident);
  } catch (error) {
    console.error('Get incident error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const getUserIncidents = async (req, res) => {
  try {
    const incidents = await IncidentModel.getIncidentsByUser(req.userId);
    res.json(incidents);
  } catch (error) {
    console.error('Get user incidents error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const updateIncident = async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    await IncidentModel.updateIncident(id, updates);
    res.json({ message: 'Incident updated successfully' });
  } catch (error) {
    console.error('Update incident error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const deleteIncident = async (req, res) => {
  try {
    const { id } = req.params;
    await IncidentModel.deleteIncident(id);
    res.json({ message: 'Incident deleted successfully' });
  } catch (error) {
    console.error('Delete incident error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const getIncidentStats = async (req, res) => {
  try {
    const stats = await IncidentModel.getIncidentStats();
    res.json(stats);
  } catch (error) {
    console.error('Get incident stats error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};