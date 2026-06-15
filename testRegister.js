const axios = require('axios');
(async () => {
  try {
    const response = await axios.post('http://localhost:5000/api/v1/auth/register', {
      name: 'Test User',
      email: 'testuser@example.com',
      password: 'password123',
      phone: '1234567890',
      hostelName: 'Ramanujan Hall',
      role: 'student',
      roomNumber: '101'
    }, {
      headers: { 'Content-Type': 'application/json' }
    });
    console.log('Success:', JSON.stringify(response.data, null, 2));
  } catch (err) {
    if (err.response) {
      console.error('Error response:', JSON.stringify(err.response.data, null, 2));
    } else {
      console.error('Error:', err.message);
    }
  }
})();
