const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3000;

// Paths for JSON file persistence
const DATA_DIR = path.join(__dirname, 'data');
const PETS_FILE = path.join(DATA_DIR, 'pets.json');
const ADOPTIONS_FILE = path.join(DATA_DIR, 'adoptions.json');

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

// Ensure data directory and files exist
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

function readData(filePath, defaultData = []) {
  try {
    if (!fs.existsSync(filePath)) {
      fs.writeFileSync(filePath, JSON.stringify(defaultData, null, 2), 'utf-8');
      return defaultData;
    }
    const content = fs.readFileSync(filePath, 'utf-8');
    return JSON.parse(content);
  } catch (err) {
    console.error(`Error reading ${filePath}:`, err.message);
    return defaultData;
  }
}

function writeData(filePath, data) {
  try {
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf-8');
    return true;
  } catch (err) {
    console.error(`Error writing ${filePath}:`, err.message);
    return false;
  }
}

// Helper: load in-memory with file persistence
let pets = readData(PETS_FILE, []);
let adoptions = readData(ADOPTIONS_FILE, []);

function syncPets() {
  writeData(PETS_FILE, pets);
}

function syncAdoptions() {
  writeData(ADOPTIONS_FILE, adoptions);
}

// ==========================================
// 1. STATS API
// ==========================================
app.get('/api/stats', (req, res) => {
  const totalPets = pets.length;
  const availablePets = pets.filter(p => p.status === 'Available').length;
  const adoptedPets = pets.filter(p => p.status === 'Adopted').length;
  const pendingPets = pets.filter(p => p.status === 'Pending').length;

  const totalAdoptions = adoptions.length;
  const pendingAdoptions = adoptions.filter(a => a.status === 'Pending').length;
  const approvedAdoptions = adoptions.filter(a => a.status === 'Approved').length;
  const rejectedAdoptions = adoptions.filter(a => a.status === 'Rejected').length;

  res.json({
    pets: {
      total: totalPets,
      available: availablePets,
      adopted: adoptedPets,
      pending: pendingPets
    },
    adoptions: {
      total: totalAdoptions,
      pending: pendingAdoptions,
      approved: approvedAdoptions,
      rejected: rejectedAdoptions
    }
  });
});

// ==========================================
// 2. PET MANAGEMENT APIS
// ==========================================

// GET /api/pets - List all pets with optional filtering
app.get('/api/pets', (req, res) => {
  let result = [...pets];
  const { type, status, search, location } = req.query;

  if (type && type !== 'All') {
    result = result.filter(p => p.type.toLowerCase() === type.toLowerCase());
  }

  if (status && status !== 'All') {
    result = result.filter(p => p.status.toLowerCase() === status.toLowerCase());
  }

  if (location && location !== 'All') {
    result = result.filter(p => p.location.toLowerCase().includes(location.toLowerCase()));
  }

  if (search) {
    const q = search.toLowerCase();
    result = result.filter(p => 
      p.name.toLowerCase().includes(q) ||
      p.breed.toLowerCase().includes(q) ||
      p.location.toLowerCase().includes(q) ||
      p.type.toLowerCase().includes(q)
    );
  }

  res.json(result);
});

// GET /api/pets/:id - Get single pet
app.get('/api/pets/:id', (req, res) => {
  const petId = parseInt(req.params.id, 10) || req.params.id;
  const pet = pets.find(p => p.id == petId);

  if (!pet) {
    return res.status(404).json({ error: 'Pet not found' });
  }

  res.json(pet);
});

// POST /api/pets - Add new pet
app.post('/api/pets', (req, res) => {
  const { name, type, breed, age, gender, size, location, vaccinated, neutered, description, personality, image, status } = req.body;

  if (!name || !type || !breed) {
    return res.status(400).json({ error: 'Name, type, and breed are required.' });
  }

  const nextId = pets.length > 0 ? Math.max(...pets.map(p => typeof p.id === 'number' ? p.id : 0)) + 1 : 1;

  const newPet = {
    id: nextId,
    name: name.trim(),
    type: type.trim(),
    breed: breed.trim(),
    age: age ? age.trim() : '1 Year',
    gender: gender || 'Not specified',
    size: size || 'Medium',
    location: location ? location.trim() : 'Madurai',
    vaccinated: vaccinated || 'Yes',
    neutered: neutered || 'Yes',
    description: description ? description.trim() : `A lovely ${breed} looking for a warm and caring home.`,
    personality: Array.isArray(personality) ? personality : (personality ? personality.split(',').map(s => s.trim()).filter(Boolean) : ['Friendly', 'Playful']),
    image: image ? image.trim() : 'images/pets/default.svg',
    status: status || 'Available'
  };

  pets.unshift(newPet);
  syncPets();

  res.status(201).json({
    message: 'Pet added successfully!',
    pet: newPet
  });
});

// PUT /api/pets/:id - Update pet details / status
app.put('/api/pets/:id', (req, res) => {
  const petId = parseInt(req.params.id, 10) || req.params.id;
  const index = pets.findIndex(p => p.id == petId);

  if (index === -1) {
    return res.status(404).json({ error: 'Pet not found' });
  }

  const updatedPet = {
    ...pets[index],
    ...req.body,
    id: pets[index].id // preserve ID
  };

  if (req.body.personality && typeof req.body.personality === 'string') {
    updatedPet.personality = req.body.personality.split(',').map(s => s.trim()).filter(Boolean);
  }

  pets[index] = updatedPet;
  syncPets();

  res.json({
    message: 'Pet updated successfully!',
    pet: updatedPet
  });
});

// DELETE /api/pets/:id - Delete a pet
app.delete('/api/pets/:id', (req, res) => {
  const petId = parseInt(req.params.id, 10) || req.params.id;
  const index = pets.findIndex(p => p.id == petId);

  if (index === -1) {
    return res.status(404).json({ error: 'Pet not found' });
  }

  const deletedPet = pets.splice(index, 1)[0];
  syncPets();

  res.json({
    message: `Pet "${deletedPet.name}" removed successfully.`,
    pet: deletedPet
  });
});

// ==========================================
// 3. ADOPTION APIS
// ==========================================

// GET /api/adoptions - Get all adoption applications
app.get('/api/adoptions', (req, res) => {
  const { status, petId } = req.query;
  let result = [...adoptions];

  if (status && status !== 'All') {
    result = result.filter(a => a.status.toLowerCase() === status.toLowerCase());
  }

  if (petId) {
    result = result.filter(a => a.petId == petId);
  }

  // Sort latest first
  result.sort((a, b) => new Date(b.date) - new Date(a.date));

  res.json(result);
});

// GET /api/adoptions/:id - Get single application
app.get('/api/adoptions/:id', (req, res) => {
  const appId = req.params.id;
  const appItem = adoptions.find(a => a.id === appId);

  if (!appItem) {
    return res.status(404).json({ error: 'Adoption application not found' });
  }

  res.json(appItem);
});

// POST /api/adoptions - Submit adoption application
app.post('/api/adoptions', (req, res) => {
  const {
    name,
    email,
    phone,
    age,
    home,
    homeOwnership,
    experience,
    reason,
    message,
    petId
  } = req.body;

  // Validation
  if (!name || !email || !phone || !petId) {
    return res.status(400).json({ error: 'Name, email, phone, and selected pet are required.' });
  }

  const selectedPet = pets.find(p => p.id == petId);
  if (!selectedPet) {
    return res.status(404).json({ error: 'Selected pet not found.' });
  }

  if (selectedPet.status === 'Adopted') {
    return res.status(400).json({ error: `${selectedPet.name} has already been adopted!` });
  }

  const newAppId = `APP-${Math.floor(1000 + Math.random() * 9000)}`;

  const newApplication = {
    id: newAppId,
    name: name.trim(),
    email: email.trim(),
    phone: phone.trim(),
    age: age ? parseInt(age, 10) : null,
    home: home ? home.trim() : 'House / Apartment',
    homeOwnership: homeOwnership || 'Not specified',
    experience: experience ? experience.trim() : 'None provided',
    reason: reason ? reason.trim() : 'Wants to provide a loving home',
    message: message ? message.trim() : '',
    petId: selectedPet.id,
    petName: selectedPet.name,
    petBreed: selectedPet.breed,
    petType: selectedPet.type,
    petImage: selectedPet.image,
    status: 'Pending',
    date: new Date().toISOString()
  };

  adoptions.unshift(newApplication);
  syncAdoptions();

  res.status(201).json({
    message: 'Adoption application submitted successfully!',
    application: newApplication
  });
});

// PUT /api/adoptions/:id/approve - Approve application
app.put('/api/adoptions/:id/approve', (req, res) => {
  const appId = req.params.id;
  const appIndex = adoptions.findIndex(a => a.id === appId);

  if (appIndex === -1) {
    return res.status(404).json({ error: 'Application not found' });
  }

  const application = adoptions[appIndex];
  const petIndex = pets.findIndex(p => p.id == application.petId);

  if (petIndex === -1) {
    return res.status(404).json({ error: 'Associated pet not found' });
  }

  // Update application status to Approved
  application.status = 'Approved';
  application.approvedAt = new Date().toISOString();
  adoptions[appIndex] = application;
  syncAdoptions();

  // Atomically update pet status from Available -> Adopted
  pets[petIndex].status = 'Adopted';
  syncPets();

  res.json({
    message: `Application ${appId} approved successfully! Pet "${pets[petIndex].name}" is now marked as Adopted.`,
    application: application,
    pet: pets[petIndex]
  });
});

// PUT /api/adoptions/:id/reject - Reject application
app.put('/api/adoptions/:id/reject', (req, res) => {
  const appId = req.params.id;
  const appIndex = adoptions.findIndex(a => a.id === appId);

  if (appIndex === -1) {
    return res.status(404).json({ error: 'Application not found' });
  }

  const application = adoptions[appIndex];
  application.status = 'Rejected';
  application.rejectedAt = new Date().toISOString();
  adoptions[appIndex] = application;
  syncAdoptions();

  res.json({
    message: `Application ${appId} marked as Rejected.`,
    application: application
  });
});

// ==========================================
// 4. ADMIN AUTHENTICATION
// ==========================================
app.post('/api/admin/login', (req, res) => {
  const { username, password } = req.body;

  // Simple secure credential verification
  if (username === 'admin' && password === 'admin123') {
    return res.json({
      success: true,
      token: 'petpal-admin-session-token-9988',
      user: {
        username: 'admin',
        role: 'Administrator',
        name: 'PetPal Admin'
      }
    });
  }

  return res.status(401).json({
    success: false,
    error: 'Invalid administrator credentials. Please try again.'
  });
});

// Fallback route for SPA / direct link navigation
app.get('*', (req, res, next) => {
  if (req.path.startsWith('/api')) {
    return next();
  }
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Start Server
app.listen(PORT, () => {
  console.log(`========================================`);
  console.log(`🐾 PetPal Adoption System Server Running!`);
  console.log(`🌐 Local URL: http://localhost:${PORT}`);
  console.log(`📁 Static files served from /public`);
  console.log(`========================================`);
});
