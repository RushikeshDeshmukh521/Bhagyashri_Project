# Aai Coaching Foundation - EdTech Platform

A professional full-stack coaching website inspired by Physics Wallah (PW), built with Node.js, Express, MySQL, and vanilla JavaScript.

## Features

### Student Features
- 🔍 Browse and search courses by category (JEE, NEET, Foundation, Boards)
- 🔐 Secure registration and login with JWT
- 📚 View detailed course information with batch options
- 💳 Enroll in courses with mock payment gateway
- 📊 Student dashboard with enrolled batches
- 📄 Access study materials (PDFs) and video lectures
- ⭐ Submit course reviews and ratings

### Admin Features
- 📚 Manage courses (Create, Edit, Delete)
- 🎓 Manage batches (Year, Teacher, Language)
- 📁 Upload course thumbnails and study material PDFs
- ⭐ Moderate student reviews (Approve/Reject/Reply)
- 💰 Track sales, revenue, and enrollments
- 📊 Dashboard analytics

## Tech Stack

**Backend:**
- Node.js & Express.js
- MySQL (with mysql2)
- JWT Authentication
- Bcrypt for password hashing
- Multer for file uploads

**Frontend:**
- HTML5, CSS3, Vanilla JavaScript
- Responsive CSS Grid & Flexbox
- Inter font family from Google Fonts

## Quick Start

### Prerequisites
- Node.js (v14+)
- MySQL (v5.7+ or v8.0+)
- npm

### Installation

1. **Install Dependencies**
```bash
npm install
```

2. **Configure Database**

Edit `.env` file and update MySQL credentials:
```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=YOUR_MYSQL_PASSWORD  # ⚠️ UPDATE THIS
DB_NAME=aai_coaching
JWT_SECRET=your_super_secret_jwt_key
ADMIN_EMAIL=admin@aaicoaching.com
ADMIN_PASSWORD=Admin@123
```

3. **Initialize Database**
```bash
npm run init-db
```

This creates:
- Database and all tables
- Sample courses and batches
- Admin user account

4. **Start Server**
```bash
npm start
```

Server runs on `http://localhost:5000`

## Default Admin Credentials

- **Email:** admin@aaicoaching.com
- **Password:** Admin@123

> ⚠️ Change these credentials before deploying to production!

## Project Structure

```
├── config/           # Database configuration
├── controllers/      # Business logic
├── middleware/       # Auth, admin, file upload
├── routes/           # API routes
├── public/           # Frontend files
│   ├── admin/        # Admin panel
│   ├── css/          # Stylesheets
│   ├── js/           # JavaScript
│   └── uploads/      # File storage
├── server.js         # Express app
├── package.json
└── .env             # Environment variables
```

## API Endpoints

### Public
- `GET /api/courses` - List courses
- `GET /api/courses/:id` - Course details
- `POST /api/auth/register` - Register
- `POST /api/auth/login` - Login

### Protected (Students)
- `GET /api/enroll/my-batches` - My enrollments
- `POST /api/enroll` - Enroll in batch
- `POST /api/reviews` - Submit review
- `POST /api/payment/create-order` - Create order
- `POST /api/payment/verify` - Verify payment

### Admin Only
- `GET /api/admin/dashboard` - Stats overview
- `POST /api/admin/courses` - Add course
- `POST /api/admin/batches` - Add batch
- `PATCH /api/admin/reviews/:id/approve` - Approve review
- `GET /api/admin/sales` - Sales data

## Testing the Platform

1. **Student Registration:**
   - Go to `http://localhost:5000`
   - Click "Sign Up" and create an account
   - Login and browse courses

2. **Course Enrollment:**
   - Select a course → Choose batch → Enroll
   - For paid courses: Complete mock payment
   - Check "My Learning" dashboard

3. **Admin Panel:**
   - Login at `/admin` with admin credentials
   - Add courses, manage batches, moderate reviews

## Screenshots & Features

### Homepage
- PW-inspired hero section with search
- Category cards (JEE, NEET, Foundation)
- Course grid with thumbnails and pricing
- Sticky navigation
- Floating WhatsApp button

### Student Dashboard
- Enrolled batches
- Access to PDFs and video lectures
- Enrollment date tracking

### Admin Panel
- Course management with thumbnail upload
- Batch creation with PDF upload
- Review moderation workflow
- Sales analytics and revenue tracking

## Next Steps for Production

1. **Security:**
   - Change JWT_SECRET
   - Use strong database passwords
   - Enable MySQL SSL

2. **Payment:**
   - Integrate real payment gateway (Razorpay/Stripe)
   - Implement webhooks

3. **File Storage:**
   - Move to cloud storage (AWS S3/Cloudinary)
   - Add CDN

4. **Features:**
   - Email notifications
   - Password reset
   - Progress tracking
   - Certificates
   - Quiz system

5. **Deployment:**
   - Set up CI/CD
   - Deploy to cloud (Azure/AWS/Heroku)
   - Configure domain and SSL

## Known Limitations

- Mock payment gateway (not production-ready)
- Local file storage (not scalable)
- No email notifications
- Basic search (no full-text indexing)

## License

This is a demonstration project for educational purposes.

## Support

For setup issues:
1. Ensure MySQL is running
2. Check `.env` credentials
3. Verify Node.js version (v14+)
4. Check MySQL user has CREATE DATABASE privileges

---

**Built with ❤️ for Aai Coaching Foundation**
