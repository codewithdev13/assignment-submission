const axios = require('axios');

const API_BASE = 'http://localhost:5000/api';

async function testBackend() {
  console.log('🧪 Testing Backend API...\n');

  try {
    // Test 1: Check if server is running
    console.log('1. Testing server connection...');
    const healthCheck = await axios.get('http://localhost:5000');
    console.log('✅ Server is running:', healthCheck.data.message);

    // Test 2: Register a test admin user
    console.log('\n2. Testing user registration...');
    const adminData = {
      name: 'Test Admin',
      email: 'admin@test.com',
      password: 'password123',
      role: 'admin'
    };

    try {
      const registerResponse = await axios.post(`${API_BASE}/auth/register`, adminData);
      console.log('✅ Admin user registered successfully');
      console.log('Token:', registerResponse.data.token ? 'Generated' : 'Missing');
    } catch (error) {
      if (error.response?.data?.message?.includes('already exists')) {
        console.log('ℹ️  Admin user already exists, trying login...');
        
        // Test 3: Login with existing user
        const loginResponse = await axios.post(`${API_BASE}/auth/login`, {
          email: adminData.email,
          password: adminData.password
        });
        console.log('✅ Admin login successful');
        console.log('Token:', loginResponse.data.token ? 'Generated' : 'Missing');
        
        // Store token for further tests
        const token = loginResponse.data.token;
        
        // Test 4: Create a test assignment
        console.log('\n3. Testing assignment creation...');
        const assignmentData = {
          title: 'Test Assignment',
          description: 'This is a test assignment',
          instructions: 'Please complete this test assignment by following the instructions.',
          subject: 'Computer Science',
          maxMarks: 100,
          dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(), // 7 days from now
          allowedFileTypes: ['pdf', 'doc', 'docx'],
          maxFileSize: 10,
          allowLateSubmissions: true,
          lateSubmissionPenalty: 10
        };

        const assignmentResponse = await axios.post(`${API_BASE}/assignments`, assignmentData, {
          headers: { Authorization: `Bearer ${token}` }
        });
        console.log('✅ Assignment created successfully');
        console.log('Assignment ID:', assignmentResponse.data.assignment._id);

        // Test 5: Get all assignments
        console.log('\n4. Testing assignment retrieval...');
        const assignmentsResponse = await axios.get(`${API_BASE}/assignments`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        console.log('✅ Assignments retrieved successfully');
        console.log('Total assignments:', assignmentsResponse.data.total);

        console.log('\n🎉 All backend tests passed! Backend is working correctly.');
        
      } else {
        throw error;
      }
    }

  } catch (error) {
    console.error('❌ Backend test failed:');
    if (error.code === 'ECONNREFUSED') {
      console.error('Server is not running. Please start the backend server first.');
      console.error('Run: cd backend && npm run dev');
    } else {
      console.error('Error:', error.response?.data?.message || error.message);
    }
  }
}

// Run the test
testBackend();