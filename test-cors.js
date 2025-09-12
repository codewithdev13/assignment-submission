const axios = require('axios');

async function testBackend() {
  console.log('🧪 Testing backend connectivity and CORS...\n');
  
  try {
    // Test basic connectivity
    console.log('1. Testing basic connectivity...');
    const response = await axios.get('http://localhost:5000/');
    console.log('✅ Backend is running:', response.data.message);
    
    // Test CORS preflight
    console.log('\n2. Testing CORS preflight...');
    const corsResponse = await axios.options('http://localhost:5000/api/auth/login', {
      headers: {
        'Origin': 'http://localhost:3000',
        'Access-Control-Request-Method': 'POST',
        'Access-Control-Request-Headers': 'Content-Type'
      }
    });
    console.log('✅ CORS preflight successful');
    
    // Test actual login endpoint
    console.log('\n3. Testing login endpoint...');
    try {
      await axios.post('http://localhost:5000/api/auth/login', {
        email: 'test@test.com',
        password: 'test123'
      }, {
        headers: {
          'Origin': 'http://localhost:3000',
          'Content-Type': 'application/json'
        }
      });
    } catch (error) {
      if (error.response && error.response.status === 401) {
        console.log('✅ Login endpoint accessible (401 expected for invalid credentials)');
      } else {
        throw error;
      }
    }
    
    console.log('\n🎉 All tests passed! CORS should be working now.');
    
  } catch (error) {
    console.error('❌ Test failed:', error.message);
    if (error.code === 'ECONNREFUSED') {
      console.log('\n💡 Solution: Make sure your backend server is running on port 5000');
      console.log('   Run: cd backend && npm run dev');
    }
  }
}

testBackend();