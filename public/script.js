/**
 * 🐾 PETPAL - PET ADOPTION MANAGEMENT SYSTEM
 * Client-Side Application Logic & API Handlers
 */

// ==========================================
// API BASE URL & CONFIG
// ==========================================
const API_BASE = '/api';

// ==========================================
// UTILITY HELPERS & TOAST NOTIFICATIONS
// ==========================================
function showToast(message, type = 'success', duration = 3500) {
  let container = document.getElementById('toast-container');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toast-container';
    container.className = 'toast-container';
    document.body.appendChild(container);
  }

  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  
  let icon = '✓';
  if (type === 'error') icon = '✕';
  if (type === 'info') icon = 'ℹ';

  toast.innerHTML = `
    <span>${icon} ${escapeHtml(message)}</span>
    <button style="background:none; border:none; color:inherit; cursor:pointer; font-size:1.1rem; opacity:0.8;">&times;</button>
  `;

  const closeBtn = toast.querySelector('button');
  closeBtn.onclick = () => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateX(50px)';
    setTimeout(() => toast.remove(), 200);
  };

  container.appendChild(toast);

  setTimeout(() => {
    if (toast.parentElement) {
      toast.style.opacity = '0';
      toast.style.transform = 'translateX(50px)';
      setTimeout(() => toast.remove(), 200);
    }
  }, duration);
}

function escapeHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function getStatusBadge(status) {
  const s = (status || 'Available').toLowerCase();
  if (s === 'available') {
    return `<span class="badge badge-available">● Available</span>`;
  } else if (s === 'adopted') {
    return `<span class="badge badge-adopted">★ Adopted</span>`;
  } else if (s === 'pending') {
    return `<span class="badge badge-pending">⏳ Pending</span>`;
  } else if (s === 'rejected') {
    return `<span class="badge badge-rejected">✕ Rejected</span>`;
  } else if (s === 'approved') {
    return `<span class="badge badge-approved">✓ Approved</span>`;
  }
  return `<span class="badge badge-tag">${escapeHtml(status)}</span>`;
}

function formatDate(dateStr) {
  if (!dateStr) return 'N/A';
  try {
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  } catch (e) {
    return dateStr;
  }
}

// Setup Mobile Nav Toggle
function setupNav() {
  const toggle = document.querySelector('.mobile-toggle');
  const navLinks = document.querySelector('.nav-links');
  if (toggle && navLinks) {
    toggle.addEventListener('click', () => {
      navLinks.classList.toggle('show');
    });
  }
}

// ==========================================
// API CLIENT FUNCTIONS
// ==========================================
async function apiGet(endpoint) {
  const res = await fetch(`${API_BASE}${endpoint}`);
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: 'Request failed' }));
    throw new Error(err.error || `HTTP ${res.status}`);
  }
  return res.json();
}

async function apiPost(endpoint, data) {
  const res = await fetch(`${API_BASE}${endpoint}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(json.error || `HTTP ${res.status}`);
  }
  return json;
}

async function apiPut(endpoint, data = {}) {
  const res = await fetch(`${API_BASE}${endpoint}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(json.error || `HTTP ${res.status}`);
  }
  return json;
}

async function apiDelete(endpoint) {
  const res = await fetch(`${API_BASE}${endpoint}`, {
    method: 'DELETE'
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(json.error || `HTTP ${res.status}`);
  }
  return json;
}

// ==========================================
// PET CARD HTML GENERATOR
// ==========================================
function createPetCardHTML(pet) {
  const isAdopted = pet.status === 'Adopted';
  return `
    <div class="card pet-card">
      <div class="pet-card-image-wrap">
        <img src="${pet.image || 'images/pets/default.svg'}" alt="${escapeHtml(pet.name)}" onerror="this.src='images/pets/default.svg'" loading="lazy">
        <div class="pet-card-status">
          ${getStatusBadge(pet.status)}
        </div>
      </div>
      <div class="pet-card-body">
        <div class="pet-card-header">
          <h3 class="pet-card-title">${escapeHtml(pet.name)}</h3>
          <span class="pet-card-type">${escapeHtml(pet.type)}</span>
        </div>
        <p class="pet-card-breed">${escapeHtml(pet.breed)}</p>

        <div class="pet-card-details">
          <div class="pet-card-detail-item">
            <span>🎂</span>
            <span>Age: <strong>${escapeHtml(pet.age)}</strong></span>
          </div>
          <div class="pet-card-detail-item">
            <span>📍</span>
            <span>Loc: <strong>${escapeHtml(pet.location)}</strong></span>
          </div>
          <div class="pet-card-detail-item">
            <span>⚖️</span>
            <span>Size: <strong>${escapeHtml(pet.size || 'Medium')}</strong></span>
          </div>
          <div class="pet-card-detail-item">
            <span>🩺</span>
            <span>Vac: <strong>${escapeHtml(pet.vaccinated || 'Yes')}</strong></span>
          </div>
        </div>

        <div class="pet-card-footer">
          <a href="pet.html?id=${pet.id}" class="btn btn-primary" style="width: 100%;">
            ${isAdopted ? 'View Pet Story' : 'Meet ' + escapeHtml(pet.name)} →
          </a>
        </div>
      </div>
    </div>
  `;
}

// ==========================================
// 1. HOME PAGE CONTROLLER
// ==========================================
async function initHomePage() {
  const featuredContainer = document.getElementById('featured-pets-grid');
  const statAvailable = document.getElementById('stat-available');
  const statAdopted = document.getElementById('stat-adopted');
  const statTotal = document.getElementById('stat-total');

  try {
    // Load Stats
    const stats = await apiGet('/stats');
    if (statAvailable) statAvailable.textContent = stats.pets.available;
    if (statAdopted) statAdopted.textContent = stats.pets.adopted;
    if (statTotal) statTotal.textContent = stats.pets.total;

    // Load Featured Pets (Available pets first)
    if (featuredContainer) {
      const pets = await apiGet('/pets?status=Available');
      const featured = pets.slice(0, 3);

      if (featured.length === 0) {
        featuredContainer.innerHTML = `
          <div class="empty-state" style="grid-column: 1 / -1;">
            <div class="empty-state-icon">🐾</div>
            <h3>All pets are currently adopted!</h3>
            <p>Check back soon as new companions join PetPal every week.</p>
          </div>
        `;
      } else {
        featuredContainer.innerHTML = featured.map(createPetCardHTML).join('');
      }
    }
  } catch (err) {
    console.error('Error loading home page:', err);
    if (featuredContainer) {
      featuredContainer.innerHTML = `<p style="color: var(--danger);">Failed to load pets. Please refresh.</p>`;
    }
  }
}

// ==========================================
// 2. FIND PETS PAGE CONTROLLER
// ==========================================
async function initFindPetsPage() {
  const petsGrid = document.getElementById('pets-grid');
  const searchInput = document.getElementById('search-input');
  const typeFilter = document.getElementById('type-filter');
  const statusFilter = document.getElementById('status-filter');
  const locationFilter = document.getElementById('location-filter');
  const resetBtn = document.getElementById('reset-filters');
  const resultsCount = document.getElementById('results-count');

  async function loadFilteredPets() {
    if (!petsGrid) return;
    petsGrid.innerHTML = `
      <div style="grid-column: 1 / -1; text-align:center; padding: 3rem;">
        <span class="spinner"></span>
        <p style="margin-top: 0.75rem; color: var(--text-muted);">Finding lovely companions...</p>
      </div>
    `;

    try {
      const params = new URLSearchParams();
      if (searchInput && searchInput.value.trim()) params.append('search', searchInput.value.trim());
      if (typeFilter && typeFilter.value !== 'All') params.append('type', typeFilter.value);
      if (statusFilter && statusFilter.value !== 'All') params.append('status', statusFilter.value);
      if (locationFilter && locationFilter.value !== 'All') params.append('location', locationFilter.value);

      const pets = await apiGet(`/pets?${params.toString()}`);

      if (resultsCount) {
        resultsCount.textContent = `Showing ${pets.length} ${pets.length === 1 ? 'pet' : 'pets'}`;
      }

      if (pets.length === 0) {
        petsGrid.innerHTML = `
          <div class="empty-state" style="grid-column: 1 / -1;">
            <div class="empty-state-icon">🔍</div>
            <h3>No matching pets found</h3>
            <p>Try clearing some filters or searching for a different breed or location.</p>
            <button class="btn btn-secondary" onclick="document.getElementById('reset-filters').click();">Reset Filters</button>
          </div>
        `;
      } else {
        petsGrid.innerHTML = pets.map(createPetCardHTML).join('');
      }
    } catch (err) {
      console.error('Error fetching pets:', err);
      petsGrid.innerHTML = `<p style="color: var(--danger); grid-column: 1 / -1;">Error loading pets: ${escapeHtml(err.message)}</p>`;
    }
  }

  // Event Listeners with Debounce for search
  let debounceTimeout;
  if (searchInput) {
    searchInput.addEventListener('input', () => {
      clearTimeout(debounceTimeout);
      debounceTimeout = setTimeout(loadFilteredPets, 300);
    });
  }

  if (typeFilter) typeFilter.addEventListener('change', loadFilteredPets);
  if (statusFilter) statusFilter.addEventListener('change', loadFilteredPets);
  if (locationFilter) locationFilter.addEventListener('change', loadFilteredPets);

  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      if (searchInput) searchInput.value = '';
      if (typeFilter) typeFilter.value = 'All';
      if (statusFilter) statusFilter.value = 'All';
      if (locationFilter) locationFilter.value = 'All';
      loadFilteredPets();
    });
  }

  // Initial load
  loadFilteredPets();
}

// ==========================================
// 3. PET DETAILS PAGE CONTROLLER
// ==========================================
async function initPetDetailsPage() {
  const container = document.getElementById('pet-details-container');
  if (!container) return;

  const urlParams = new URLSearchParams(window.location.search);
  const petId = urlParams.get('id');

  if (!petId) {
    container.innerHTML = `
      <div class="empty-state">
        <div class="empty-state-icon">❓</div>
        <h3>No pet selected</h3>
        <p>Please select a pet from our Find Pets catalog to view their story.</p>
        <a href="find.html" class="btn btn-primary">Browse Pets</a>
      </div>
    `;
    return;
  }

  try {
    const pet = await apiGet(`/pets/${petId}`);
    const isAdopted = pet.status === 'Adopted';

    const personalityHTML = (pet.personality || ['Friendly', 'Playful'])
      .map(trait => `<span class="badge badge-tag">✨ ${escapeHtml(trait)}</span>`)
      .join('');

    container.innerHTML = `
      <div class="pet-details-layout">
        <div class="pet-gallery">
          <div class="pet-gallery-main">
            <img src="${pet.image || 'images/pets/default.svg'}" alt="${escapeHtml(pet.name)}" onerror="this.src='images/pets/default.svg'">
          </div>
          <div style="margin-top: 1rem; text-align: center;">
            <a href="find.html" class="btn btn-secondary btn-sm">← Back to All Pets</a>
          </div>
        </div>

        <div class="pet-info-content">
          <div class="pet-info-header">
            <div>
              <h1 class="pet-info-title">${escapeHtml(pet.name)}</h1>
              <span class="pet-info-breed">${escapeHtml(pet.breed)} • ${escapeHtml(pet.type)}</span>
            </div>
            <div>
              ${getStatusBadge(pet.status)}
            </div>
          </div>

          <div class="pet-specs-grid">
            <div class="spec-box">
              <span class="spec-label">Age</span>
              <span class="spec-value">${escapeHtml(pet.age)}</span>
            </div>
            <div class="spec-box">
              <span class="spec-label">Gender</span>
              <span class="spec-value">${escapeHtml(pet.gender || 'Not specified')}</span>
            </div>
            <div class="spec-box">
              <span class="spec-label">Location</span>
              <span class="spec-value">${escapeHtml(pet.location)}</span>
            </div>
            <div class="spec-box">
              <span class="spec-label">Size</span>
              <span class="spec-value">${escapeHtml(pet.size || 'Medium')}</span>
            </div>
            <div class="spec-box">
              <span class="spec-label">Vaccinated</span>
              <span class="spec-value">${escapeHtml(pet.vaccinated || 'Yes')}</span>
            </div>
            <div class="spec-box">
              <span class="spec-label">Neutered/Spayed</span>
              <span class="spec-value">${escapeHtml(pet.neutered || 'Yes')}</span>
            </div>
          </div>

          <h3 class="pet-section-heading">About ${escapeHtml(pet.name)}</h3>
          <p class="pet-bio">${escapeHtml(pet.description)}</p>

          <h3 class="pet-section-heading">Personality Traits</h3>
          <div class="personality-tags">
            ${personalityHTML}
          </div>

          <div class="adoption-cta-box">
            <div>
              <h4 style="font-weight: 700; color: var(--text-main); margin-bottom: 0.2rem;">
                ${isAdopted ? 'Happily Adopted!' : `Ready to adopt ${escapeHtml(pet.name)}?`}
              </h4>
              <p style="font-size: 0.88rem; color: var(--text-muted);">
                ${isAdopted ? `${escapeHtml(pet.name)} found their forever family!` : 'Submit an online application and our team will get in touch.'}
              </p>
            </div>
            ${isAdopted ? `
              <button class="btn btn-secondary" disabled>Adopted</button>
            ` : `
              <a href="adoption.html?petId=${pet.id}" class="btn btn-primary btn-lg">Apply for Adoption 🐾</a>
            `}
          </div>
        </div>
      </div>
    `;
  } catch (err) {
    console.error('Error fetching pet details:', err);
    container.innerHTML = `
      <div class="empty-state">
        <div class="empty-state-icon">⚠️</div>
        <h3>Pet Not Found</h3>
        <p>${escapeHtml(err.message)}</p>
        <a href="find.html" class="btn btn-primary">Return to Find Pets</a>
      </div>
    `;
  }
}

// ==========================================
// 4. ADOPTION APPLICATION FORM CONTROLLER
// ==========================================
async function initAdoptionPage() {
  const form = document.getElementById('adoption-form');
  const petSelect = document.getElementById('pet-select');
  const petSummary = document.getElementById('selected-pet-summary');
  const successModal = document.getElementById('success-modal');

  const urlParams = new URLSearchParams(window.location.search);
  const targetPetId = urlParams.get('petId');

  let allPets = [];

  try {
    allPets = await apiGet('/pets');

    // Populate pet select dropdown
    if (petSelect) {
      petSelect.innerHTML = '<option value="">-- Choose a Pet --</option>';
      allPets.forEach(pet => {
        const option = document.createElement('option');
        option.value = pet.id;
        option.textContent = `${pet.name} (${pet.breed} - ${pet.type}) [${pet.status}]`;
        if (pet.status === 'Adopted') {
          option.disabled = true;
          option.textContent += ' - Unavailable';
        }
        petSelect.appendChild(option);
      });

      if (targetPetId) {
        petSelect.value = targetPetId;
        updateSelectedPetSummary(targetPetId);
      }

      petSelect.addEventListener('change', () => {
        updateSelectedPetSummary(petSelect.value);
      });
    }
  } catch (err) {
    console.error('Error loading pets for form:', err);
  }

  function updateSelectedPetSummary(id) {
    if (!petSummary) return;
    const pet = allPets.find(p => p.id == id);
    if (!pet) {
      petSummary.innerHTML = `
        <div style="text-align: center; color: var(--text-muted); padding: 2rem 1rem;">
          <div style="font-size: 2.5rem; margin-bottom: 0.5rem;">🐾</div>
          <p>Please select a pet to see their profile summary here.</p>
        </div>
      `;
      return;
    }

    petSummary.innerHTML = `
      <h3 style="font-size: 1.15rem; font-weight: 700; margin-bottom: 1rem;">Selected Pet</h3>
      <div style="aspect-ratio: 4/3; border-radius: var(--radius-md); overflow: hidden; margin-bottom: 1rem; background: var(--bg-subtle);">
        <img src="${pet.image || 'images/pets/default.svg'}" alt="${escapeHtml(pet.name)}" style="width:100%; height:100%; object-fit:cover;">
      </div>
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom: 0.5rem;">
        <h4 style="font-size: 1.25rem; font-weight: 800;">${escapeHtml(pet.name)}</h4>
        ${getStatusBadge(pet.status)}
      </div>
      <p style="color: var(--primary); font-weight: 600; font-size: 0.9rem; margin-bottom: 0.75rem;">
        ${escapeHtml(pet.breed)} (${escapeHtml(pet.type)})
      </p>
      <div style="font-size: 0.85rem; color: var(--text-muted); display: grid; gap: 0.4rem;">
        <div>📍 Location: <strong>${escapeHtml(pet.location)}</strong></div>
        <div>🎂 Age: <strong>${escapeHtml(pet.age)}</strong></div>
        <div>🩺 Vaccinated: <strong>${escapeHtml(pet.vaccinated || 'Yes')}</strong></div>
      </div>
    `;
  }

  // Handle Form Submission
  if (form) {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const submitBtn = form.querySelector('button[type="submit"]');

      const formData = {
        name: document.getElementById('name').value.trim(),
        email: document.getElementById('email').value.trim(),
        phone: document.getElementById('phone').value.trim(),
        age: document.getElementById('age').value.trim(),
        home: document.getElementById('home').value.trim(),
        homeOwnership: document.getElementById('homeOwnership').value,
        experience: document.getElementById('experience').value.trim(),
        reason: document.getElementById('reason').value.trim(),
        message: document.getElementById('message').value.trim(),
        petId: petSelect.value
      };

      if (!formData.petId) {
        showToast('Please select a pet to adopt.', 'error');
        petSelect.focus();
        return;
      }

      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.innerHTML = `<span class="spinner"></span> Submitting Application...`;
      }

      try {
        const response = await apiPost('/adoptions', formData);
        showToast('Adoption application submitted successfully!', 'success');

        // Show Success Modal
        if (successModal) {
          const idElem = document.getElementById('modal-app-id');
          const petElem = document.getElementById('modal-pet-name');
          if (idElem) idElem.textContent = response.application.id;
          if (petElem) petElem.textContent = response.application.petName;
          successModal.classList.add('open');
        } else {
          alert(`Application submitted successfully! Your Application ID is: ${response.application.id}`);
          window.location.href = 'index.html';
        }

        form.reset();
      } catch (err) {
        console.error('Submission error:', err);
        showToast(err.message, 'error');
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.innerHTML = `Submit Adoption Application 🐾`;
        }
      }
    });
  }
}

// ==========================================
// 5. ADMIN DASHBOARD CONTROLLER
// ==========================================
async function initAdminPage() {
  const loginSection = document.getElementById('admin-login-section');
  const dashboardSection = document.getElementById('admin-dashboard-section');
  const loginForm = document.getElementById('admin-login-form');
  const logoutBtn = document.getElementById('admin-logout-btn');

  // Stats Elements
  const statTotalPets = document.getElementById('admin-stat-total-pets');
  const statAvailablePets = document.getElementById('admin-stat-available-pets');
  const statAdoptedPets = document.getElementById('admin-stat-adopted-pets');
  const statPendingApps = document.getElementById('admin-stat-pending-apps');

  // Tables
  const appsTableBody = document.getElementById('applications-table-body');
  const petsTableBody = document.getElementById('pets-table-body');
  const appStatusFilter = document.getElementById('admin-app-filter');

  // Modals
  const reviewModal = document.getElementById('review-app-modal');
  const addPetModal = document.getElementById('add-pet-modal');
  const addPetForm = document.getElementById('add-pet-form');

  // Check auth state
  function checkAuth() {
    const token = localStorage.getItem('petpal_admin_token');
    if (token) {
      if (loginSection) loginSection.style.display = 'none';
      if (dashboardSection) dashboardSection.style.display = 'block';
      loadAdminData();
    } else {
      if (loginSection) loginSection.style.display = 'block';
      if (dashboardSection) dashboardSection.style.display = 'none';
    }
  }

  // Handle Login
  if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const usernameInput = document.getElementById('admin-username');
      const passwordInput = document.getElementById('admin-password');
      const loginBtn = loginForm.querySelector('button[type="submit"]');

      if (loginBtn) {
        loginBtn.disabled = true;
        loginBtn.innerHTML = `<span class="spinner"></span> Verifying...`;
      }

      try {
        const res = await apiPost('/admin/login', {
          username: usernameInput.value.trim(),
          password: passwordInput.value
        });

        localStorage.setItem('petpal_admin_token', res.token);
        localStorage.setItem('petpal_admin_user', JSON.stringify(res.user));
        showToast('Welcome to PetPal Admin Dashboard!', 'success');
        checkAuth();
      } catch (err) {
        showToast(err.message || 'Invalid username or password', 'error');
      } finally {
        if (loginBtn) {
          loginBtn.disabled = false;
          loginBtn.innerHTML = `Login to Dashboard`;
        }
      }
    });
  }

  // Handle Logout
  if (logoutBtn) {
    logoutBtn.addEventListener('click', () => {
      localStorage.removeItem('petpal_admin_token');
      localStorage.removeItem('petpal_admin_user');
      showToast('Logged out successfully', 'info');
      checkAuth();
    });
  }

  // Tab Switching
  const tabBtns = document.querySelectorAll('.tab-btn');
  tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      tabBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const targetTab = btn.getAttribute('data-tab');
      document.querySelectorAll('.tab-content').forEach(pane => {
        pane.style.display = pane.id === targetTab ? 'block' : 'none';
      });
    });
  });

  // Load All Admin Data
  async function loadAdminData() {
    await Promise.all([loadAdminStats(), loadApplications(), loadAdminPets()]);
  }

  async function loadAdminStats() {
    try {
      const stats = await apiGet('/stats');
      if (statTotalPets) statTotalPets.textContent = stats.pets.total;
      if (statAvailablePets) statAvailablePets.textContent = stats.pets.available;
      if (statAdoptedPets) statAdoptedPets.textContent = stats.pets.adopted;
      if (statPendingApps) statPendingApps.textContent = stats.adoptions.pending;

      const appTabCount = document.getElementById('tab-count-apps');
      const petTabCount = document.getElementById('tab-count-pets');
      if (appTabCount) appTabCount.textContent = stats.adoptions.total;
      if (petTabCount) petTabCount.textContent = stats.pets.total;
    } catch (err) {
      console.error('Stats error:', err);
    }
  }

  // Load Applications
  async function loadApplications() {
    if (!appsTableBody) return;
    appsTableBody.innerHTML = `<tr><td colspan="7" style="text-align:center; padding:2rem;"><span class="spinner"></span></td></tr>`;

    try {
      const filter = appStatusFilter ? appStatusFilter.value : 'All';
      const apps = await apiGet(`/adoptions?status=${filter}`);

      if (apps.length === 0) {
        appsTableBody.innerHTML = `
          <tr>
            <td colspan="7" style="text-align:center; padding: 2.5rem; color: var(--text-muted);">
              No adoption applications found for this filter.
            </td>
          </tr>
        `;
        return;
      }

      appsTableBody.innerHTML = apps.map(app => `
        <tr>
          <td><strong>${escapeHtml(app.id)}</strong></td>
          <td>
            <div style="font-weight:700;">${escapeHtml(app.name)}</div>
            <div style="font-size:0.82rem; color:var(--text-muted);">${escapeHtml(app.email)} | ${escapeHtml(app.phone)}</div>
          </td>
          <td>
            <strong>${escapeHtml(app.petName)}</strong>
            <div style="font-size:0.82rem; color:var(--text-muted);">${escapeHtml(app.petBreed || '')}</div>
          </td>
          <td>${formatDate(app.date)}</td>
          <td>${getStatusBadge(app.status)}</td>
          <td>
            <button class="btn btn-secondary btn-sm" onclick="window.viewAppDetails('${app.id}')">
              👁 View
            </button>
          </td>
          <td>
            <div class="table-actions">
              ${app.status === 'Pending' ? `
                <button class="btn btn-success btn-sm" onclick="window.handleApproveApp('${app.id}')" title="Approve Application">
                  ✓ Approve
                </button>
                <button class="btn btn-danger btn-sm" onclick="window.handleRejectApp('${app.id}')" title="Reject Application">
                  ✕ Reject
                </button>
              ` : `
                <span style="font-size:0.82rem; color:var(--text-muted); font-style:italic;">Completed</span>
              `}
            </div>
          </td>
        </tr>
      `).join('');
    } catch (err) {
      console.error('Applications error:', err);
      appsTableBody.innerHTML = `<tr><td colspan="7" style="color:var(--danger); text-align:center;">Failed to load applications.</td></tr>`;
    }
  }

  if (appStatusFilter) {
    appStatusFilter.addEventListener('change', loadApplications);
  }

  // Load Pets Management Table
  async function loadAdminPets() {
    if (!petsTableBody) return;
    petsTableBody.innerHTML = `<tr><td colspan="7" style="text-align:center; padding:2rem;"><span class="spinner"></span></td></tr>`;

    try {
      const pets = await apiGet('/pets');

      if (pets.length === 0) {
        petsTableBody.innerHTML = `
          <tr>
            <td colspan="7" style="text-align:center; padding:2.5rem; color:var(--text-muted);">
              No pets found. Click "Add New Pet" to list one.
            </td>
          </tr>
        `;
        return;
      }

      petsTableBody.innerHTML = pets.map(pet => `
        <tr>
          <td>
            <img src="${pet.image || 'images/pets/default.svg'}" alt="${escapeHtml(pet.name)}" style="width:44px; height:44px; border-radius:8px; object-fit:cover;">
          </td>
          <td>
            <strong>${escapeHtml(pet.name)}</strong>
            <div style="font-size:0.82rem; color:var(--text-muted);">${escapeHtml(pet.type)} - ${escapeHtml(pet.breed)}</div>
          </td>
          <td>${escapeHtml(pet.age)}</td>
          <td>${escapeHtml(pet.location)}</td>
          <td>${getStatusBadge(pet.status)}</td>
          <td>
            <select class="form-control" style="padding:0.25rem 0.5rem; font-size:0.85rem;" onchange="window.handleUpdatePetStatus('${pet.id}', this.value)">
              <option value="Available" ${pet.status === 'Available' ? 'selected' : ''}>Available</option>
              <option value="Adopted" ${pet.status === 'Adopted' ? 'selected' : ''}>Adopted</option>
              <option value="Pending" ${pet.status === 'Pending' ? 'selected' : ''}>Pending</option>
            </select>
          </td>
          <td>
            <div class="table-actions">
              <a href="pet.html?id=${pet.id}" target="_blank" class="btn btn-secondary btn-sm" title="Preview Public Page">👁</a>
              <button class="btn btn-danger btn-sm" onclick="window.handleDeletePet('${pet.id}', '${escapeHtml(pet.name)}')" title="Delete Pet">🗑</button>
            </div>
          </td>
        </tr>
      `).join('');
    } catch (err) {
      console.error('Pets admin table error:', err);
      petsTableBody.innerHTML = `<tr><td colspan="7" style="color:var(--danger); text-align:center;">Failed to load pets.</td></tr>`;
    }
  }

  // Global Handlers for inline actions
  window.viewAppDetails = async function(appId) {
    try {
      const app = await apiGet(`/adoptions/${appId}`);
      const body = document.getElementById('review-modal-body');
      if (body) {
        body.innerHTML = `
          <div style="display:grid; grid-template-columns: 1fr 1fr; gap:1.25rem; margin-bottom:1.5rem; background:var(--bg-subtle); padding:1.25rem; border-radius:var(--radius-md);">
            <div>
              <span class="spec-label">Application ID</span>
              <strong>${escapeHtml(app.id)}</strong>
            </div>
            <div>
              <span class="spec-label">Date Submitted</span>
              <strong>${formatDate(app.date)}</strong>
            </div>
            <div>
              <span class="spec-label">Applicant Name</span>
              <strong>${escapeHtml(app.name)}</strong> (Age: ${app.age || 'N/A'})
            </div>
            <div>
              <span class="spec-label">Contact</span>
              <strong>${escapeHtml(app.phone)}</strong><br>
              <span style="font-size:0.85rem; color:var(--text-muted);">${escapeHtml(app.email)}</span>
            </div>
            <div>
              <span class="spec-label">Target Pet</span>
              <strong>${escapeHtml(app.petName)} (${escapeHtml(app.petBreed || 'Pet')})</strong>
            </div>
            <div>
              <span class="spec-label">Current Status</span>
              ${getStatusBadge(app.status)}
            </div>
          </div>

          <div style="margin-bottom:1rem;">
            <h4 style="font-size:0.95rem; font-weight:700; margin-bottom:0.25rem;">🏠 Home & Living Environment</h4>
            <p style="background:var(--bg-main); padding:0.75rem; border-radius:var(--radius-sm); border:1px solid var(--border); font-size:0.9rem;">
              <strong>Home Type:</strong> ${escapeHtml(app.home)}<br>
              <strong>Ownership:</strong> ${escapeHtml(app.homeOwnership || 'Not specified')}
            </p>
          </div>

          <div style="margin-bottom:1rem;">
            <h4 style="font-size:0.95rem; font-weight:700; margin-bottom:0.25rem;">🐾 Previous Pet Experience</h4>
            <p style="background:var(--bg-main); padding:0.75rem; border-radius:var(--radius-sm); border:1px solid var(--border); font-size:0.9rem;">
              ${escapeHtml(app.experience || 'None reported')}
            </p>
          </div>

          <div style="margin-bottom:1rem;">
            <h4 style="font-size:0.95rem; font-weight:700; margin-bottom:0.25rem;">❤️ Reason for Adoption</h4>
            <p style="background:var(--bg-main); padding:0.75rem; border-radius:var(--radius-sm); border:1px solid var(--border); font-size:0.9rem;">
              ${escapeHtml(app.reason || 'Not specified')}
            </p>
          </div>

          <div>
            <h4 style="font-size:0.95rem; font-weight:700; margin-bottom:0.25rem;">💬 Additional Applicant Notes</h4>
            <p style="background:var(--bg-main); padding:0.75rem; border-radius:var(--radius-sm); border:1px solid var(--border); font-size:0.9rem;">
              ${escapeHtml(app.message || 'No additional note provided.')}
            </p>
          </div>
        `;
      }

      // Update action buttons in modal footer
      const modalFooter = document.getElementById('review-modal-footer');
      if (modalFooter) {
        if (app.status === 'Pending') {
          modalFooter.innerHTML = `
            <button class="btn btn-secondary" onclick="document.getElementById('review-app-modal').classList.remove('open')">Close</button>
            <button class="btn btn-danger" onclick="window.handleRejectApp('${app.id}'); document.getElementById('review-app-modal').classList.remove('open');">✕ Reject</button>
            <button class="btn btn-success" onclick="window.handleApproveApp('${app.id}'); document.getElementById('review-app-modal').classList.remove('open');">✓ Approve Adoption</button>
          `;
        } else {
          modalFooter.innerHTML = `
            <button class="btn btn-secondary" onclick="document.getElementById('review-app-modal').classList.remove('open')">Close</button>
          `;
        }
      }

      if (reviewModal) reviewModal.classList.add('open');
    } catch (err) {
      showToast('Could not load application details', 'error');
    }
  };

  window.handleApproveApp = async function(appId) {
    if (!confirm(`Are you sure you want to APPROVE application ${appId}?\nThis will automatically mark the pet as ADOPTED.`)) {
      return;
    }

    try {
      const res = await apiPut(`/adoptions/${appId}/approve`);
      showToast(res.message, 'success');
      loadAdminData();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  window.handleRejectApp = async function(appId) {
    if (!confirm(`Are you sure you want to REJECT application ${appId}?`)) {
      return;
    }

    try {
      const res = await apiPut(`/adoptions/${appId}/reject`);
      showToast(res.message, 'info');
      loadAdminData();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  window.handleUpdatePetStatus = async function(petId, newStatus) {
    try {
      const res = await apiPut(`/pets/${petId}`, { status: newStatus });
      showToast(`Updated status to "${newStatus}"`, 'success');
      loadAdminStats();
    } catch (err) {
      showToast(err.message, 'error');
      loadAdminPets();
    }
  };

  window.handleDeletePet = async function(petId, petName) {
    if (!confirm(`Are you sure you want to DELETE pet "${petName}" (ID: ${petId}) from the system?`)) {
      return;
    }

    try {
      const res = await apiDelete(`/pets/${petId}`);
      showToast(res.message, 'success');
      loadAdminData();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  // Add Pet Form Handler
  if (addPetForm) {
    addPetForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const submitBtn = addPetForm.querySelector('button[type="submit"]');

      const newPetData = {
        name: document.getElementById('new-pet-name').value.trim(),
        type: document.getElementById('new-pet-type').value,
        breed: document.getElementById('new-pet-breed').value.trim(),
        age: document.getElementById('new-pet-age').value.trim(),
        gender: document.getElementById('new-pet-gender').value,
        size: document.getElementById('new-pet-size').value,
        location: document.getElementById('new-pet-location').value.trim(),
        vaccinated: document.getElementById('new-pet-vaccinated').value,
        neutered: document.getElementById('new-pet-neutered').value,
        personality: document.getElementById('new-pet-personality').value.trim(),
        image: document.getElementById('new-pet-image').value.trim() || 'images/pets/default.svg',
        description: document.getElementById('new-pet-description').value.trim()
      };

      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.innerHTML = `<span class="spinner"></span> Adding Pet...`;
      }

      try {
        const res = await apiPost('/pets', newPetData);
        showToast(res.message, 'success');
        addPetForm.reset();
        if (addPetModal) addPetModal.classList.remove('open');
        loadAdminData();
      } catch (err) {
        showToast(err.message, 'error');
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.innerHTML = `Save Pet Listing`;
        }
      }
    });
  }

  // Initial Auth Check
  checkAuth();
}

// ==========================================
// GLOBAL INITIALIZER (Runs on DOMContentLoaded)
// ==========================================
document.addEventListener('DOMContentLoaded', () => {
  setupNav();

  // Detect and initialize active page
  if (document.getElementById('home-page-marker')) {
    initHomePage();
  } else if (document.getElementById('find-page-marker')) {
    initFindPetsPage();
  } else if (document.getElementById('pet-page-marker')) {
    initPetDetailsPage();
  } else if (document.getElementById('adoption-page-marker')) {
    initAdoptionPage();
  } else if (document.getElementById('admin-page-marker')) {
    initAdminPage();
  }
});
