# 🌐 Capacity Building and Preparedness Management System (CBPMS)

A comprehensive web-based disaster management system that enables real-time incident reporting, early warning alerts, resource management, training programs, and interactive mapping for disaster preparedness.

![CBPMS Banner](https://via.placeholder.com/1200x300/667eea/ffffff?text=CBPMS+Disaster+Management+System)

---

## 🚀 Features

### ✅ Core Functionality
- **User Authentication** - Secure login/registration with JWT tokens and bcrypt password hashing
- **Incident Reporting** - Real-time incident submission with severity levels (Low, Medium, High, Critical)
- **Live Monitoring Feed** - Dynamic incident tracking dashboard with auto-refresh
- **Interactive Mapping** - Leaflet.js integration for geolocation visualization
- **Early Warning Alerts** - System-wide alert management with severity levels
- **Resource Management** - Track ambulances, fire trucks, rescue teams, and emergency centers
- **Training Programs** - View and enroll in disaster preparedness courses
- **Preparedness Tools** - Emergency kits checklists, evacuation routes, family emergency plans
- **Statistics Dashboard** - Real-time incident analytics and reporting
- **Role-Based Access** - Admin and user roles with different permissions

### 🔧 Technical Features
- 🔐 JWT-based authentication with token expiration
- 🗄️ MySQL database with normalized schema and foreign key relationships
- 📊 RESTful API architecture following best practices
- 🎨 Responsive CSS design with mobile support
- 🗺️ Leaflet mapping integration with marker clustering
- ⚡ Real-time data updates every 30 seconds
- 🛡️ Input validation and SQL injection prevention
- 📝 Comprehensive error handling and logging

---

## 📂 Project Structure

cbpms/ ├── server.js # Express server entry point ├── package.json # Node.js dependencies ├── .env # Environment variables (DO NOT COMMIT) ├── .gitignore # Git ignore rules ├── README.md # Project documentation │ ├── /config/ │ └── database.js # MySQL connection pool & schema initialization │ ├── /models/ # Data access layer │ ├── userModel.js # User CRUD operations │ ├── incidentModel.js # Incident CRUD operations │ └── alertModel.js # Alert CRUD operations │ ├── /controllers/ # Business logic layer │ ├── userController.js # User authentication & management │ ├── incidentController.js # Incident processing │ └── alertController.js # Alert management │ ├── /routes/ # API endpoint definitions │ ├── userRoutes.js # User API routes │ ├── incidentRoutes.js # Incident API routes │ └── alertRoutes.js # Alert API routes │ ├── /middleware/ │ └── auth.js # JWT verification & authorization │ └── /public/ # Frontend static files ├── index.html # Main HTML structure ├── /css/ │ └── style.css # Complete styling (responsive) └── /js/ └── main.js # Frontend JavaScript logic


---

## 🛠️ Installation & Setup

### Prerequisites
- ✅ **Node.js** (v14 or higher) - [Download](https://nodejs.org/)
- ✅ **MySQL** (v8 or higher) - [Download](https://dev.mysql.com/downloads/)
- ✅ **Git** (optional) - [Download](https://git-scm.com/)

---

### 📥 Step-by-Step Installation

#### 1️⃣ Create Project Directory
```bash
mkdir cbpms
cd cbpms
2️⃣ Initialize Node.js Project
Copynpm init -y
3️⃣ Install Dependencies
Copynpm install express mysql2 dotenv bcrypt cors jsonwebtoken
npm install --save-dev nodemon
4️⃣ Create Folder Structure
Copy# Windows (Command Prompt)
mkdir config models controllers routes middleware public public\css public\js

# Windows (PowerShell)
New-Item -ItemType Directory -Path config, models, controllers, routes, middleware, public, public\css, public\js

# Mac/Linux
mkdir -p config models controllers routes middleware public/css public/js
5️⃣ Create Environment File
Create .env file in root directory:

PORT=5000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=
DB_NAME=cbpms_db
JWT_SECRET=your_super_secret_jwt_key_change_in_production_2025
NODE_ENV=development
⚠️ IMPORTANT:

Update DB_USER and DB_PASSWORD with your MySQL credentials
Change JWT_SECRET to a random secure string in production
NEVER commit .env to version control
6️⃣ Create .gitignore
Create .gitignore file:

node_modules/
.env
*.log
.DS_Store
7️⃣ Copy All Project Files
Copy all the provided code files into their respective folders according to the project structure.

8️⃣ Update package.json Scripts
Add these scripts to package.json:

Copy"scripts": {
  "start": "node server.js",
  "dev": "nodemon server.js"
}
9️⃣ Start MySQL Server
Copy# Windows (XAMPP): Start MySQL from XAMPP Control Panel
# Mac: 
brew services start mysql

# Linux: 
sudo service mysql start
🔟 Run the Application
Copy# Development mode (auto-restart on file changes)
npm run dev

# Production mode
npm start
1️⃣1️⃣ Access the Application
Open your browser and navigate to:

http://localhost:5000
🔐 Default Credentials
👤 Admin Account
Username: Ekskendar25
Password: admin2025
Role: Admin
Admin Permissions:

✅ Create and manage alerts
✅ View all incidents
✅ Access management dashboard
✅ Manage users and resources
👥 Regular Users
Password: comm2025 (for all newly registered users)
Role: User
User Permissions:

✅ Report incidents
✅ View alerts
✅ Access preparedness tools
✅ Enroll in training programs
📊 Database Schema
Tables Overview
1️⃣ users
Stores user authentication and profile information.

CopyCREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(100) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,          -- bcrypt hashed
  email VARCHAR(150),
  role ENUM('admin', 'user', 'responder') DEFAULT 'user',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
2️⃣ incidents
Stores reported disaster incidents.

CopyCREATE TABLE incidents (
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
);
3️⃣ alerts
Stores early warning alerts.

CopyCREATE TABLE alerts (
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
);
4️⃣ resources
Stores emergency resources (ambulances, fire trucks, etc.).

CopyCREATE TABLE resources (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  type ENUM('ambulance', 'fire_truck', 'rescue_team', 'emergency_center', 'other') NOT NULL,
  location VARCHAR(150),
  contact VARCHAR(50),
  status ENUM('available', 'deployed', 'maintenance') DEFAULT 'available',
  latitude DECIMAL(10, 6) DEFAULT NULL,
  longitude DECIMAL(10, 6) DEFAULT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
5️⃣ training_programs
Stores available training courses.

CopyCREATE TABLE training_programs (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(150) NOT NULL,
  description TEXT,
  category ENUM('first_aid', 'fire_safety', 'evacuation', 'cpr', 'search_rescue', 'other') NOT NULL,
  duration_hours INT DEFAULT 1,
  instructor VARCHAR(100),
  scheduled_date DATE,
  max_participants INT DEFAULT 30,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
6️⃣ training_enrollments
Tracks user training enrollments.

CopyCREATE TABLE training_enrollments (
  id INT AUTO_INCREMENT PRIMARY KEY,
  training_id INT NOT NULL,
  user_id INT NOT NULL,
  enrolled_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  completed BOOLEAN DEFAULT FALSE,
  certificate_issued BOOLEAN DEFAULT FALSE,
  FOREIGN KEY (training_id) REFERENCES training_programs(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  UNIQUE KEY unique_enrollment (training_id, user_id)
);
7️⃣ preparedness_checklists
Stores user preparedness checklists.

CopyCREATE TABLE preparedness_checklists (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  checklist_type ENUM('emergency_kit', 'family_plan', 'evacuation_route', 'communication_plan') NOT NULL,
  items JSON NOT NULL,
  completed_percentage INT DEFAULT 0,
  last_updated TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);
8️⃣ activity_logs
Tracks user activities for audit trails.

CopyCREATE TABLE activity_logs (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT,
  action VARCHAR(100) NOT NULL,
  entity_type VARCHAR(50),
  entity_id INT,
  details TEXT,
  ip_address VARCHAR(45),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
);
🔌 API Endpoints
🔐 User Routes (/api/users)
Method	Endpoint	Description	Auth Required	Admin Only
POST	/register	Register new user	❌ No	❌ No
POST	/login	User login	❌ No	❌ No
GET	/profile	Get current user profile	✅ Yes	❌ No
GET	/	Get all users	✅ Yes	✅ Yes
PUT	/:id	Update user	✅ Yes	✅ Yes
DELETE	/:id	Delete user	✅ Yes	✅ Yes
📝 Incident Routes (/api/incidents)
Method	Endpoint	Description	Auth Required
POST	/	Create new incident	✅ Yes
GET	/	Get all incidents	✅ Yes
GET	/stats	Get incident statistics	✅ Yes
GET	/my-incidents	Get current user's incidents	✅ Yes
GET	/:id	Get specific incident	✅ Yes
PUT	/:id	Update incident	✅ Yes
DELETE	/:id	Delete incident	✅ Yes
⚠️ Alert Routes (/api/alerts)
Method	Endpoint	Description	Auth Required	Admin Only
GET	/active	Get active alerts	❌ No	❌ No
GET	/	Get all alerts	✅ Yes	❌ No
POST	/	Create new alert	✅ Yes	✅ Yes
GET	/:id	Get specific alert	✅ Yes	❌ No
PUT	/:id	Update alert	✅ Yes	✅ Yes
PATCH	/:id/deactivate	Deactivate alert	✅ Yes	✅ Yes
DELETE	/:id	Delete alert	✅ Yes	✅ Yes
🎯 Usage Examples
1️⃣ Register New User
CopyPOST /api/users/register
Content-Type: application/json

{
  "username": "john_doe",
  "password": "securePassword123",
  "email": "john@example.com",
  "role": "user"
}
2️⃣ Login
CopyPOST /api/users/login
Content-Type: application/json

{
  "username": "john_doe",
  "password": "securePassword123"
}

// Response:
{
  "message": "Login successful",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": 2,
    "username": "john_doe",
    "email": "john@example.com",
    "role": "user"
  }
}
3️⃣ Report Incident
CopyPOST /api/incidents
Authorization: Bearer YOUR_TOKEN_HERE
Content-Type: application/json

{
  "type": "Fire",
  "severity": "High",
  "area": "Kapseret",
  "details": "Building fire at Main Street",
  "latitude": 0.5200,
  "longitude": 35.2800
}
4️⃣ Create Alert (Admin Only)
CopyPOST /api/alerts
Authorization: Bearer ADMIN_TOKEN_HERE
Content-Type: application/json

{
  "title": "Severe Weather Warning",
  "message": "Heavy rainfall expected in the next 24 hours",
  "alert_type": "weather",
  "severity": "high",
  "expires_at": "2025-02-01 23:59:59"
}
🐛 Troubleshooting
❌ Problem: "Cannot connect to database"
Solution:

Ensure MySQL server is running
Verify credentials in .env file
Check if database cbpms_db exists
Test connection: mysql -u root -p
❌ Problem: "Port 5000 already in use"
Solution:

Change PORT in .env to another port (e.g., 3000, 8080)
Or kill the process using port 5000: