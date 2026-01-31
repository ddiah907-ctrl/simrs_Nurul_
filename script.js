// Data Management
const DATA = {
    users: [
        { id: 1, username: 'admin', password: 'admin123', name: 'Administrator', role: 'admin', email: 'admin@hospital.com' },
        { id: 2, username: 'dr.john', password: 'doc123', name: 'Dr. John Smith', role: 'doctor', email: 'john@hospital.com', specialization: 'Kardiologi' },
        { id: 3, username: 'rekammedis1', password: 'rm123', name: 'Sarah Johnson', role: 'medical_records', email: 'sarah@hospital.com' }
    ],
    patients: [
        { id: 1, name: 'Ahmad Wijaya', dob: '1985-05-15', gender: 'Laki-laki', address: 'Jl. Merdeka No. 10, Jakarta', phone: '081234567890', bloodType: 'O+' },
        { id: 2, name: 'Siti Nurhaliza', dob: '1990-08-22', gender: 'Perempuan', address: 'Jl. Sudirman No. 45, Bandung', phone: '082345678901', bloodType: 'A+' }
    ],
    medicalRecords: [
        { id: 1, patientId: 1, doctorId: 2, date: '2026-01-28', diagnosis: 'Hipertensi Stage 1', treatment: 'Amlodipine 5mg 1x1', notes: 'Kontrol rutin setiap bulan' }
    ]
};

const PERMISSIONS = {
    admin: { users: ['create', 'read', 'update', 'delete'], patients: ['create', 'read', 'update', 'delete'], medicalRecords: ['read'] },
    doctor: { patients: ['read'], medicalRecords: ['create', 'read', 'update'] },
    medical_records: { patients: ['create', 'read', 'update', 'delete'], medicalRecords: ['create', 'read', 'update'] }
};

let currentUser = null;
let editingItem = null;

// Helper Functions
function hasPermission(resource, action) {
    if (!currentUser) return false;
    return PERMISSIONS[currentUser.role]?.[resource]?.includes(action) || false;
}

function getRoleLabel(role) {
    const labels = {
        admin: 'Administrator',
        doctor: 'Dokter',
        medical_records: 'Petugas Rekam Medis'
    };
    return labels[role] || role;
}

function getInitials(name) {
    return name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
}

// Login
document.getElementById('loginForm').addEventListener('submit', function(e) {
    e.preventDefault();
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    
    const user = DATA.users.find(u => u.username === username && u.password === password);
    
    if (user) {
        currentUser = user;
        document.getElementById('loginScreen').style.display = 'none';
        document.getElementById('mainDashboard').style.display = 'flex';
        initDashboard();
    } else {
        alert('Username atau password salah!');
    }
});

// Logout
document.getElementById('btnLogout').addEventListener('click', function() {
    if (confirm('Yakin ingin keluar?')) {
        currentUser = null;
        document.getElementById('mainDashboard').style.display = 'none';
        document.getElementById('loginScreen').style.display = 'flex';
        document.getElementById('username').value = '';
        document.getElementById('password').value = '';
    }
});

// Sidebar Toggle
document.getElementById('toggleSidebar').addEventListener('click', function() {
    document.getElementById('sidebar').classList.toggle('collapsed');
});

// Navigation
document.querySelectorAll('.nav-item').forEach(item => {
    item.addEventListener('click', function() {
        const page = this.dataset.page;
        
        // Update active nav
        document.querySelectorAll('.nav-item').forEach(nav => nav.classList.remove('active'));
        this.classList.add('active');
        
        // Show page
        document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
        document.getElementById(page + 'Page').classList.add('active');
        
        // Render content
        if (page === 'dashboard') renderDashboard();
        else if (page === 'users') renderUsers();
        else if (page === 'patients') renderPatients();
        else if (page === 'records') renderRecords();
    });
});

// Initialize Dashboard
function initDashboard() {
    // Update user info
    document.querySelector('.user-name').textContent = currentUser.name;
    document.querySelector('.user-role').textContent = getRoleLabel(currentUser.role);
    document.querySelector('.user-avatar').textContent = getInitials(currentUser.name);
    
    // Show/hide users nav based on permission
    if (!hasPermission('users', 'read')) {
        document.getElementById('navUsers').style.display = 'none';
    }
    
    renderDashboard();
}

// Render Dashboard
function renderDashboard() {
    // Update stats
    document.getElementById('totalPatients').textContent = DATA.patients.length;
    document.getElementById('totalRecords').textContent = DATA.medicalRecords.length;
    document.getElementById('totalUsers').textContent = DATA.users.length;
    
    // Show/hide users stat
    if (!hasPermission('users', 'read')) {
        document.getElementById('usersStat').style.display = 'none';
    }
    
    // Update welcome
    document.getElementById('welcomeName').textContent = currentUser.name;
    document.getElementById('welcomeRole').textContent = getRoleLabel(currentUser.role);
    
    // Action buttons
    const actionsDiv = document.getElementById('dashboardActions');
    actionsDiv.innerHTML = '';
    
    if (hasPermission('patients', 'create')) {
        actionsDiv.innerHTML += `
            <button class="btn btn-primary" onclick="openModal('patient')">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M12 5v14M5 12h14"/>
                </svg>
                Tambah Pasien
            </button>
        `;
    }
    
    if (hasPermission('medicalRecords', 'create')) {
        actionsDiv.innerHTML += `
            <button class="btn btn-secondary" onclick="openModal('record')">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M12 5v14M5 12h14"/>
                </svg>
                Buat Rekam Medis
            </button>
        `;
    }
    
    // Recent records
    renderRecentRecords();
}

function renderRecentRecords() {
    const container = document.getElementById('recentRecordsList');
    const recent = DATA.medicalRecords.slice(-5).reverse();
    
    if (recent.length === 0) {
        container.innerHTML = '<p style="text-align: center; color: var(--text-muted);">Belum ada rekam medis</p>';
        return;
    }
    
    container.innerHTML = recent.map(record => {
        const patient = DATA.patients.find(p => p.id === record.patientId);
        const doctor = DATA.users.find(u => u.id === record.doctorId);
        
        return `
            <div class="record-card">
                <div class="record-header">
                    <div class="record-patient">
                        <div class="record-avatar">${patient ? getInitials(patient.name) : 'P'}</div>
                        <div class="record-patient-info">
                            <h4>${patient?.name || 'Unknown'}</h4>
                            <p>Rekam Medis #${record.id}</p>
                        </div>
                    </div>
                    <div class="record-date">${record.date}</div>
                </div>
                <div class="record-grid">
                    <div class="record-field">
                        <h5>Dokter Pemeriksa</h5>
                        <p>${doctor?.name || 'Unknown'}</p>
                    </div>
                    <div class="record-field">
                        <h5>Diagnosis</h5>
                        <p>${record.diagnosis}</p>
                    </div>
                </div>
                <div class="record-field">
                    <h5>Tindakan/Pengobatan</h5>
                    <p>${record.treatment}</p>
                </div>
                ${record.notes ? `
                    <div class="record-field">
                        <h5>Catatan</h5>
                        <p>${record.notes}</p>
                    </div>
                ` : ''}
            </div>
        `;
    }).join('');
}

// Render Users
function renderUsers() {
    if (!hasPermission('users', 'read')) {
        document.getElementById('usersList').innerHTML = `
            <div style="text-align: center; padding: 60px 20px;">
                <svg viewBox="0 0 24 24" fill="none" stroke="#dc2626" stroke-width="2" style="width: 64px; height: 64px; margin: 0 auto 16px;">
                    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
                </svg>
                <h3 style="color: #dc2626; margin-bottom: 8px;">Akses Ditolak</h3>
                <p style="color: var(--text-muted);">Anda tidak memiliki izin untuk mengakses halaman ini.</p>
            </div>
        `;
        return;
    }
    
    const searchTerm = document.getElementById('searchUsers')?.value.toLowerCase() || '';
    const filtered = DATA.users.filter(u => 
        u.name.toLowerCase().includes(searchTerm) || 
        u.username.toLowerCase().includes(searchTerm)
    );
    
    document.getElementById('usersList').innerHTML = `
        <table>
            <thead>
                <tr>
                    <th>Nama</th>
                    <th>Username</th>
                    <th>Email</th>
                    <th>Role</th>
                    <th>Aksi</th>
                </tr>
            </thead>
            <tbody>
                ${filtered.map(user => `
                    <tr>
                        <td>
                            <div class="user-cell">
                                <div class="table-avatar">${getInitials(user.name)}</div>
                                <span>${user.name}</span>
                            </div>
                        </td>
                        <td>${user.username}</td>
                        <td>${user.email}</td>
                        <td>
                            <span class="table-badge badge-${user.role === 'admin' ? 'admin' : user.role === 'doctor' ? 'doctor' : 'staff'}">
                                ${getRoleLabel(user.role)}
                            </span>
                        </td>
                        <td>
                            <div class="action-btns">
                                ${hasPermission('users', 'update') ? `
                                    <button class="btn-icon btn-edit" onclick="editUser(${user.id})">
                                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                            <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                                            <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
                                        </svg>
                                    </button>
                                ` : ''}
                                ${hasPermission('users', 'delete') && user.id !== currentUser.id ? `
                                    <button class="btn-icon btn-delete" onclick="deleteUser(${user.id})">
                                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                            <path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
                                        </svg>
                                    </button>
                                ` : ''}
                            </div>
                        </td>
                    </tr>
                `).join('')}
            </tbody>
        </table>
    `;
}

// Search Users
document.addEventListener('DOMContentLoaded', function() {
    const searchUsers = document.getElementById('searchUsers');
    if (searchUsers) {
        searchUsers.addEventListener('input', renderUsers);
    }
});

// Render Patients
function renderPatients() {
    const searchTerm = document.getElementById('searchPatients')?.value.toLowerCase() || '';
    const filtered = DATA.patients.filter(p => 
        p.name.toLowerCase().includes(searchTerm) || 
        p.phone.includes(searchTerm)
    );
    
    document.getElementById('patientsList').innerHTML = filtered.map(patient => `
        <div class="patient-card">
            <div class="patient-header">
                <div class="patient-avatar">${getInitials(patient.name)}</div>
                <div class="patient-info">
                    <h3>${patient.name}</h3>
                    <p>${patient.gender}</p>
                </div>
            </div>
            <div class="patient-details">
                <div class="detail-row">
                    <strong>Lahir:</strong>
                    <span>${patient.dob}</span>
                </div>
                <div class="detail-row">
                    <strong>Telepon:</strong>
                    <span>${patient.phone}</span>
                </div>
                <div class="detail-row">
                    <strong>Gol. Darah:</strong>
                    <span>${patient.bloodType}</span>
                </div>
                <div class="detail-row">
                    <strong>Alamat:</strong>
                    <span>${patient.address}</span>
                </div>
            </div>
            <div class="patient-actions">
                ${hasPermission('patients', 'update') ? `
                    <button class="btn btn-sm btn-secondary" onclick="editPatient(${patient.id})" style="flex: 1;">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                            <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
                        </svg>
                        Edit
                    </button>
                ` : ''}
                ${hasPermission('patients', 'delete') ? `
                    <button class="btn btn-sm btn-danger" onclick="deletePatient(${patient.id})" style="flex: 1;">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
                        </svg>
                        Hapus
                    </button>
                ` : ''}
            </div>
        </div>
    `).join('');
}

// Search Patients
document.addEventListener('DOMContentLoaded', function() {
    const searchPatients = document.getElementById('searchPatients');
    if (searchPatients) {
        searchPatients.addEventListener('input', renderPatients);
    }
});

// Render Records
function renderRecords() {
    document.getElementById('recordsList').innerHTML = DATA.medicalRecords.map(record => {
        const patient = DATA.patients.find(p => p.id === record.patientId);
        const doctor = DATA.users.find(u => u.id === record.doctorId);
        
        return `
            <div class="record-card">
                <div class="record-header">
                    <div class="record-patient">
                        <div class="record-avatar">${patient ? getInitials(patient.name) : 'P'}</div>
                        <div class="record-patient-info">
                            <h4>${patient?.name || 'Unknown'}</h4>
                            <p>Rekam Medis #${record.id}</p>
                        </div>
                    </div>
                    <div class="record-date">${record.date}</div>
                </div>
                <div class="record-grid">
                    <div class="record-field">
                        <h5>Dokter Pemeriksa</h5>
                        <p>${doctor?.name || 'Unknown'}</p>
                    </div>
                    <div class="record-field">
                        <h5>Diagnosis</h5>
                        <p>${record.diagnosis}</p>
                    </div>
                </div>
                <div class="record-field">
                    <h5>Tindakan/Pengobatan</h5>
                    <p>${record.treatment}</p>
                </div>
                ${record.notes ? `
                    <div class="record-field">
                        <h5>Catatan</h5>
                        <p>${record.notes}</p>
                    </div>
                ` : ''}
                <div class="record-actions">
                    ${hasPermission('medicalRecords', 'update') ? `
                        <button class="btn btn-sm btn-secondary" onclick="editRecord(${record.id})">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                                <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
                            </svg>
                            Edit
                        </button>
                    ` : ''}
                </div>
            </div>
        `;
    }).join('');
}

// Modal Functions
function openModal(type, item = null) {
    editingItem = item;
    const modal = document.getElementById('modal');
    const title = document.getElementById('modalTitle');
    const body = document.getElementById('modalBody');
    
    if (type === 'user') {
        title.textContent = item ? 'Edit Pengguna' : 'Tambah Pengguna';
        body.innerHTML = `
            <form class="modal-form" onsubmit="saveUser(event)">
                <div class="form-group">
                    <label>Nama Lengkap</label>
                    <input type="text" id="userName" value="${item?.name || ''}" required>
                </div>
                <div class="form-group">
                    <label>Username</label>
                    <input type="text" id="userUsername" value="${item?.username || ''}" required>
                </div>
                <div class="form-group">
                    <label>Email</label>
                    <input type="email" id="userEmail" value="${item?.email || ''}" required>
                </div>
                <div class="form-group">
                    <label>Password</label>
                    <input type="password" id="userPassword" ${!item ? 'required' : ''} placeholder="${item ? 'Kosongkan jika tidak ingin mengubah' : ''}">
                </div>
                <div class="form-group">
                    <label>Role</label>
                    <select id="userRole" required>
                        <option value="admin" ${item?.role === 'admin' ? 'selected' : ''}>Administrator</option>
                        <option value="doctor" ${item?.role === 'doctor' ? 'selected' : ''}>Dokter</option>
                        <option value="medical_records" ${item?.role === 'medical_records' ? 'selected' : ''}>Petugas Rekam Medis</option>
                    </select>
                </div>
                <div class="form-group" id="specializationGroup" style="${item?.role === 'doctor' || !item ? 'display: block' : 'display: none'}">
                    <label>Spesialisasi</label>
                    <input type="text" id="userSpecialization" value="${item?.specialization || ''}" placeholder="Contoh: Kardiologi">
                </div>
                <div class="modal-actions">
                    <button type="button" class="btn btn-cancel" onclick="closeModal()">Batal</button>
                    <button type="submit" class="btn btn-primary">Simpan</button>
                </div>
            </form>
        `;
        
        document.getElementById('userRole').addEventListener('change', function() {
            document.getElementById('specializationGroup').style.display = 
                this.value === 'doctor' ? 'block' : 'none';
        });
        
    } else if (type === 'patient') {
        title.textContent = item ? 'Edit Pasien' : 'Tambah Pasien';
        body.innerHTML = `
            <form class="modal-form" onsubmit="savePatient(event)">
                <div class="form-group">
                    <label>Nama Lengkap</label>
                    <input type="text" id="patientName" value="${item?.name || ''}" required>
                </div>
                <div class="form-row">
                    <div class="form-group">
                        <label>Tanggal Lahir</label>
                        <input type="date" id="patientDob" value="${item?.dob || ''}" required>
                    </div>
                    <div class="form-group">
                        <label>Jenis Kelamin</label>
                        <select id="patientGender" required>
                            <option value="Laki-laki" ${item?.gender === 'Laki-laki' ? 'selected' : ''}>Laki-laki</option>
                            <option value="Perempuan" ${item?.gender === 'Perempuan' ? 'selected' : ''}>Perempuan</option>
                        </select>
                    </div>
                </div>
                <div class="form-row">
                    <div class="form-group">
                        <label>Telepon</label>
                        <input type="tel" id="patientPhone" value="${item?.phone || ''}" required>
                    </div>
                    <div class="form-group">
                        <label>Golongan Darah</label>
                        <select id="patientBloodType" required>
                            <option value="">Pilih</option>
                            <option value="A+" ${item?.bloodType === 'A+' ? 'selected' : ''}>A+</option>
                            <option value="A-" ${item?.bloodType === 'A-' ? 'selected' : ''}>A-</option>
                            <option value="B+" ${item?.bloodType === 'B+' ? 'selected' : ''}>B+</option>
                            <option value="B-" ${item?.bloodType === 'B-' ? 'selected' : ''}>B-</option>
                            <option value="AB+" ${item?.bloodType === 'AB+' ? 'selected' : ''}>AB+</option>
                            <option value="AB-" ${item?.bloodType === 'AB-' ? 'selected' : ''}>AB-</option>
                            <option value="O+" ${item?.bloodType === 'O+' ? 'selected' : ''}>O+</option>
                            <option value="O-" ${item?.bloodType === 'O-' ? 'selected' : ''}>O-</option>
                        </select>
                    </div>
                </div>
                <div class="form-group">
                    <label>Alamat</label>
                    <textarea id="patientAddress" required>${item?.address || ''}</textarea>
                </div>
                <div class="modal-actions">
                    <button type="button" class="btn btn-cancel" onclick="closeModal()">Batal</button>
                    <button type="submit" class="btn btn-primary">Simpan</button>
                </div>
            </form>
        `;
        
    } else if (type === 'record') {
        title.textContent = item ? 'Edit Rekam Medis' : 'Tambah Rekam Medis';
        const today = new Date().toISOString().split('T')[0];
        body.innerHTML = `
            <form class="modal-form" onsubmit="saveRecord(event)">
                <div class="form-group">
                    <label>Pasien</label>
                    <select id="recordPatient" required>
                        <option value="">Pilih Pasien</option>
                        ${DATA.patients.map(p => `
                            <option value="${p.id}" ${item?.patientId === p.id ? 'selected' : ''}>${p.name}</option>
                        `).join('')}
                    </select>
                </div>
                <div class="form-group">
                    <label>Tanggal Pemeriksaan</label>
                    <input type="date" id="recordDate" value="${item?.date || today}" required>
                </div>
                <div class="form-group">
                    <label>Diagnosis</label>
                    <textarea id="recordDiagnosis" required>${item?.diagnosis || ''}</textarea>
                </div>
                <div class="form-group">
                    <label>Tindakan/Pengobatan</label>
                    <textarea id="recordTreatment" required>${item?.treatment || ''}</textarea>
                </div>
                <div class="form-group">
                    <label>Catatan (Opsional)</label>
                    <textarea id="recordNotes">${item?.notes || ''}</textarea>
                </div>
                <div class="modal-actions">
                    <button type="button" class="btn btn-cancel" onclick="closeModal()">Batal</button>
                    <button type="submit" class="btn btn-primary">Simpan</button>
                </div>
            </form>
        `;
    }
    
    modal.classList.add('active');
}

function closeModal() {
    document.getElementById('modal').classList.remove('active');
    editingItem = null;
}

// Save Functions
function saveUser(event) {
    event.preventDefault();
    
    const user = {
        name: document.getElementById('userName').value,
        username: document.getElementById('userUsername').value,
        email: document.getElementById('userEmail').value,
        role: document.getElementById('userRole').value,
        specialization: document.getElementById('userSpecialization').value
    };
    
    const password = document.getElementById('userPassword').value;
    if (password) user.password = password;
    
    if (editingItem) {
        const index = DATA.users.findIndex(u => u.id === editingItem.id);
        DATA.users[index] = { ...DATA.users[index], ...user };
    } else {
        user.id = Date.now();
        user.password = password;
        DATA.users.push(user);
    }
    
    closeModal();
    renderUsers();
    renderDashboard();
}

function savePatient(event) {
    event.preventDefault();
    
    const patient = {
        name: document.getElementById('patientName').value,
        dob: document.getElementById('patientDob').value,
        gender: document.getElementById('patientGender').value,
        phone: document.getElementById('patientPhone').value,
        bloodType: document.getElementById('patientBloodType').value,
        address: document.getElementById('patientAddress').value
    };
    
    if (editingItem) {
        const index = DATA.patients.findIndex(p => p.id === editingItem.id);
        DATA.patients[index] = { ...DATA.patients[index], ...patient };
    } else {
        patient.id = Date.now();
        DATA.patients.push(patient);
    }
    
    closeModal();
    renderPatients();
    renderDashboard();
}

function saveRecord(event) {
    event.preventDefault();
    
    const record = {
        patientId: parseInt(document.getElementById('recordPatient').value),
        doctorId: currentUser.id,
        date: document.getElementById('recordDate').value,
        diagnosis: document.getElementById('recordDiagnosis').value,
        treatment: document.getElementById('recordTreatment').value,
        notes: document.getElementById('recordNotes').value
    };
    
    if (editingItem) {
        const index = DATA.medicalRecords.findIndex(r => r.id === editingItem.id);
        DATA.medicalRecords[index] = { ...DATA.medicalRecords[index], ...record };
    } else {
        record.id = Date.now();
        DATA.medicalRecords.push(record);
    }
    
    closeModal();
    renderRecords();
    renderDashboard();
}

// Edit Functions
function editUser(id) {
    const user = DATA.users.find(u => u.id === id);
    openModal('user', user);
}

function editPatient(id) {
    const patient = DATA.patients.find(p => p.id === id);
    openModal('patient', patient);
}

function editRecord(id) {
    const record = DATA.medicalRecords.find(r => r.id === id);
    openModal('record', record);
}

// Delete Functions
function deleteUser(id) {
    if (confirm('Yakin ingin menghapus user ini?')) {
        DATA.users = DATA.users.filter(u => u.id !== id);
        renderUsers();
        renderDashboard();
    }
}

function deletePatient(id) {
    if (confirm('Yakin ingin menghapus data pasien ini?')) {
        DATA.patients = DATA.patients.filter(p => p.id !== id);
        renderPatients();
        renderDashboard();
    }
}

// Close modal when clicking outside
document.getElementById('modal').addEventListener('click', function(e) {
    if (e.target === this) {
        closeModal();
    }
});