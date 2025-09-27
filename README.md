# WorkConnect - Daily Workers Marketplace

WorkConnect is a comprehensive marketplace platform that connects daily workers (labourers, painters, drivers, textile workers, etc.) with customers who need their services. Built with modern web technologies, it provides a clean, professional, and user-friendly experience for both workers and customers.

## 🚀 Features

### For Customers
- **Find Workers**: Browse and search for skilled workers by location and service type
- **Job Posting**: Post detailed job requirements and receive applications from workers
- **Instant Booking**: Book workers directly for immediate needs
- **Reviews & Ratings**: Rate and review workers after job completion
- **Dashboard**: Track job status, manage bookings, and view history

### For Workers
- **Profile Management**: Create detailed profiles with skills, experience, and portfolio
- **Job Applications**: Apply for posted jobs with custom proposals
- **Availability Management**: Set working hours and availability status
- **Earnings Tracking**: Monitor completed jobs and earnings
- **Verification**: Upload documents for profile verification

### For Administrators
- **User Management**: Manage customer and worker accounts
- **Content Moderation**: Review and approve worker profiles
- **Analytics Dashboard**: Monitor platform statistics and performance
- **Job Management**: Oversee job postings and bookings

## 🛠️ Technology Stack

### Frontend
- **React 18** with TypeScript
- **Tailwind CSS** for styling
- **React Router** for navigation
- **React Hook Form** for form handling
- **Axios** for API communication
- **React Hot Toast** for notifications

### Backend
- **Node.js** with Express.js
- **MongoDB** with Mongoose ODM
- **JWT** for authentication
- **Bcrypt** for password hashing
- **Multer** for file uploads
- **Express Validator** for input validation

### Additional Features
- **Multi-language support** (English + regional languages)
- **Mobile-responsive design**
- **File upload** for documents and images
- **Real-time notifications**
- **Search and filtering**
- **Payment integration ready**

## 📦 Installation & Setup

### Prerequisites
- Node.js (v16 or higher)
- MongoDB (v4.4 or higher)
- pnpm (recommended) or npm

### 1. Clone the Repository
```bash
git clone <repository-url>
cd workconnect
```

### 2. Install Dependencies
```bash
# Install root dependencies
pnpm install

# Install backend dependencies
cd server
pnpm install

# Install frontend dependencies
cd ../client
pnpm install
```

### 3. Environment Setup

#### Backend Environment
Create a `.env` file in the `server` directory:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/workconnect
JWT_SECRET=your_jwt_secret_key_here
NODE_ENV=development
FRONTEND_URL=http://localhost:3000
```

#### Frontend Environment
Create a `.env` file in the `client` directory:
```env
REACT_APP_API_URL=http://localhost:5000/api
```

### 4. Database Setup
Make sure MongoDB is running on your system:
```bash
# Start MongoDB (if not already running)
mongod
```

### 5. Run the Application

#### Development Mode
```bash
# From the root directory
pnpm run dev
```

This will start both the backend server (port 5000) and frontend development server (port 3000).

#### Individual Services
```bash
# Backend only
pnpm run server

# Frontend only
pnpm run client
```

## 🏗️ Project Structure

```
workconnect/
├── server/                 # Backend API
│   ├── controllers/        # Route controllers
│   ├── middleware/         # Custom middleware
│   ├── models/            # Database models
│   ├── routes/            # API routes
│   ├── uploads/           # File uploads
│   └── index.js           # Server entry point
├── client/                # Frontend React app
│   ├── public/            # Static files
│   ├── src/
│   │   ├── components/    # Reusable components
│   │   ├── contexts/      # React contexts
│   │   ├── hooks/         # Custom hooks
│   │   ├── pages/         # Page components
│   │   ├── services/      # API services
│   │   ├── types/         # TypeScript types
│   │   └── utils/         # Utility functions
│   └── package.json
├── package.json           # Root package.json
└── README.md
```

## 🔧 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - User login
- `GET /api/auth/profile` - Get user profile
- `PUT /api/auth/profile` - Update user profile

### Workers
- `GET /api/workers` - Get all workers (with filters)
- `GET /api/workers/:id` - Get worker by ID
- `PUT /api/workers/profile` - Update worker profile
- `GET /api/workers/dashboard/me` - Worker dashboard data

### Jobs
- `GET /api/jobs` - Get all jobs (with filters)
- `POST /api/jobs` - Create new job
- `GET /api/jobs/:id` - Get job by ID
- `POST /api/jobs/:id/apply` - Apply for job

### Bookings
- `POST /api/bookings` - Create booking
- `GET /api/bookings/customer/my-bookings` - Customer bookings
- `GET /api/bookings/worker/my-bookings` - Worker bookings
- `PUT /api/bookings/:id/status` - Update booking status

### Admin
- `GET /api/admin/dashboard` - Admin dashboard stats
- `GET /api/admin/users` - Get all users
- `GET /api/admin/workers` - Get all workers
- `PUT /api/admin/users/:id/status` - Update user status

## 🎨 Design System

The application uses a consistent design system with:
- **Primary Colors**: Blue gradient (#3b82f6 to #1e40af)
- **Typography**: Inter font family
- **Components**: Tailwind CSS utility classes
- **Icons**: Lucide React icon library
- **Layout**: Grid-based responsive design

## 🚀 Deployment

### Production Build
```bash
# Build frontend
cd client
pnpm run build

# Start production server
cd ../server
pnpm start
```

### Environment Variables for Production
Update the following for production deployment:
- `NODE_ENV=production`
- `MONGODB_URI` (production database URL)
- `JWT_SECRET` (secure secret key)
- `FRONTEND_URL` (production frontend URL)

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

For support and questions:
- Email: support@workconnect.com
- Phone: +91 98765 43210
- Documentation: [Link to documentation]

## 🔮 Future Enhancements

- [ ] Real-time chat between customers and workers
- [ ] Mobile app (React Native)
- [ ] Payment gateway integration
- [ ] Advanced analytics and reporting
- [ ] Multi-language support expansion
- [ ] Push notifications
- [ ] Worker verification with government APIs
- [ ] Insurance integration
- [ ] Scheduling and calendar management
- [ ] Advanced search with AI recommendations

---

Built with ❤️ by the WorkConnect Team
