const http = require('http');

async function request(options, postData) {
  return new Promise((resolve, reject) => {
    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          resolve({ status: res.statusCode, data: JSON.parse(data) });
        } catch (e) {
          resolve({ status: res.statusCode, data });
        }
      });
    });

    req.on('error', reject);

    if (postData) {
      req.write(typeof postData === 'string' ? postData : JSON.stringify(postData));
    }
    req.end();
  });
}

async function runTests() {
  console.log('--- Starting PetPal API Tests ---');
  let passed = 0;
  let total = 0;

  async function test(name, fn) {
    total++;
    try {
      await fn();
      console.log(`✓ PASS: ${name}`);
      passed++;
    } catch (err) {
      console.error(`✗ FAIL: ${name}`, err.message);
    }
  }

  // 1. GET /api/stats
  await test('GET /api/stats returns counts', async () => {
    const res = await request({
      hostname: 'localhost',
      port: 3000,
      path: '/api/stats',
      method: 'GET'
    });
    if (res.status !== 200) throw new Error(`Expected 200, got ${res.status}`);
    if (typeof res.data.pets.total !== 'number') throw new Error('Missing pets.total');
    if (typeof res.data.adoptions.total !== 'number') throw new Error('Missing adoptions.total');
  });

  // 2. GET /api/pets
  await test('GET /api/pets returns array of pets', async () => {
    const res = await request({
      hostname: 'localhost',
      port: 3000,
      path: '/api/pets',
      method: 'GET'
    });
    if (res.status !== 200) throw new Error(`Expected 200, got ${res.status}`);
    if (!Array.isArray(res.data) || res.data.length === 0) throw new Error('Expected non-empty pets array');
  });

  // 3. GET /api/pets/1
  await test('GET /api/pets/1 returns Bruno', async () => {
    const res = await request({
      hostname: 'localhost',
      port: 3000,
      path: '/api/pets/1',
      method: 'GET'
    });
    if (res.status !== 200) throw new Error(`Expected 200, got ${res.status}`);
    if (res.data.name !== 'Bruno') throw new Error(`Expected Bruno, got ${res.data.name}`);
  });

  // 4. POST /api/pets (Add new pet)
  let createdPetId = null;
  await test('POST /api/pets adds a new pet', async () => {
    const newPet = {
      name: 'Simba',
      type: 'Dog',
      breed: 'Pug',
      age: '1.5 Years',
      location: 'Madurai'
    };
    const res = await request({
      hostname: 'localhost',
      port: 3000,
      path: '/api/pets',
      method: 'POST',
      headers: { 'Content-Type': 'application/json' }
    }, newPet);

    if (res.status !== 201) throw new Error(`Expected 201, got ${res.status}`);
    if (!res.data.pet || res.data.pet.name !== 'Simba') throw new Error('Pet not created properly');
    createdPetId = res.data.pet.id;
  });

  // 5. POST /api/adoptions (Submit adoption application)
  let createdAppId = null;
  await test('POST /api/adoptions submits application', async () => {
    const appData = {
      name: 'Ananya Sharma',
      email: 'ananya@example.com',
      phone: '+91 99999 88888',
      age: 25,
      home: 'Villa with garden',
      petId: createdPetId
    };
    const res = await request({
      hostname: 'localhost',
      port: 3000,
      path: '/api/adoptions',
      method: 'POST',
      headers: { 'Content-Type': 'application/json' }
    }, appData);

    if (res.status !== 201) throw new Error(`Expected 201, got ${res.status}`);
    if (!res.data.application || res.data.application.status !== 'Pending') throw new Error('Application status not Pending');
    createdAppId = res.data.application.id;
  });

  // 6. PUT /api/adoptions/:id/approve (Approve and update pet status)
  await test('PUT /api/adoptions/:id/approve marks app Approved and pet Adopted', async () => {
    const res = await request({
      hostname: 'localhost',
      port: 3000,
      path: `/api/adoptions/${createdAppId}/approve`,
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' }
    });

    if (res.status !== 200) throw new Error(`Expected 200, got ${res.status}`);
    if (res.data.application.status !== 'Approved') throw new Error('App not approved');
    if (res.data.pet.status !== 'Adopted') throw new Error('Pet status not Adopted');

    // Verify pet status in /api/pets/:id
    const petRes = await request({
      hostname: 'localhost',
      port: 3000,
      path: `/api/pets/${createdPetId}`,
      method: 'GET'
    });
    if (petRes.data.status !== 'Adopted') throw new Error(`Pet status is ${petRes.data.status}, expected Adopted`);
  });

  // 7. Admin Login POST /api/admin/login
  await test('POST /api/admin/login verifies valid admin', async () => {
    const res = await request({
      hostname: 'localhost',
      port: 3000,
      path: '/api/admin/login',
      method: 'POST',
      headers: { 'Content-Type': 'application/json' }
    }, { username: 'admin', password: 'admin123' });

    if (res.status !== 200) throw new Error(`Expected 200, got ${res.status}`);
    if (!res.data.token) throw new Error('No token returned');
  });

  // 8. Clean up created test pet
  await test('DELETE /api/pets/:id deletes test pet', async () => {
    const res = await request({
      hostname: 'localhost',
      port: 3000,
      path: `/api/pets/${createdPetId}`,
      method: 'DELETE'
    });
    if (res.status !== 200) throw new Error(`Expected 200, got ${res.status}`);
  });

  console.log(`\nResults: ${passed}/${total} Tests Passed!`);
  if (passed === total) {
    console.log('🎉 ALL SYSTEM TESTS PASSED SUCCESSFULLY!');
  } else {
    process.exit(1);
  }
}

runTests().catch(console.error);
