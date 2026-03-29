# 🚀 Reimbursement Management SaaS

A production-ready, full-stack reimbursement management system with advanced 3D UI, multi-level approval workflows, OCR receipt processing, and real-time analytics.

## ✨ Features

### Backend (Node.js/Express)
- ✅ **JWT Authentication** - Secure token-based auth with refresh tokens
- ✅ **Role-Based Access Control** - Admin, Manager, Employee roles with permissions
- ✅ **Multi-Level Approval Engine** - Sequential, parallel, and conditional approval workflows
- ✅ **OCR Receipt Processing** - Tesseract.js integration for automatic data extraction
- ✅ **Currency Conversion** - Real-time exchange rates via exchangerate-api.com
- ✅ **MongoDB Schemas** - Optimized models with indexing and aggregation pipelines
- ✅ **Analytics Engine** - Comprehensive metrics, trends, and performance insights
- ✅ **Vercel Serverless** - Ready for deployment on Vercel serverless functions

### Frontend (React + Three.js)
- ✅ **Glassmorphism Design** - Premium UI with blur effects and gradients
- ✅ **Three.js 3D Dashboard** - Immersive 3D visualizations and interactive elements
- ✅ **Zustand State Management** - Lightweight, scalable state management
- ✅ **React Hook Form + Zod** - Type-safe form validation
- ✅ **Framer Motion** - Smooth animations and micro-interactions
- ✅ **PWA Support** - Installable progressive web app
- ✅ **Mobile Responsive** - Works seamlessly on all devices

## 🏗️ System Architecture

```
┌─────────────┐      ┌──────────────┐      ┌─────────────┐
│   React     │◄────►│ Express API  │◄────►│  MongoDB    │
│  Frontend   │      │   Backend    │      │  Database   │
│  (Vite)     │      │  (Node.js)   │      │             │
└─────────────┘      └──────────────┘      └─────────────┘
       │                     │
       │                     │
       ▼                     ▼
┌─────────────┐      ┌──────────────┐
│  Three.js   │      │  Tesseract   │
│  3D Scenes  │      │  OCR Service │
└─────────────┘      └──────────────┘
```

## 📁 Project Structure

```
reimbursement-management/
├── backend/
│   ├── api/                # Vercel serverless entry
│   ├── config/             # Database & constants
│   ├── controllers/        # Request handlers
│   ├── middleware/         # Auth, validation, errors
│   ├── models/             # MongoDB schemas
│   ├── routes/             # API routes
│   ├── services/           # Business logic
│   ├── server.js           # Local dev server
│   └── vercel.json         # Vercel config
├── frontend/
│   ├── public/             # Static assets
│   ├── src/
│   │   ├── components/     # Reusable components
│   │   ├── pages/          # Route pages
│   │   ├── services/       # API client
│   │   ├── store/          # Zustand stores
│   │   ├── styles/         # CSS & glassmorphism
│   │   ├── App.jsx         # Main app component
│   │   └── main.jsx        # Entry point
│   └── package.json
└── README.md
```

## 🛠️ Tech Stack

### Backend
- **Runtime:** Node.js 18+
- **Framework:** Express.js
- **Database:** MongoDB with Mongoose ODM
- **Authentication:** JWT (jsonwebtoken)
- **Password Hashing:** bcryptjs
- **Validation:** express-validator
- **OCR:** Tesseract.js
- **Currency API:** exchangerate-api.com
- **Security:** Helmet, CORS, rate limiting, mongo-sanitize

### Frontend
- **Framework:** React 18 with Vite
- **3D Library:** Three.js via @react-three/fiber + @react-three/drei
- **State:** Zustand
- **Routing:** React Router v6
- **Styling:** TailwindCSS + Custom glassmorphism
- **Animation:** Framer Motion
- **Forms:** React Hook Form + Zod
- **HTTP Client:** Axios

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ installed
- MongoDB Atlas account or local MongoDB
- API key for exchangerate-api.com (free tier available)

### 1. Clone Repository
```bash
git clone <repository-url>
cd reimbursement-management
```

### 2. Backend Setup

```bash
cd backend
npm install

# Create .env file
cp .env.example .env

# Edit .env with your credentials
```

**.env Configuration:**
```env
PORT=5000
NODE_ENV=development

# MongoDB connection string
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/dbname

# JWT secrets
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_EXPIRE=15m
JWT_REFRESH_EXPIRE=7d

# Currency API
EXCHANGE_RATE_API_KEY=your-api-key-here

# Frontend URL
FRONTEND_URL=http://localhost:5173

# Rate limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
```

**Start Backend:**
```bash
# Development mode
npm run dev

# Production mode
npm start
```

Server will run on `http://localhost:5000`

### 3. Frontend Setup

```bash
cd frontend
npm install

# Create .env file (optional)
echo "VITE_API_URL=http://localhost:5000/api" > .env.local

# Start development server
npm run dev
```

Frontend will run on `http://localhost:5173`

## 📡 API Endpoints

### Authentication
- `POST /api/auth/signup` - Register new user + create company
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user
- `PUT /api/auth/me` - Update profile
- `PUT /api/auth/change-password` - Change password

### Expenses
- `GET /api/expenses` - List expenses (role-filtered)
- `GET /api/expenses/:id` - Get expense details
- `POST /api/expenses` - Create expense
- `PUT /api/expenses/:id` - Update expense
- `DELETE /api/expenses/:id` - Delete expense
- `POST /api/expenses/:id/receipt` - Upload receipt + OCR

### Approvals
- `GET /api/approvals/pending` - Get pending approvals
- `POST /api/approvals/:expenseId/decide` - Approve/reject
- `GET /api/approvals/:expenseId/history` - Approval history
- `POST /api/approvals/flows` - Create approval workflow
- `GET /api/approvals/flows` - Get workflows

### Analytics
- `GET /api/analytics/dashboard` - Dashboard metrics
- `GET /api/analytics/expenses/categories` - Category breakdown
- `GET /api/analytics/expenses/trends` - Monthly trends
- `GET /api/analytics/employees/performance` - Employee insights
- `GET /api/analytics/full-report` - Complete analytics report

### Companies
- `GET /api/companies/:id` - Get company details
- `PUT /api/companies/:id` - Update company
- `GET /api/companies/:id/members` - Get members
- `POST /api/companies/:id/invite` - Invite member

## 🎨 Glassmorphism Design System

The application features a custom glassmorphism design system:

```css
.glass-panel {
  background: rgba(255, 255, 255, 0.05);
  backdrop-filter: blur(16px) saturate(180%);
  border: 1px solid rgba(255, 255, 255, 0.1);
  box-shadow: 0 8px 32px rgba(31, 38, 135, 0.37);
  border-radius: 20px;
}
```

Color palette:
- Primary: Indigo (#6366f1)
- Secondary: Cyan (#06b6d4)
- Accent: Violet (#8b5cf6)
- Background: Slate (#0f172a)

## 🔐 Security Features

- JWT token authentication with refresh tokens
- Role-based access control (RBAC)
- Password hashing with bcryptjs
- Input validation and sanitization
- Rate limiting (100 requests per 15 minutes)
- CORS protection
- Helmet security headers
- MongoDB injection prevention

## 📊 Database Schema

### Collections
1. **Users** - User accounts with role and company reference
2. **Companies** - Company profiles with currency and settings
3. **Expenses** - Expense records with approval chains
4. **ApprovalFlows** - Configurable multi-level approval workflows
5. **Roles** - Custom roles with permissions

## 🌐 Deployment

### Backend (Vercel)
```bash
cd backend
vercel --prod
```

### Frontend (Vercel)
```bash
cd frontend
vercel --prod
```

Update `FRONTEND_URL` in backend `.env` to production URL.

## 🧪 Testing

### Backend Testing
```bash
# Install testing dependencies
npm install --save-dev jest supertest

# Run tests
npm test
```

### Frontend Testing
```bash
# Install testing dependencies
npm install --save-dev @testing-library/react vitest

# Run tests
npm test
```

## 📈 Performance Optimization

### Backend
- Database indexing on frequently queried fields
- Query projection to limit returned fields
- Lean queries for read-only operations
- Cursor-based pagination for large datasets
- Redis caching layer (optional)

### Frontend
- Code splitting and lazy loading
- React Query for server-state caching
- Image compression before upload
- Memoization of expensive computations

## 🤝 Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit changes (`git commit -m 'Add AmazingFeature'`)
4. Push to branch (`git push origin feature/AmazingFeature`)
5. Open Pull Request

## 📝 License

This project is licensed under the MIT License.

## 👥 Support

For issues and questions:
- Create an issue on GitHub
- Contact: support@reimbursement-app.com

## 🎯 Roadmap

- [ ] WebSocket integration for real-time updates
- [ ] Email notifications for approvals
- [ ] Advanced reporting and exports (PDF, CSV)
- [ ] Multi-currency expense policies
- [ ] Mobile app (React Native)
- [ ] Slack/Teams integrations
- [ ] AI-powered expense categorization
- [ ] Budget tracking and forecasting

---

**Built with ❤️ using React, Node.js, MongoDB, and Three.js**
