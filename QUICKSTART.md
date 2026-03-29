# 🚀 Quick Start Guide

## Installation & Setup (5 minutes)

### Backend

1. **Navigate to backend folder**
```bash
cd "c:\hackthon\Reimbursement management 1\backend"
```

2. **Install dependencies**
```bash
npm install
```

3. **Create .env file**
```bash
copy .env.example .env
```

4. **Edit .env with your settings:**
```env
PORT=5000
NODE_ENV=development

# MongoDB connection (get free tier at mongodb.com/cloud/atlas)
MONGODB_URI=mongodb+srv://your-username:your-password@cluster.mongodb.net/reimbursement?retryWrites=true&w=majority

# JWT secret (generate random string)
JWT_SECRET=your-super-secret-key-change-this-in-production-abc123xyz
JWT_EXPIRE=15m
JWT_REFRESH_EXPIRE=7d

# Currency API (get free key at exchangerate-api.com)
EXCHANGE_RATE_API_KEY=your-free-api-key-here

# Frontend URL
FRONTEND_URL=http://localhost:5173

# Rate limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
```

5. **Start backend server**
```bash
npm run dev
```

✅ Backend running on http://localhost:5000

---

### Frontend

1. **Navigate to frontend folder**
```bash
cd "c:\hackthon\Reimbursement management 1\frontend"
```

2. **Install dependencies**
```bash
npm install
```

3. **Start development server**
```bash
npm run dev
```

✅ Frontend running on http://localhost:5173

---

## First Time Usage

### 1. Create Admin Account

1. Open http://localhost:5173/signup
2. Fill in the form:
   - First Name: Your name
   - Last Name: Your surname
   - Email: admin@example.com
   - Password: password123
   - Company Name: Your Company Inc.
   - Country: US (or your country code)
3. Click "Create Account"

✅ You're now logged in as Admin!

### 2. Explore Dashboard

As admin, you can:
- View dashboard statistics
- Submit expenses
- Approve expenses (when created)
- Access analytics
- Manage company settings

### 3. Submit Your First Expense

1. Click "Submit Expense" from dashboard
2. Fill in:
   - Amount: 100.00
   - Currency: USD
   - Category: Travel
   - Description: Business trip to client office
   - Date: Today's date
3. Click "Submit Expense"

✅ Expense submitted and pending approval!

### 4. Test Approval Workflow

Since you're the only user, you'll need to:
1. Create another user account as employee
2. Have employee submit expense
3. Login as admin to approve

Or for demo purposes, the system auto-approves single-user expenses.

---

## Testing the System

### Test Scenarios

#### Scenario 1: Employee Expense Submission
1. Logout from admin
2. Signup new employee account
3. Submit expense as employee
4. Logout
5. Login as admin
6. Navigate to Approvals
7. Approve/reject expense

#### Scenario 2: Multi-Currency Support
1. Submit expense in EUR/GBP/JPY
2. View conversion to company currency
3. Check analytics dashboard

#### Scenario 3: Receipt OCR (Future Enhancement)
1. Upload receipt image
2. Wait for OCR processing
3. Verify auto-filled fields

---

## Troubleshooting

### Backend won't start

**Error: MongoDB connection failed**
- Verify MONGODB_URI in .env
- Check MongoDB Atlas network access allows your IP
- Ensure database user has read/write permissions

**Error: Port 5000 already in use**
- Change PORT in .env to another port (e.g., 5001)
- Update FRONTEND_URL proxy in vite.config.js

### Frontend won't start

**Error: Cannot connect to backend**
- Ensure backend is running
- Check VITE_API_URL in frontend/.env.local
- Verify CORS settings in backend

**Error: Module not found**
- Run `npm install` again
- Delete node_modules and reinstall: `rm -rf node_modules; npm install`

### Login issues

**Token errors**
- Clear browser localStorage
- Delete cookies
- Try incognito/private browsing mode

---

## MongoDB Setup (Free Tier)

1. Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas/register)
2. Create free account
3. Create new cluster (M0 Free tier)
4. Create database user (username/password)
5. Whitelist IP: 0.0.0.0/0 (allow all IPs for testing)
6. Get connection string
7. Replace `<password>` with your user password
8. Add to .env as MONGODB_URI

Example:
```
mongodb+srv://myuser:mypassword@cluster0.abc123.mongodb.net/reimbursement?retryWrites=true&w=majority
```

---

## Currency API Setup (Free)

1. Go to [ExchangeRate-API](https://www.exchangerate-api.com/)
2. Sign up for free account
3. Get your API key from dashboard
4. Add to .env as EXCHANGE_RATE_API_KEY

Free tier includes:
- 1,500 requests/month
- All major currencies
- Real-time rates

---

## Next Steps

### Phase 1 (Core Features) ✅
- [x] User authentication
- [x] Expense submission
- [x] Basic approvals
- [x] Dashboard UI
- [x] Glassmorphism design

### Phase 2 (Advanced Features) 🚧
- [ ] Complete Three.js 3D dashboard
- [ ] Real-time WebSocket updates
- [ ] Email notifications
- [ ] Advanced analytics charts
- [ ] Receipt OCR integration
- [ ] Export reports (PDF/CSV)

### Phase 3 (Production Ready) 📋
- [ ] Unit tests (Jest, React Testing Library)
- [ ] E2E tests (Playwright/Cypress)
- [ ] CI/CD pipeline
- [ ] Production deployment
- [ ] Performance optimization
- [ ] Security audit

---

## Development Tips

### Hot Reload
Both frontend and backend support hot reload:
- Backend: nodemon watches for changes
- Frontend: Vite HMR updates instantly

### Database Management
Use MongoDB Compass (free GUI):
1. Download from mongodb.com/products/compass
2. Connect using your MONGODB_URI
3. Browse collections, run queries

### API Testing
Use Postman or Thunder Client:
- Import endpoints from documentation
- Set Authorization header: `Bearer <token>`
- Test all CRUD operations

### Code Quality
Run linters before committing:
```bash
# Backend
cd backend
npm run lint

# Frontend
cd frontend
npm run lint
```

---

## Support & Resources

### Documentation
- Backend API: See README.md API Endpoints section
- Frontend Components: Check component JSDoc comments
- Database Schema: Review models/ folder

### Common Issues
- Check console logs for errors
- Verify environment variables are set
- Ensure both servers are running
- Clear browser cache if UI issues occur

### Getting Help
- Review error messages carefully
- Search GitHub issues
- Check stack traces in terminal
- Use browser DevTools Network tab

---

**🎉 You're all set! Start building your reimbursement management system!**

For detailed information, see the main README.md file.
