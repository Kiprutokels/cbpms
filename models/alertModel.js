import { pool } from '../config/database.js';

export const createAlert = async (alertData) => {
  const { title, message, alert_type, severity, created_by, expires_at } = alertData;
  const [result] = await pool.query(
    'INSERT INTO alerts (title, message, alert_type, severity, created_by, expires_at) VALUES (?, ?, ?, ?, ?, ?)',
    [title, message, alert_type || 'other', severity || 'medium', created_by, expires_at || null]
  );
  return result;
};

export const getAllAlerts = async () => {
  const [rows] = await pool.query(`
    SELECT a.*, u.username as creator_name 
    FROM alerts a 
    LEFT JOIN users u ON a.created_by = u.id 
    ORDER BY a.created_at DESC
  `);
  return rows;
};

export const getActiveAlerts = async () => {
  const [rows] = await pool.query(`
    SELECT a.*, u.username as creator_name 
    FROM alerts a 
    LEFT JOIN users u ON a.created_by = u.id 
    WHERE a.is_active = TRUE AND (a.expires_at IS NULL OR a.expires_at > NOW())
    ORDER BY a.created_at DESC
  `);
  return rows;
};

export const getAlertById = async (id) => {
  const [rows] = await pool.query(`
    SELECT a.*, u.username as creator_name 
    FROM alerts a 
    LEFT JOIN users u ON a.created_by = u.id 
    WHERE a.id = ?
  `, [id]);
  return rows[0];
};

export const updateAlert = async (id, updates) => {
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
    `UPDATE alerts SET ${fields.join(', ')} WHERE id = ?`,
    values
  );
  return result;
};

export const deleteAlert = async (id) => {
  const [result] = await pool.query('DELETE FROM alerts WHERE id = ?', [id]);
  return result;
};

export const deactivateAlert = async (id) => {
  const [result] = await pool.query('UPDATE alerts SET is_active = FALSE WHERE id = ?', [id]);
  return result;
};