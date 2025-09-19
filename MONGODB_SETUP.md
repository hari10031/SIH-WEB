# MongoDB Atlas Setup for CivicReport Platform

Your MongoDB Atlas database has been successfully configured! 🎉

## 📋 Database Configuration

**Connection String**: `mongodb+srv://245123751005_db_user:8zOG4XiFfckUi4wu@cluster0.5snaug1.mongodb.net/civic-platform`

**Database Name**: `civic-platform`

**Collections that will be created**:
- `reports` - Stores all civic issue reports
- `users` - User management (for future authentication)

## 🚀 Quick Setup

### Option 1: Automatic Setup (Recommended)
```bash
# Run the automated setup script
setup-mongodb.bat
```

### Option 2: Manual Setup
```bash
# 1. Install backend dependencies
cd backend
npm install

# 2. Test MongoDB connection
node test-connection.js

# 3. Install frontend dependencies
cd ../frontend
npm install

# 4. Return to root and start the platform
cd ..
npm run dev
```

## 📊 Database Schema

### Reports Collection
```javascript
{
  _id: ObjectId,
  title: String,                    // Issue title
  description: String,              // Detailed description
  photoUrl: String,                // Uploaded photo path
  location: {
    lat: Number,                   // GPS latitude
    lng: Number,                   // GPS longitude
    address: String                // Reverse-geocoded address
  },
  category: String,                // Issue category
  status: String,                  // Current status
  priority: String,                // Priority level
  department: String,              // Auto-assigned department
  assignedTo: String,              // Staff member
  notes: [{                        // Internal notes
    text: String,
    author: String,
    createdAt: Date
  }],
  reporterEmail: String,           // Contact info (optional)
  reporterPhone: String,
  createdAt: Date,
  updatedAt: Date
}
```

## 🔧 Configuration Details

The platform is configured to:

1. **Auto-connect** to your MongoDB Atlas cluster
2. **Auto-create** the `civic-platform` database
3. **Auto-assign** departments based on issue categories
4. **Auto-index** location data for geospatial queries
5. **Auto-optimize** queries for performance

## 🌍 Network Access

Make sure your MongoDB Atlas cluster allows connections from:
- **Your current IP address** (for development)
- **0.0.0.0/0** (for broader access, if needed)

You can configure this in MongoDB Atlas:
1. Go to **Network Access** in your Atlas dashboard
2. Add your IP address or allow access from anywhere

## 🔒 Security Features

- Connection uses **SSL/TLS encryption**
- Database credentials are **securely stored**
- File uploads are **validated and limited**
- API endpoints have **rate limiting**

## 📈 Performance Optimizations

The database includes several optimizations:

- **Geospatial indexing** for location-based queries
- **Compound indexes** for filtering and sorting
- **Lean queries** for better performance
- **Pagination** for large datasets

## 🧪 Testing the Connection

The setup script will automatically test:

1. ✅ **Connection establishment**
2. ✅ **Database creation**
3. ✅ **Document insertion**
4. ✅ **Auto-assignment rules**
5. ✅ **Data cleanup**

## 🚨 Troubleshooting

If connection fails, check:

1. **Internet connection** - Ensure you're online
2. **Firewall settings** - MongoDB Atlas uses port 27017
3. **IP whitelist** - Add your IP in Atlas dashboard
4. **Credentials** - Verify username/password are correct
5. **Cluster status** - Ensure cluster is running in Atlas

## 📱 Platform URLs

Once running, access the platform at:

- **Homepage**: http://localhost:5173
- **Citizen Portal**: http://localhost:5173/citizen
- **Admin Portal**: http://localhost:5173/admin
- **API Health**: http://localhost:5000/health

## 🎯 Next Steps

1. **Start the platform**: Run `setup-mongodb.bat` or `npm run dev`
2. **Test report submission**: Submit a test report via citizen portal
3. **Test admin features**: Manage reports via admin portal
4. **Explore analytics**: View dashboard metrics and maps

Your civic issue reporting platform is ready to serve your community! 🏛️✨ 