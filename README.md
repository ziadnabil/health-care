# Healthcare Management System

A comprehensive healthcare management system built with React, Node.js, and PostgreSQL. This application supports patient appointment scheduling, doctor visit management, treatment tracking, and financial reporting.

## 🏥 Features

### Patient Features
- 👤 User registration and authentication
- 📅 Schedule visits with doctors
- 📋 View personal visit history
- ❌ Cancel scheduled visits

### Doctor Features
- 🔐 Secure login and authentication
- 📊 View visit queue (scheduled and in-progress)
- ▶️ Start scheduled visits
- 💊 Add, update, and remove treatments
- ✅ Complete visits with treatments
- 📝 Medical information management

### Finance Features
- 🔍 Advanced visit search with filters
- 👨‍⚕️ Search by doctor name, patient name, visit ID
- 📊 Filter by visit status and date ranges
- 💰 Automatic cost calculation from treatments
- 📈 Dashboard with revenue analytics
- 📄 Comprehensive reporting

### System Features
- 🔒 JWT-based authentication with refresh tokens
- 🛡️ Role-based access control (RBAC)
- 🚫 Concurrent visit prevention (1 active visit per doctor)
- 🔄 Real-time total calculation
- 📱 Responsive design with Tailwind CSS
- ⚡ Fast API with comprehensive error handling
- 🧪 Extensive test coverage

## 🏗️ Architecture

### Backend Stack
- **Runtime**: Node.js 18+
- **Framework**: Express.js
- **Database**: PostgreSQL with Prisma ORM
- **Authentication**: JWT with refresh token rotation
- **Validation**: Zod schema validation
- **Testing**: Jest with Supertest for E2E tests
- **API Docs**: Swagger/OpenAPI 3.0

### Frontend Stack
- **Framework**: React 18 with TypeScript
- **Build Tool**: Vite
- **Styling**: Tailwind CSS
- **State Management**: React Query + Context API
- **Forms**: React Hook Form with Zod validation
- **Routing**: React Router v6
- **Icons**: Lucide React

### Database Schema
```
User (Patient/Doctor/Finance) 
  ↓
Visit (with status transitions)
  ↓  
Treatment (with automatic total calculation)
```

## 📋 Business Rules

### Visit State Machine
```
SCHEDULED → IN_PROGRESS → COMPLETED
    ↓           ↓
CANCELLED ← CANCELLED
```

**Constraints:**
- One doctor can have only one `IN_PROGRESS` visit at a time
- Visits can only be completed with at least one treatment
- Patients can only cancel `SCHEDULED` visits
- Finance can cancel any visit
- Visit totals are automatically calculated from treatments

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- PostgreSQL 14+
- Git

### 1. Clone Repository
```bash
git clone <repository-url>
cd healthcare-system
```

### 2. Backend Setup
```bash
cd backend

# Install dependencies
npm install

# Copy environment file
cp .env.example .env

# Update .env with your database credentials
# DATABASE_URL="postgresql://username:password@localhost:5432/healthcare_db"

# Generate Prisma client
npm run db:generate

# Run database migrations
npm run db:migrate

# Seed with sample data
npm run db:seed

# Start development server
npm run dev
```

### 3. Frontend Setup
```bash
cd frontend

# Install dependencies  
npm install

# Copy environment file
cp .env.example .env

# Start development server
npm run dev
```

### 4. Access Application
- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:3001
- **API Documentation**: http://localhost:3001/api-docs

## 👥 Demo Accounts

### Doctors
- `ahmed.hassan@hospital.com` / `password123`
- `omar.salem@hospital.com` / `password123`

### Patients
- `khalid.mohammed@email.com` / `password123`
- `youssef.ibrahim@email.com` / `password123`
- `maryam.nasser@email.com` / `password123`

### Finance
- `finance@hospital.com` / `password123`

## 🧪 Testing

### Backend Tests
```bash
cd backend

# Run all tests
npm test

# Run tests with coverage
npm run test:coverage

# Run tests in watch mode
npm run test:watch
```

### Frontend Testing
```bash
cd frontend

# Type checking
npm run typecheck

# Linting
npm run lint
```

## 📡 API Usage

### Authentication
```bash
# Login
curl -X POST http://localhost:3001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email": "dr.smith@hospital.com", "password": "password123"}'

# Use returned accessToken in Authorization header
curl -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  http://localhost:3001/api/visits
```

### Complete Workflow Example
```bash
# 1. Patient schedules visit
curl -X POST http://localhost:3001/api/visits \
  -H "Authorization: Bearer PATIENT_TOKEN" \
  -d '{"doctorId": "doctor_id", "scheduledAt": "2024-01-15T10:00:00Z"}'

# 2. Doctor starts visit  
curl -X PATCH http://localhost:3001/api/visits/visit_id/start \
  -H "Authorization: Bearer DOCTOR_TOKEN"

# 3. Doctor adds treatment
curl -X POST http://localhost:3001/api/visits/visit_id/treatments \
  -H "Authorization: Bearer DOCTOR_TOKEN" \
  -d '{"name": "Consultation", "quantity": 1, "unitPrice": 150.00}'

# 4. Doctor completes visit
curl -X PATCH http://localhost:3001/api/visits/visit_id/complete \
  -H "Authorization: Bearer DOCTOR_TOKEN"

# 5. Finance reviews visit
curl -X GET "http://localhost:3001/api/finance/visits?status=COMPLETED" \
  -H "Authorization: Bearer FINANCE_TOKEN"
```

See `curl-examples.md` for comprehensive API examples.

## 📁 Project Structure

```
healthcare-system/
├── backend/
│   ├── src/
│   │   ├── controllers/     # Request handlers
│   │   ├── services/        # Business logic
│   │   ├── middleware/      # Auth, validation, errors
│   │   ├── routes/          # API routes
│   │   ├── utils/           # Helpers, validation schemas
│   │   ├── types/           # TypeScript definitions
│   │   └── test/            # Test files
│   ├── prisma/
│   │   ├── schema.prisma    # Database schema
│   │   └── seed.ts          # Sample data
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── components/      # Reusable UI components
│   │   ├── pages/           # Route components
│   │   ├── contexts/        # React contexts
│   │   ├── hooks/           # Custom hooks
│   │   ├── lib/             # Utilities, API client
│   │   └── types/           # TypeScript definitions
│   ├── public/
│   └── package.json
│
├── postman-collection.json  # API testing collection
├── curl-examples.md         # cURL command examples
└── ARCHITECTURE.md          # Detailed architecture docs
```

## 🔧 Configuration

### Environment Variables

#### Backend (.env)
```env
DATABASE_URL="postgresql://user:password@localhost:5432/healthcare_db"
JWT_SECRET="your-jwt-secret"
JWT_EXPIRES_IN="15m"
REFRESH_TOKEN_SECRET="your-refresh-secret"  
REFRESH_TOKEN_EXPIRES_IN="7d"
PORT=3001
NODE_ENV="development"
FRONTEND_URL="http://localhost:5173"
```

#### Frontend (.env)
```env
VITE_API_BASE_URL=http://localhost:3001/api
```

## 🛠️ Development

### Database Commands
```bash
# Generate Prisma client after schema changes
npm run db:generate

# Create and apply new migration
npm run db:migrate

# Reset database (⚠️ deletes all data)
npm run db:reset

# Seed database with sample data
npm run db:seed
```

### Code Quality
```bash
# Backend linting
npm run lint

# Type checking
npm run typecheck

# Build for production
npm run build
```

## 📊 API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `POST /api/auth/refresh` - Refresh access token
- `POST /api/auth/logout` - User logout
- `GET /api/me` - Get user profile

### Visits Management
- `GET /api/doctors` - List all doctors
- `POST /api/visits` - Create visit (Patient)
- `GET /api/visits` - Get visits (filtered by role)
- `PATCH /api/visits/:id/start` - Start visit (Doctor)
- `PATCH /api/visits/:id/complete` - Complete visit (Doctor)
- `PATCH /api/visits/:id/cancel` - Cancel visit

### Treatments
- `POST /api/visits/:id/treatments` - Add treatment (Doctor)
- `PATCH /api/treatments/:id` - Update treatment (Doctor)
- `DELETE /api/treatments/:id` - Delete treatment (Doctor)

### Finance
- `GET /api/finance/visits` - Search visits with filters
- `GET /api/dashboard/stats` - Dashboard analytics

## 🔒 Security Features

- JWT access tokens (15min expiry) with refresh rotation
- Password hashing with bcrypt (12 rounds)
- Role-based access control
- Request rate limiting
- Input validation and sanitization
- CORS configuration
- Secure headers with Helmet.js

## 🚀 Production Deployment

### Backend
```bash
# Build
npm run build

# Start production server
npm start
```

### Frontend
```bash
# Build for production
npm run build

# Serve build files with your web server
```

### Environment Setup
- Set `NODE_ENV=production`
- Use secure JWT secrets (32+ characters)
- Configure CORS for your domain
- Set up proper database connection pooling
- Enable request logging and monitoring

## 📚 Additional Documentation

- [Architecture Decision Record](ARCHITECTURE.md) - Detailed system design
- [API Examples](curl-examples.md) - Complete cURL examples
- [Postman Collection](postman-collection.json) - Import for testing

## 🤝 Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open Pull Request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🆘 Support

For support and questions:
1. Check the [Architecture Documentation](ARCHITECTURE.md)
2. Review [API Examples](curl-examples.md)  
3. Create an issue on GitHub

---

**Built with ❤️ for healthcare management**