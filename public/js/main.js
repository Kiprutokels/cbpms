// Global state
let currentUser = null;
let authToken = null;
let map = null;
let markers = [];

// DOM Elements
const loginScreen = document.getElementById('loginScreen');
const mainApp = document.getElementById('mainApp');
const loginBtn = document.getElementById('loginBtn');
const registerBtn = document.getElementById('registerBtn');
const logoutBtn = document.getElementById('logoutBtn');
const reportForm = document.getElementById('reportForm');
const monitorFeed = document.getElementById('monitorFeed');
const userStatus = document.getElementById('userStatus');
const userRole = document.getElementById('userRole');
const alertBanner = document.getElementById('alertBanner');
const alertsList = document.getElementById('alertsList');

// API Base URL
const API_BASE = '/api';

// Utility: Make authenticated API calls
async function apiCall(endpoint, options = {}) {
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers
  };

  if (authToken) {
    headers['Authorization'] = `Bearer ${authToken}`;
  }

  try {
    const response = await fetch(`${API_BASE}${endpoint}`, {
      ...options,
      headers
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'API request failed');
    }

    return data;
  } catch (error) {
    console.error('API Error:', error);
    throw error;
  }
}

// Show/Hide Login/Register boxes
document.getElementById('showRegister').onclick = () => {
  document.getElementById('loginBoxMain').classList.add('hidden');
  document.getElementById('registerBox').classList.remove('hidden');
};

document.getElementById('backToLogin').onclick = () => {
  document.getElementById('registerBox').classList.add('hidden');
  document.getElementById('loginBoxMain').classList.remove('hidden');
};

// Register Handler
registerBtn.onclick = async () => {
  try {
    const username = document.getElementById('newUser').value.trim();
    const email = document.getElementById('newEmail').value.trim();

    if (!username) {
      return alert('Please enter a username');
    }

    const registerData = {
      username,
      password: 'comm2025',
      role: 'user'
    };

    if (email) {
      registerData.email = email;
    }

    await apiCall('/users/register', {
      method: 'POST',
      body: JSON.stringify(registerData)
    });

    alert('✅ User registered successfully! You can now login with password: comm2025');
    document.getElementById('newUser').value = '';
    document.getElementById('newEmail').value = '';
    document.getElementById('backToLogin').click();
  } catch (error) {
    alert('❌ Registration failed: ' + error.message);
  }
};

// Login Handler
loginBtn.onclick = async () => {
  try {
    const username = document.getElementById('loginUser').value.trim();
    const password = document.getElementById('loginPass').value.trim();

    if (!username || !password) {
      return alert('Please enter username and password');
    }

    const data = await apiCall('/users/login', {
      method: 'POST',
      body: JSON.stringify({ username, password })
    });

    authToken = data.token;
    currentUser = data.user;
    localStorage.setItem('authToken', authToken);
    localStorage.setItem('currentUser', JSON.stringify(currentUser));

    loginScreen.style.display = 'none';
    mainApp.style.display = 'grid';
    userStatus.innerText = `Logged in as ${currentUser.username}`;
    userRole.innerText = `Role: ${currentUser.role.toUpperCase()}`;

    // Load data
    await loadIncidents();
    await loadActiveAlerts();
    await loadAllAlerts();
    await loadIncidentStats();
    checkServerHealth();
  } catch (error) {
    alert('❌ Login failed: ' + error.message);
  }
};

// Logout Handler
logoutBtn.onclick = () => {
  localStorage.removeItem('authToken');
  localStorage.removeItem('currentUser');
  location.reload();
};

// Load incidents from API
async function loadIncidents() {
  try {
    const incidents = await apiCall('/incidents');
    
    monitorFeed.innerHTML = '';

    if (incidents.length === 0) {
      monitorFeed.innerHTML = '<div class="small" style="text-align:center;padding:20px;color:#999;">No incidents reported yet.</div>';
      return;
    }
    
    incidents.forEach(incident => {
      const item = document.createElement('div');
      item.className = 'feed-item';
      
      const severityColor = {
        'Low': '#4caf50',
        'Medium': '#ff9800',
        'High': '#ff5722',
        'Critical': '#d32f2f'
      };
      
      item.innerHTML = `
        <strong style="color:${severityColor[incident.severity] || '#333'}">${incident.type}</strong> | 
        Severity: <b style="color:${severityColor[incident.severity]}">${incident.severity}</b><br>
        Area: ${incident.area}<br>
        <span class='small'>${incident.details || 'No details provided'}</span><br>
        <em class='small'>Reported by: ${incident.reporter_name || 'Unknown'} - ${new Date(incident.created_at).toLocaleString()}</em>
      `;
      monitorFeed.appendChild(item);

      // Add marker to map if coordinates exist
      if (incident.latitude && incident.longitude && map) {
        const marker = L.marker([incident.latitude, incident.longitude])
          .addTo(map)
          .bindPopup(`<b>${incident.type}</b><br>${incident.area}<br>Severity: ${incident.severity}`);
        markers.push(marker);
      }
    });
  } catch (error) {
    console.error('Failed to load incidents:', error);
    monitorFeed.innerHTML = '<div class="small" style="text-align:center;padding:20px;color:#f44336;">Failed to load incidents</div>';
  }
}

// Load incident statistics
async function loadIncidentStats() {
  try {
    const stats = await apiCall('/incidents/stats');
    
    document.getElementById('statTotal').innerText = stats.total || 0;
    document.getElementById('statReported').innerText = stats.reported || 0;
    document.getElementById('statProgress').innerText = stats.in_progress || 0;
    document.getElementById('statResolved').innerText = stats.resolved || 0;
    document.getElementById('statCritical').innerText = stats.critical || 0;
  } catch (error) {
    console.error('Failed to load stats:', error);
  }
}

// Load active alerts for banner
async function loadActiveAlerts() {
  try {
    const response = await fetch(`${API_BASE}/alerts/active`);
    const alerts = await response.json();
    
    if (alerts.length > 0) {
      const latestAlert = alerts[0];
      alertBanner.style.display = 'flex';
      document.getElementById('alertTitle').innerText = '⚠️ ' + latestAlert.title.toUpperCase();
      document.getElementById('alertText').innerText = latestAlert.message;
    } else {
      alertBanner.style.display = 'none';
    }
  } catch (error) {
    console.error('Failed to load active alerts:', error);
    alertBanner.style.display = 'none';
  }
}

// Load all alerts for alerts page
async function loadAllAlerts() {
  try {
    const alerts = await apiCall('/alerts');
    
    alertsList.innerHTML = '';

    if (alerts.length === 0) {
      alertsList.innerHTML = '<div class="small" style="text-align:center;padding:40px;color:#999;">No alerts available at this time.</div>';
      return;
    }
    
    alerts.forEach(alert => {
      const alertItem = document.createElement('div');
      alertItem.className = `alert-item ${alert.severity === 'critical' ? 'critical' : ''}`;
      
      const severityIcons = {
        'low': 'ℹ️',
        'medium': '⚠️',
        'high': '🚨',
        'critical': '🔴'
      };
      
      const statusBadge = alert.is_active 
        ? '<span style="background:#c8e6c9;color:#2e7d32;padding:4px 8px;border-radius:4px;font-size:11px;font-weight:600;">ACTIVE</span>'
        : '<span style="background:#ffcdd2;color:#c62828;padding:4px 8px;border-radius:4px;font-size:11px;font-weight:600;">INACTIVE</span>';
      
      alertItem.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:start;">
          <h3>${severityIcons[alert.severity] || '⚠️'} ${alert.title}</h3>
          ${statusBadge}
        </div>
        <p style="margin:8px 0;">${alert.message}</p>
        <div class="small" style="margin-top:8px;">
          <strong>Type:</strong> ${alert.alert_type} | 
          <strong>Created by:</strong> ${alert.creator_name || 'System'} | 
          <strong>Date:</strong> ${new Date(alert.created_at).toLocaleString()}
        </div>
      `;
      
      alertsList.appendChild(alertItem);
    });
  } catch (error) {
    console.error('Failed to load all alerts:', error);
    alertsList.innerHTML = '<div class="small" style="text-align:center;padding:40px;color:#f44336;">Failed to load alerts</div>';
  }
}

// Report incident handler
reportForm.addEventListener('submit', async (e) => {
  e.preventDefault();

  try {
    const incidentData = {
      type: document.getElementById('incType').value,
      severity: document.getElementById('incSeverity').value,
      area: document.getElementById('incArea').value,
      details: document.getElementById('incDetails').value,
      latitude: map ? map.getCenter().lat : 0.52,
      longitude: map ? map.getCenter().lng : 35.27
    };

    await apiCall('/incidents', {
      method: 'POST',
      body: JSON.stringify(incidentData)
    });

    alert('✅ Incident reported successfully!');
    reportForm.reset();
    await loadIncidents();
    await loadIncidentStats();
  } catch (error) {
    alert('❌ Failed to report incident: ' + error.message);
  }
});

// Navigation 
document.querySelectorAll('.menu button').forEach(btn => {
  btn.onclick = () => {
    document.querySelectorAll('.menu button').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    
    document.querySelectorAll('.section').forEach(s => s.style.display = 'none');
    document.getElementById(`section-${btn.dataset.section}`).style.display = 'block';
    
    if (btn.dataset.section === 'map') {
      openMap();
    }
  };
});

// Map initialization 
function openMap() {
  if (!map) {
    map = L.map('map').setView([0.52, 35.27], 13);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap contributors'
    }).addTo(map);
    
    // Add sample incident markers
    loadIncidents();
  } else {
    setTimeout(() => map.invalidateSize(), 100);
  }
}

// Map controls
document.getElementById('centerMapBtn').onclick = () => {
  if (map) {
    map.setView([0.52, 35.27], 13);
  }
};

document.getElementById('clearMarkersBtn').onclick = () => {
  if (map) {
    markers.forEach(marker => marker.remove());
    markers = [];
  }
};

// Quick actions
document.getElementById('createAlertBtn').onclick = async () => {
  if (!currentUser || currentUser.role !== 'admin') {
    return alert('⚠️ Only administrators can create alerts');
  }

  const title = prompt('Enter Alert Title:');
  if (!title) return;
  
  const message = prompt('Enter Alert Message:');
  if (!message) return;
  
  const severity = prompt('Enter Severity (low/medium/high/critical):', 'high');

  try {
    await apiCall('/alerts', {
      method: 'POST',
      body: JSON.stringify({
        title,
        message,
        alert_type: 'other',
        severity: severity || 'high'
      })
    });
    
    alert('✅ Alert created successfully!');
    await loadActiveAlerts();
    await loadAllAlerts();
  } catch (error) {
    alert('❌ Failed to create alert: ' + error.message);
  }
};

document.getElementById('reportIncidentBtn').onclick = () => {
  document.querySelector('[data-section="home"]').click();
  window.scrollTo(0, 0);
};

document.getElementById('refreshDataBtn').onclick = async () => {
  try {
    await loadIncidents();
    await loadActiveAlerts();
    await loadAllAlerts();
    await loadIncidentStats();
    alert('✅ Data refreshed successfully!');
  } catch (error) {
    alert('❌ Failed to refresh data');
  }
};

// Check server health
async function checkServerHealth() {
  try {
    const response = await fetch(`${API_BASE}/health`);
    const data = await response.json();
    
    if (data.status === 'OK') {
      document.getElementById('serverStatus').innerText = '✅ Online';
      document.getElementById('serverStatus').style.color = '#00c853';
    }
  } catch (error) {
    document.getElementById('serverStatus').innerText = '❌ Offline';
    document.getElementById('serverStatus').style.color = '#d32f2f';
  }
}

// Update last update time
function updateLastUpdateTime() {
  const now = new Date();
  document.getElementById('lastUpdate').innerText = now.toLocaleTimeString();
}

// Check for existing session on page load
window.onload = () => {
  const storedToken = localStorage.getItem('authToken');
  const storedUser = localStorage.getItem('currentUser');

  if (storedToken && storedUser) {
    authToken = storedToken;
    currentUser = JSON.parse(storedUser);
    
    loginScreen.style.display = 'none';
    mainApp.style.display = 'grid';
    userStatus.innerText = `Logged in as ${currentUser.username}`;
    userRole.innerText = `Role: ${currentUser.role.toUpperCase()}`;

    loadIncidents();
    loadActiveAlerts();
    loadAllAlerts();
    loadIncidentStats();
    checkServerHealth();
  }
  
  // Update time every second
  setInterval(updateLastUpdateTime, 1000);
  updateLastUpdateTime();
};

// Auto-refresh data every 30 seconds
setInterval(async () => {
  if (currentUser) {
    await loadIncidents();
    await loadActiveAlerts();
    await loadIncidentStats();
  }
}, 30000);
