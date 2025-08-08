# Aventura Plus - Tour Reservation Management System

A full-stack web application for managing tourist tour reservations using MongoDB, Node.js, and React.

## 🚀 Features

### Authentication
- User registration and login
- JWT-based authentication
- Role-based access control (Admin/User)

### Customer Management
- Create, read, update, and delete customer information
- Comprehensive customer profiles with contact details
- Emergency contact information
- Customer preferences and special requirements

### Tour Management
- Create and manage tour offerings
- Tour categories (Adventure, Cultural, Relaxation, etc.)
- Difficulty levels and pricing
- Available dates and capacity management
- Tour images and descriptions

### Reservation Management
- Create reservations linking customers to tours
- Track reservation status (pending, confirmed, cancelled, completed)
- Payment status tracking
- Participant information management
- Reservation cancellation with automatic spot restoration

## 🛠️ Tech Stack

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MongoDB** - NoSQL database
- **Mongoose** - MongoDB object modeling
- **JWT** - Authentication
- **bcryptjs** - Password hashing
- **express-validator** - Input validation
- **CORS** - Cross-origin resource sharing
- **Helmet** - Security middleware

### Frontend
- **React** - UI library
- **Material-UI** - Component library
- **React Router** - Client-side routing
- **Axios** - HTTP client
- **Context API** - State management

## 📋 Prerequisites

- Node.js (v14 or higher)
- MongoDB (local or Atlas)
- npm or yarn

## 🚀 Installation

### 1. Clone the repository
```bash
git clone <repository-url>
cd AventuraPlus
```

### 2. Backend Setup
```bash
cd backend
npm install
```

Create a `.env` file in the backend directory:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/aventura-plus
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
NODE_ENV=development
```

### 3. Frontend Setup
```bash
cd ../frontend
npm install
```

### 4. Start the application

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

The application will be available at:
- Frontend: http://localhost:3000
- Backend API: http://localhost:5000

## 📊 Database Design

### Conceptual Model
The system consists of four main entities:
1. **Users** - System administrators and staff
2. **Customers** - Tour participants with detailed profiles
3. **Tours** - Tour offerings with availability and pricing
4. **Reservations** - Bookings linking customers to tours

### Logical Model
- **Users Collection**: Authentication and authorization
- **Customers Collection**: Customer profiles and preferences
- **Tours Collection**: Tour details, pricing, and availability
- **Reservations Collection**: Booking information and status

### Physical Model
MongoDB collections with proper indexing for performance:
- User authentication with JWT tokens
- Customer data with address and emergency contacts
- Tour data with availability tracking
- Reservation data with status management

## 🔧 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user

### Customers
- `GET /api/customers` - Get all customers
- `GET /api/customers/:id` - Get customer by ID
- `POST /api/customers` - Create new customer
- `PUT /api/customers/:id` - Update customer
- `DELETE /api/customers/:id` - Delete customer

### Tours
- `GET /api/tours` - Get all tours
- `GET /api/tours/:id` - Get tour by ID
- `POST /api/tours` - Create new tour
- `PUT /api/tours/:id` - Update tour
- `DELETE /api/tours/:id` - Delete tour

### Reservations
- `GET /api/reservations` - Get all reservations
- `GET /api/reservations/:id` - Get reservation by ID
- `POST /api/reservations` - Create new reservation
- `PUT /api/reservations/:id` - Update reservation
- `PATCH /api/reservations/:id/cancel` - Cancel reservation
- `DELETE /api/reservations/:id` - Delete reservation

## 🎯 Key Features

### Dashboard
- Overview statistics
- Quick access to main functions
- Real-time data visualization

### Customer Management
- Complete customer profiles
- Search and filter capabilities
- Bulk operations support

### Tour Management
- Rich tour information
- Availability tracking
- Category and difficulty classification

### Reservation System
- Real-time availability checking
- Automatic price calculation
- Status tracking and notifications

## 🔒 Security Features

- JWT-based authentication
- Password hashing with bcrypt
- Input validation and sanitization
- CORS protection
- Helmet security headers
- Role-based access control

## 📱 Responsive Design

The application is fully responsive and works on:
- Desktop computers
- Tablets
- Mobile devices

## 🚀 Deployment

### Backend Deployment
1. Set up environment variables
2. Configure MongoDB connection
3. Deploy to platforms like:
   - Heroku
   - Railway
   - Render
   - DigitalOcean

### Frontend Deployment
1. Build the application: `npm run build`
2. Deploy to platforms like:
   - Vercel
   - Netlify
   - GitHub Pages

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 👥 Authors

- **Your Name** - Initial work

## 🙏 Acknowledgments

- Material-UI for the component library
- MongoDB for the database
- Express.js community for the framework
- React team for the amazing library

---

**Note**: This is a comprehensive tour reservation management system designed for educational purposes and can be extended for production use with additional security measures and features.
