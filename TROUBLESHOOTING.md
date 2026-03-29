# 🔧 Connection Error Troubleshooting Guide

## Issue: "Cannot connect to server. Please ensure the backend is running on port 5000."

---

## ✅ Quick Fix Steps

### Step 1: Verify Backend is Running

Open a **NEW terminal** and run:

```bash
cd "c:\hackthon\Reimbursement management 1\backend"
npm run dev
```

**Expected Output:**
```
╔════════════════════════════════════════════════════╗
║                                                    ║
║   🚀 Reimbursement Management API                  ║
║                                                    ║
║   Server running on port 5000                     ║
║   Environment: development                       ║
║                                                    ║
╚════════════════════════════════════════════════════╝
✅ MongoDB Connected: [cluster-name]
```

❌ **If you see errors:**
- **MongoDB connection error**: Check your `.env` file has correct MongoDB URI
- **Port in use**: Kill process on port 5000 or change PORT in `.env`
- **Module not found**: Run `npm install` first

---

### Step 2: Test Backend Connection

#### Option A: Use the Test Page (Recommended)

1. Open in browser: `file:///c:/hackthon/Reimbursement%20management%201/test-backend.html`
2. Click "Test Health Endpoint"
3. If success → Backend is working!
4. If failed → See error details for specific issue

#### Option B: Manual Browser Test

Open browser and go to:
```
http://localhost:5000/api/health
```

**Expected Response:**
```json
{
  "success": true,
  "message": "API is running",
  "timestamp": "2026-03-29T..."
}
```

❌ **If page doesn't load:**
- Backend is NOT running → Go to Step 1
- Firewall blocking port 5000
- Wrong port (check `.env` file)

#### Option C: Command Line Test

**PowerShell:**
```powershell
Invoke-WebRequest -Uri http://localhost:5000/api/health
```

**Command Prompt:**
```cmd
curl http://localhost:5000/api/health
```

---

### Step 3: Check Frontend Configuration

The frontend should call: `http://localhost:5000/api/auth/signup`

**Common Issues:**

1. ❌ **Wrong Port (4000 instead of 5000)**
   - Fixed in Signup.jsx line 67
   - Should be: `'http://localhost:5000/api/auth/signup'`

2. ❌ **CORS Not Enabled**
   - Check `backend/server.js` has CORS middleware
   - Should include: `app.use(cors({ origin: 'http://localhost:5173', credentials: true }))`

3. ❌ **Browser Cache**
   - Hard refresh: `Ctrl + Shift + R` (Windows) or `Cmd + Shift + R` (Mac)
   - Clear cache and reload

---

### Step 4: Inspect Browser Console

1. Press `F12` to open DevTools
2. Go to **Console** tab
3. Try to signup again
4. Look for error messages

**What to look for:**

✅ **Good signs:**
```
📤 Sending signup request: {...}
📥 Signup response: {...}
✅ Signup successful! Redirecting to dashboard...
```

❌ **Error patterns:**

**A. Network Error / Failed to fetch**
```
TypeError: Failed to fetch
    at Signup.jsx:67
```
→ Backend not running or wrong URL

**B. CORS Error**
```
Access to XMLHttpRequest at 'http://localhost:5000/api/auth/signup' 
from origin 'http://localhost:5173' has been blocked by CORS policy
```
→ CORS not configured in backend

**C. 404 Not Found**
```
POST http://localhost:5000/api/auth/signup 404 (Not Found)
```
→ Wrong endpoint path or routes not mounted

**D. 500 Internal Server Error**
```
POST http://localhost:5000/api/auth/signup 500 (Internal Server Error)
```
→ Backend error - check backend terminal logs

---

## 🔍 Detailed Diagnostics

### Backend Terminal Logs

When you submit signup form, backend should log:

```
📝 Signup request received: {
  firstName: 'John',
  lastName: 'Doe',
  email: 'john@example.com',
  password: 'securepass123',
  companyName: 'Test Corp',
  country: 'US'
}
✅ Creating company: Test Corp in country: US
✅ Company created: 65f1234567890abcdef12345
✅ Creating admin user: john@example.com
✅ User created: 65f1234567890abcdef12346
✅ Default roles created
✅ Signup successful for: john@example.com
```

❌ **If you see errors:**

```
❌ Missing required fields: {...}
```
→ Frontend not sending all fields

```
❌ Signup error: [error message]
```
→ Database or validation error

```
❌ User already exists: john@example.com
```
→ Email already registered

---

### Frontend Console Logs

With the fixed code, you should see:

```
🔍 Checking backend connection...
✅ Backend connection successful: {...}
✅ Backend is reachable
📤 Sending signup request: {...}
📥 Signup response: {...}
✅ Signup successful! Redirecting to dashboard...
```

---

## 🛠️ Common Solutions

### Solution 1: Restart Everything

```bash
# Stop all servers (Ctrl+C in each terminal)

# Start backend
cd "c:\hackthon\Reimbursement management 1\backend"
npm run dev

# In NEW terminal, start frontend
cd "c:\hackthon\Reimbursement management 1\frontend"
npm run dev
```

---

### Solution 2: Check Port Availability

**Windows PowerShell:**
```powershell
netstat -ano | findstr :5000
```

If something is using port 5000:
```powershell
taskkill /PID <PID_NUMBER> /F
```

Or change port in `backend/.env`:
```
PORT=5001  # Change to different port
```

Then update frontend to call: `http://localhost:5001`

---

### Solution 3: Install Dependencies

```bash
cd "c:\hackthon\Reimbursement management 1\backend"
npm install

cd "../frontend"
npm install
```

---

### Solution 4: Check MongoDB Connection

1. Open `backend/.env`
2. Verify `MONGODB_URI` is valid:

```env
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/database?retryWrites=true&w=majority
```

3. Test connection in backend terminal - should show:
```
✅ MongoDB Connected: [cluster-name]
```

---

## 🎯 Verification Checklist

Before signup will work, ALL must be true:

- [ ] Backend terminal shows "Server running on port 5000"
- [ ] Backend terminal shows "✅ MongoDB Connected"
- [ ] No errors in backend terminal
- [ ] Can access http://localhost:5000/api/health in browser
- [ ] Frontend running on http://localhost:5173
- [ ] Browser console shows no CORS errors
- [ ] Signup form sends to port 5000 (not 4000)
- [ ] All required fields filled in signup form

---

## 📞 Still Having Issues?

### Collect This Information:

1. **Backend Status:**
   - Is it running? Yes/No
   - What port? ____
   - MongoDB connected? Yes/No
   - Any errors in terminal? Paste here: ________

2. **Frontend Status:**
   - What URL in browser? ________
   - Any console errors? Paste here: ________
   - Network tab - what's the request URL? ________

3. **Test Results:**
   - Health check result: ________
   - Error message text: ________

### Emergency Workaround

If nothing else works, you can test with this direct curl command:

```bash
curl -X POST http://localhost:5000/api/auth/signup \
  -H "Content-Type: application/json" \
  -d "{
    \"firstName\": \"Test\",
    \"lastName\": \"User\",
    \"email\": \"test@example.com\",
    \"password\": \"testpass123\",
    \"companyName\": \"Test Corp\",
    \"country\": \"US\"
  }"
```

If THIS works but frontend doesn't → It's definitely a frontend configuration issue

---

## ✨ Success Indicators

You'll know everything is working when:

1. ✅ Green banner appears at top: "Backend Connected - Server running on port 5000"
2. ✅ No red error banners
3. ✅ Form submission redirects to dashboard
4. ✅ Tokens stored in localStorage
5. ✅ Backend logs show successful user creation

---

**Last Updated:** 2026-03-29  
**Version:** 2.0 (with connection status indicator)
