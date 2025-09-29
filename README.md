# Anonymous Crime Reporting System

A secure, anonymous crime reporting platform built with React frontend and Node.js backend. This system allows citizens to report crimes anonymously while providing administrators with tools to manage and track reports.

## 🚀 Features

### Public Features

- **Anonymous Crime Reporting**: Submit detailed crime reports without revealing personal information
- **Report Status Tracking**: Check the status of submitted reports using unique report IDs
- **File Attachments**: Upload supporting documents and images (up to 5 files, 10MB each)
- **Multiple Crime Types**: Support for various crime categories including theft, assault, cybercrime, etc.
- **Location-based Reporting**: Detailed location information with city and state tracking
- **Contact Preferences**: Optional follow-up contact options for report updates

### Admin Features

- **Secure Admin Dashboard**: Protected admin panel for managing reports
- **Report Management**: View, filter, and update report statuses
- **Statistics Dashboard**: Real-time statistics and analytics
- **User Management**: Admin user creation and permission management
- **Status Updates**: Update report status and add admin notes
- **Priority Management**: Set and manage report priority levels

## 🛠️ Technology Stack

### Backend

- **Node.js** with Express.js
- **MongoDB** with Mongoose ODM
- **JWT** for authentication
- **Multer** for file uploads
- **Express Rate Limiting** for security
- **Helmet** for security headers
- **Bcrypt** for password hashing

### Frontend

- **React 18** with TypeScript
- **React Router** for navigation
- **React Hook Form** with Yup validation
- **Tailwind CSS** for styling
- **Lucide React** for icons
- **Axios** for API calls
- **React Hot Toast** for notifications

## 📋 Prerequisites

Before running this application, make sure you have the following installed:

- **Node.js** (v16 or higher)
- **npm** or **yarn**
- **MongoDB** (local installation or MongoDB Atlas)

## 🚀 Installation & Setup

### 1. Clone the Repository

```bash
git clone <repository-url>
cd anonymous-crime-reporting
```

### 2. Install Dependencies

```bash
# Install root dependencies
npm install

# Install all dependencies (backend and frontend)
npm run install-all
```

### 3. Environment Configuration

#### Backend Environment

Create a `.env` file in the `backend` directory:

```bash
cd backend
cp env.example .env
```

Edit the `.env` file with your configuration:

```env
# Database
MONGODB_URI=mongodb://localhost:27017/crime-reporting

# Server
PORT=5000
NODE_ENV=development

# Frontend URL
FRONTEND_URL=http://localhost:3000

# JWT Secret (generate a strong secret for production)
JWT_SECRET=your-super-secret-jwt-key-here

# Admin credentials (change these in production)
ADMIN_USERNAME=admin
ADMIN_PASSWORD=admin123

# Email configuration (optional - for notifications)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-app-password
```

#### Frontend Environment

Create a `.env` file in the `frontend` directory:

```env
REACT_APP_API_URL=http://localhost:5000/api
```

### 4. Database Setup

#### Option A: Local MongoDB

1. Install MongoDB locally
2. Start MongoDB service
3. The application will automatically create the database and collections

#### Option B: MongoDB Atlas (Cloud)

1. Create a MongoDB Atlas account
2. Create a new cluster
3. Get your connection string
4. Update `MONGODB_URI` in your `.env` file

### 5. Create Initial Admin User

Run the following script to create the initial admin user:

```bash
cd backend
node scripts/create-admin.js
```

Or manually create an admin user through the API or database.

## 🏃‍♂️ Running the Application

### Development Mode

#### Option 1: Run Both Frontend and Backend

```bash
# From the root directory
npm run dev
```

#### Option 2: Run Separately

**Backend:**

```bash
cd backend
npm run dev
```

**Frontend:**

```bash
cd frontend
npm start
```

### Production Mode

#### Build Frontend

```bash
cd frontend
npm run build
```

#### Start Backend

```bash
cd backend
npm start
```

## 📱 Usage

### For Citizens

1. **Submit a Report**

   - Visit the homepage
   - Click "Report a Crime"
   - Fill out the anonymous form
   - Upload any supporting files
   - Submit and receive a unique report ID

2. **Check Report Status**
   - Use the "Check Report Status" feature
   - Enter your report ID
   - View current status and updates

### For Administrators

1. **Login**

   - Visit `/admin/login`
   - Use admin credentials
   - Access the dashboard

2. **Manage Reports**

   - View all submitted reports
   - Filter by status, type, or location
   - Update report status and priority
   - Add admin notes

3. **View Statistics**
   - Monitor total reports
   - Track pending cases
   - View crime type breakdowns

## 🔒 Security Features

- **Rate Limiting**: Prevents spam and abuse
- **Input Validation**: Comprehensive form validation
- **File Upload Security**: Restricted file types and sizes
- **JWT Authentication**: Secure admin authentication
- **CORS Protection**: Configured for specific origins
- **Helmet Security**: Security headers for protection
- **Password Hashing**: Bcrypt for secure password storage

## 📁 Project Structure

```
anonymous-crime-reporting/
├── backend/
│   ├── models/
│   │   ├── Report.js
│   │   └── Admin.js
│   ├── routes/
│   │   ├── reports.js
│   │   └── admin.js
│   ├── uploads/
│   ├── server.js
│   ├── package.json
│   └── .env
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── contexts/
│   │   ├── services/
│   │   └── App.tsx
│   ├── package.json
│   └── .env
├── package.json
└── README.md
```

## 🚀 Deployment

### Backend Deployment

1. **Environment Variables**

   - Set production environment variables
   - Use a secure JWT secret
   - Configure MongoDB Atlas

2. **Database**

   - Set up MongoDB Atlas cluster
   - Configure connection string
   - Set up database indexes

3. **File Storage**
   - Configure file upload directory
   - Set up file cleanup processes
   - Consider cloud storage for production

### Frontend Deployment

1. **Build**

   ```bash
   cd frontend
   npm run build
   ```

2. **Deploy**
   - Deploy to Vercel, Netlify, or similar
   - Update API URL in environment variables
   - Configure CORS settings

### Recommended Hosting Platforms

- **Backend**: Heroku, Railway, DigitalOcean
- **Frontend**: Vercel, Netlify, GitHub Pages
- **Database**: MongoDB Atlas

## 🔧 API Endpoints

### Public Endpoints

- `POST /api/reports/submit` - Submit anonymous report
- `GET /api/reports/status/:reportId` - Check report status
- `GET /api/reports/stats` - Get public statistics

### Admin Endpoints

- `POST /api/admin/login` - Admin login
- `GET /api/admin/verify` - Verify admin token
- `GET /api/admin/reports` - Get all reports
- `GET /api/admin/reports/:reportId` - Get specific report
- `PATCH /api/admin/reports/:reportId/status` - Update report status
- `GET /api/admin/dashboard` - Get dashboard statistics

## 🐛 Troubleshooting

### Common Issues

1. **MongoDB Connection Error**

   - Check MongoDB is running
   - Verify connection string
   - Check network connectivity

2. **File Upload Issues**

   - Check file size limits
   - Verify file type restrictions
   - Ensure upload directory exists

3. **CORS Errors**

   - Update CORS configuration
   - Check frontend URL in backend settings

4. **Authentication Issues**
   - Verify JWT secret
   - Check token expiration
   - Clear browser storage

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🆘 Support

For support and questions:

- Create an issue in the repository
- Check the troubleshooting section
- Review the API documentation

## 🔮 Future Enhancements

- [ ] Email notifications
- [ ] SMS alerts
- [ ] Mobile app
- [ ] Advanced analytics
- [ ] Multi-language support
- [ ] Integration with law enforcement systems
- [ ] Real-time chat support
- [ ] Advanced reporting features

---

**Note**: This system is designed for educational and community safety purposes. Ensure compliance with local laws and regulations when deploying in production.

