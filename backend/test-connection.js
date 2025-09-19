const mongoose = require('mongoose');
const config = require('./config');

console.log('🔗 Testing MongoDB Atlas Connection...');
console.log('📍 Database URI:', config.MONGODB_URI.replace(/\/\/[^:]+:[^@]+@/, '//***:***@'));

mongoose.connect(config.MONGODB_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => {
  console.log('✅ MongoDB Atlas connection successful!');
  console.log('📊 Database Name: civic-platform');
  console.log('🌐 Connected to cluster');
  
  // Test basic operations
  const testData = {
    title: 'Test Connection Report',
    description: 'This is a test to verify database connectivity',
    category: 'Other',
    location: { lat: 40.7128, lng: -74.0060, address: 'Test Location' },
    status: 'Submitted',
    priority: 'Low'
  };

  console.log('🧪 Testing database operations...');
  
  // Import Report model
  const Report = require('./models/Report');
  
  // Create a test report
  const testReport = new Report(testData);
  
  return testReport.save();
})
.then((savedReport) => {
  console.log('✅ Test report created successfully!');
  console.log('🆔 Report ID:', savedReport._id);
  console.log('🏢 Auto-assigned department:', savedReport.department);
  
  // Clean up test data
  return savedReport.deleteOne();
})
.then(() => {
  console.log('✅ Test report cleaned up');
  console.log('🎉 All database tests passed!');
  console.log('');
  console.log('Your MongoDB Atlas database is ready for the civic reporting platform!');
  
  process.exit(0);
})
.catch((error) => {
  console.error('❌ Connection failed:', error.message);
  
  if (error.message.includes('authentication failed')) {
    console.log('🔐 Authentication Error - Check your username and password');
  } else if (error.message.includes('network')) {
    console.log('🌐 Network Error - Check your internet connection');
  } else if (error.message.includes('timeout')) {
    console.log('⏰ Timeout Error - Database might be slow to respond');
  }
  
  console.log('');
  console.log('💡 Troubleshooting tips:');
  console.log('   1. Verify your MongoDB Atlas credentials');
  console.log('   2. Check if your IP address is whitelisted in MongoDB Atlas');
  console.log('   3. Ensure the cluster is running');
  console.log('   4. Check your internet connection');
  
  process.exit(1);
}); 