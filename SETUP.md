# WorkConnect Setup Instructions

## Quick Setup (Windows)

### 1. Install Dependencies
Double-click `install.bat` or run in command prompt:
```cmd
install.bat
```

### 2. Start Development Servers
Double-click `start.bat` or run in command prompt:
```cmd
start.bat
```

## Manual Setup

### Prerequisites
- Node.js (v16 or higher) - Download from [nodejs.org](https://nodejs.org/)
- MongoDB - Download from [mongodb.com](https://www.mongodb.com/try/download/community)

### 1. Install Root Dependencies
```cmd
npm install
```

### 2. Install Server Dependencies
```cmd
cd server
npm install
```

### 3. Install Client Dependencies
```cmd
cd ../client
npm install
```

### 4. Environment Setup

#### Backend Environment
Create a file named `.env` in the `server` directory with:
```
PORT=5000
MONGODB_URI=mongodb://localhost:27017/workconnect
JWT_SECRET=your_jwt_secret_key_here
NODE_ENV=development
FRONTEND_URL=http://localhost:3000
```

#### Frontend Environment
Create a file named `.env` in the `client` directory with:
```
REACT_APP_API_URL=http://localhost:5000/api
```

### 5. Start MongoDB
Make sure MongoDB is running on your system.

### 6. Start Development Servers

#### Option 1: Start Both Together
```cmd
npm run dev
```

#### Option 2: Start Separately
```cmd
# Terminal 1 - Backend
cd server
npm run dev

# Terminal 2 - Frontend
cd client
npm start
```

## Access the Application

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000
- **API Health Check**: http://localhost:5000/api/health

## Default Admin Account

To create an admin account, you can:
1. Register a regular user
2. Manually update the user role to 'admin' in MongoDB
3. Or create an admin seed script

## Troubleshooting

### Common Issues

1. **Port Already in Use**
   - Change ports in `.env` files
   - Kill existing processes using the ports

2. **MongoDB Connection Error**
   - Ensure MongoDB is running
   - Check connection string in `.env`

3. **Dependencies Installation Issues**
   - Clear npm cache: `npm cache clean --force`
   - Delete `node_modules` and `package-lock.json`, then reinstall

4. **Permission Errors (Windows)**
   - Run command prompt as Administrator
   - Or use PowerShell with proper execution policy

### Getting Help

If you encounter issues:
1. Check the console logs for error messages
2. Ensure all dependencies are installed correctly
3. Verify MongoDB is running
4. Check that ports 3000 and 5000 are available

## Production Deployment

For production deployment:
1. Set `NODE_ENV=production`
2. Use a production MongoDB instance
3. Set secure JWT secrets
4. Build the frontend: `cd client && npm run build`
5. Serve the built files from your server

## Features Overview

✅ **Completed Features:**
- User authentication (login/register)
- Worker profiles with skills and availability
- Job posting and application system
- Booking management
- Customer and worker dashboards
- Admin panel with analytics
- Responsive design
- Search and filtering
- Rating and review system

🚀 **Ready to Use:**
- Modern React frontend with TypeScript
- Express.js backend API
- MongoDB database with proper schemas
- JWT authentication
- File upload support
- Comprehensive error handling

The application is fully functional and ready for development or deployment!
