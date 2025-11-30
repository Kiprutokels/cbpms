import { pool } from '../config/database.js';

export const createIncident = async (incidentData) => {
  const { type, severity, area, details, latitude, longitude, created_by } = incidentData;
  const [result] = await pool.query(
    'INSERT INTO incidents (type, severity, area, details, latitude, longitude, created_by) VALUES (?, ?, ?, ?, ?, ?, ?)',
    [type, severity, area, details, latitude, longitude, created_by]
  );
  return result;
};

export const getAllIncidents = async () => {
  const [rows] = await pool.query(`
    SELECT i.*, u.username as reporter_name 
    FROM incidents i 
    LEFT JOIN users u ON i.created_by = u.id 
    ORDER BY i.created_at DESC
  `);
  return rows;
};

export const getIncidentById = async (id) => {
  const [rows] = await pool.query(`
    SELECT i.*, u.username as reporter_name 
    FROM incidents i 
    LEFT JOIN users u ON i.created_by = u.id 
    WHERE i.id = ?
  `, [id]);
  return rows[0];
};

export const getIncidentsByUser = async (userId) => {
  const [rows] = await pool.query(
    'SELECT * FROM incidents WHERE created_by = ? ORDER BY created_at DESC',
    [userId]
  );
  return rows;
};

export const updateIncident = async (id, updates) => {
  const fields = [];
  const values = [];
  
  Object.keys(updates).forEach(key => {
    if (updates[key] !== undefined) {
      fields.push(`${key} = ?`);
      values.push(updates[key]);
    }
  });
  
  values.push(id);
  
  const [result] = await pool.query(
    `UPDATE incidents SET ${fields.join(', ')} WHERE id = ?`,
    values
  );
  return result;
};

export const deleteIncident = async (id) => {
  const [result] = await pool.query('DELETE FROM incidents WHERE id = ?', [id]);
  return result;
};

export const getIncidentStats = async () => {
  const [stats] = await pool.query(`
    SELECT 
      COUNT(*) as total,
      SUM(CASE WHEN status = 'reported' THEN 1 ELSE 0 END) as reported,
      SUM(CASE WHEN status = 'in_progress' THEN 1 ELSE 0 END) as in_progress,
      SUM(CASE WHEN status = 'resolved' THEN 1 ELSE 0 END) as resolved,
      SUM(CASE WHEN severity = 'Critical' THEN 1 ELSE 0 END) as critical
    FROM incidents
  `);
  return stats[0];
};