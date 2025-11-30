import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'cbpms_db',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

// Initialize database tables
const initDatabase = async () => {
  try {
    // Create database if not exists
    const connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || ''
    });
    
    await connection.query(`CREATE DATABASE IF NOT EXISTS ${process.env.DB_NAME || 'cbpms_db'}`);
    await connection.end();

    console.log('📦 Database connected...');

    // Users table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS users (
        id INT AUTO_INCREMENT PRIMARY KEY,
        username VARCHAR(100) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        email VARCHAR(150),
        role ENUM('admin', 'user', 'responder') DEFAULT 'user',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )
    `);

    // Incidents table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS incidents (
        id INT AUTO_INCREMENT PRIMARY KEY,
        type VARCHAR(100) NOT NULL,
        severity ENUM('Low', 'Medium', 'High', 'Critical') DEFAULT 'Medium',
        area VARCHAR(150) NOT NULL,
        details TEXT,
        latitude DECIMAL(10, 6) DEFAULT NULL,
        longitude DECIMAL(10, 6) DEFAULT NULL,
        status ENUM('reported', 'in_progress', 'resolved', 'closed') DEFAULT 'reported',
        created_by INT,
        assigned_to INT DEFAULT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL,
        FOREIGN KEY (assigned_to) REFERENCES users(id) ON DELETE SET NULL
      )
    `);

    // Alerts table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS alerts (
        id INT AUTO_INCREMENT PRIMARY KEY,
        title VARCHAR(100) NOT NULL,
        message TEXT NOT NULL,
        alert_type ENUM('weather', 'fire', 'flood', 'earthquake', 'other') DEFAULT 'other',
        severity ENUM('low', 'medium', 'high', 'critical') DEFAULT 'medium',
        is_active BOOLEAN DEFAULT TRUE,
        created_by INT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        expires_at TIMESTAMP NULL,
        FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL
      )
    `);

    // Resources table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS resources (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        type ENUM('ambulance', 'fire_truck', 'rescue_team', 'emergency_center', 'other') NOT NULL,
        location VARCHAR(150),
        contact VARCHAR(50),
        status ENUM('available', 'deployed', 'maintenance') DEFAULT 'available',
        latitude DECIMAL(10, 6) DEFAULT NULL,
        longitude DECIMAL(10, 6) DEFAULT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Training programs table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS training_programs (
        id INT AUTO_INCREMENT PRIMARY KEY,
        title VARCHAR(150) NOT NULL,
        description TEXT,
        category ENUM('first_aid', 'fire_safety', 'evacuation', 'cpr', 'search_rescue', 'other') NOT NULL,
        duration_hours INT DEFAULT 1,
        instructor VARCHAR(100),
        scheduled_date DATE,
        max_participants INT DEFAULT 30,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Training enrollments table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS training_enrollments (
        id INT AUTO_INCREMENT PRIMARY KEY,
        training_id INT NOT NULL,
        user_id INT NOT NULL,
        enrolled_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        completed BOOLEAN DEFAULT FALSE,
        certificate_issued BOOLEAN DEFAULT FALSE,
        FOREIGN KEY (training_id) REFERENCES training_programs(id) ON DELETE CASCADE,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
        UNIQUE KEY unique_enrollment (training_id, user_id)
      )
    `);

    // Preparedness checklists table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS preparedness_checklists (
        id INT AUTO_INCREMENT PRIMARY KEY,
        user_id INT NOT NULL,
        checklist_type ENUM('emergency_kit', 'family_plan', 'evacuation_route', 'communication_plan') NOT NULL,
        items JSON NOT NULL,
        completed_percentage INT DEFAULT 0,
        last_updated TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      )
    `);

    // Activity logs table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS activity_logs (
        id INT AUTO_INCREMENT PRIMARY KEY,
        user_id INT,
        action VARCHAR(100) NOT NULL,
        entity_type VARCHAR(50),
        entity_id INT,
        details TEXT,
        ip_address VARCHAR(45),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
      )
    `);

    // Insert default admin user
    const bcrypt = await import('bcrypt');
    const [existingUsers] = await pool.query('SELECT COUNT(*) as count FROM users WHERE username = ?', ['Ekskendar25']);
    
    if (existingUsers[0].count === 0) {
      const hashedPassword = await bcrypt.default.hash('admin2025', 10);
      await pool.query(
        'INSERT INTO users (username, password, email, role) VALUES (?, ?, ?, ?)',
        ['Ekskendar25', hashedPassword, 'admin@cbpms.com', 'admin']
      );
      console.log('✅ Default admin user created (username: Ekskendar25, password: admin2025)');
    }

    // Insert sample resources
    const [existingResources] = await pool.query('SELECT COUNT(*) as count FROM resources');
    if (existingResources[0].count === 0) {
      const sampleResources = [
        ['Eldoret Main Hospital', 'ambulance', 'Eldoret CBD', '+254712345678', 'available', 0.5143, 35.2698],
        ['Kapseret Fire Station', 'fire_truck', 'Kapseret', '+254723456789', 'available', 0.5200, 35.2800],
        ['Red Cross Rescue Team', 'rescue_team', 'Elgon View', '+254734567890', 'available', 0.5300, 35.2900],
        ['County Emergency Center', 'emergency_center', 'Pioneer', '+254745678901', 'available', 0.5100, 35.2600]
      ];
      await pool.query(
        'INSERT INTO resources (name, type, location, contact, status, latitude, longitude) VALUES ?',
        [sampleResources]
      );
      console.log('✅ Sample resources inserted');
    }

    // Insert sample training programs
    const [existingTraining] = await pool.query('SELECT COUNT(*) as count FROM training_programs');
    if (existingTraining[0].count === 0) {
      const sampleTraining = [
        ['Basic First Aid', 'Learn essential first aid techniques for emergencies', 'first_aid', 4, 'Dr. Sarah Kimani', '2025-02-15', 25],
        ['Fire Safety & Prevention', 'Understanding fire hazards and prevention methods', 'fire_safety', 3, 'John Mwangi', '2025-02-20', 30],
        ['Emergency Evacuation Procedures', 'Safe evacuation planning and execution', 'evacuation', 2, 'Grace Achieng', '2025-03-01', 40],
        ['CPR Certification Course', 'Hands-on CPR training and certification', 'cpr', 6, 'Dr. Peter Omondi', '2025-03-10', 20]
      ];
      await pool.query(
        'INSERT INTO training_programs (title, description, category, duration_hours, instructor, scheduled_date, max_participants) VALUES ?',
        [sampleTraining]
      );
      console.log('✅ Sample training programs inserted');
    }

    console.log('✅ Database initialized successfully');
  } catch (error) {
    console.error('❌ Database initialization error:', error);
    throw error;
  }
};

export { pool, initDatabase };