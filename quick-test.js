const axios = require('axios');

async function quickTest() {
  try {
    console.log('Testing backend connection...');
    const response = await axios.get('http://localhost:5000');
    console.log('✅ Backend is working:', response.data);
    
    // Test API endpoint
    const apiTest = await axios.get('http://localhost:5000/api/assignments');
    console.log('❌ API test failed - this should require auth');
  } catch (error) {
    if (error.response?.status === 401) {
      console.log('✅ API security working - auth required');
    } else {
      console.log('❌ Error:', error.message);
    }
  }
}

quickTest();