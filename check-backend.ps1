# Backend Connection Diagnostic Script
# Run this to check if everything is set up correctly

Write-Host "╔════════════════════════════════════════════════════╗" -ForegroundColor Cyan
Write-Host "║                                                    ║" -ForegroundColor Cyan
Write-Host "║   🔍 Backend Connection Diagnostic Tool           ║" -ForegroundColor Cyan
Write-Host "║                                                    ║" -ForegroundColor Cyan
Write-Host "╚════════════════════════════════════════════════════╝" -ForegroundColor Cyan
Write-Host ""

# Test 1: Check if backend process is running
Write-Host "[1/5] Checking if backend is running..." -ForegroundColor Yellow
$backendProcess = Get-Process | Where-Object { $_.ProcessName -like "*node*" }
if ($backendProcess) {
    Write-Host "✅ Node.js processes found:" -ForegroundColor Green
    $backendProcess | ForEach-Object { Write-Host "   - $($_.ProcessName) (PID: $($_.Id))" }
} else {
    Write-Host "❌ No Node.js processes found!" -ForegroundColor Red
    Write-Host "   → Start backend: cd backend; npm run dev" -ForegroundColor Yellow
}
Write-Host ""

# Test 2: Check port 5000
Write-Host "[2/5] Checking port 5000..." -ForegroundColor Yellow
$port5000 = Get-NetTCPConnection -LocalPort 5000 -ErrorAction SilentlyContinue
if ($port5000) {
    Write-Host "✅ Port 5000 is in use by PID: $($port5000.OwningProcess)" -ForegroundColor Green
    $process = Get-Process -Id $port5000.OwningProcess -ErrorAction SilentlyContinue
    if ($process) {
        Write-Host "   Process: $($process.ProcessName)"
    }
} else {
    Write-Host "❌ Port 5000 is not in use!" -ForegroundColor Red
    Write-Host "   → Is backend running on a different port?" -ForegroundColor Yellow
}
Write-Host ""

# Test 3: Test health endpoint
Write-Host "[3/5] Testing health endpoint..." -ForegroundColor Yellow
try {
    $response = Invoke-WebRequest -Uri "http://localhost:5000/api/health" -UseBasicParsing -TimeoutSec 5
    if ($response.StatusCode -eq 200) {
        Write-Host "✅ Health check passed! Status: $($response.StatusCode)" -ForegroundColor Green
        Write-Host "   Response: $($response.Content)" -ForegroundColor Gray
    } else {
        Write-Host "⚠️ Health check returned unexpected status: $($response.StatusCode)" -ForegroundColor Yellow
    }
} catch {
    Write-Host "❌ Cannot reach backend at http://localhost:5000" -ForegroundColor Red
    Write-Host "   Error: $($_.Exception.Message)" -ForegroundColor Yellow
    
    # Try common alternative ports
    Write-Host "   Checking alternative ports..." -ForegroundColor Gray
    foreach ($port in @(4000, 3000, 8000, 5001)) {
        try {
            $altResponse = Invoke-WebRequest -Uri "http://localhost:$port/api/health" -UseBasicParsing -TimeoutSec 2 -ErrorAction Stop
            Write-Host "   ⚠️ Found backend on port $port instead!" -ForegroundColor Yellow
        } catch {
            # Port not responding
        }
    }
}
Write-Host ""

# Test 4: Check MongoDB connection
Write-Host "[4/5] Checking MongoDB..." -ForegroundColor Yellow
if (Test-Path "backend\.env") {
    $mongoUri = Get-Content "backend\.env" | Select-String "MONGODB_URI" | Select-Object -First 1
    if ($mongoUri) {
        Write-Host "✅ MongoDB URI found in .env file" -ForegroundColor Green
        Write-Host "   $mongoUri" -ForegroundColor Gray
        
        # Check if it's the placeholder
        if ($mongoUri -like "*your-connection-string*") {
            Write-Host "⚠️ MongoDB URI looks like placeholder!" -ForegroundColor Yellow
            Write-Host "   → Update MONGODB_URI in backend/.env with real connection string" -ForegroundColor Yellow
        }
    } else {
        Write-Host "❌ MONGODB_URI not found in .env" -ForegroundColor Red
    }
} else {
    Write-Host "❌ backend\.env file not found!" -ForegroundColor Red
}
Write-Host ""

# Test 5: Check frontend configuration
Write-Host "[5/5] Checking frontend configuration..." -ForegroundColor Yellow
if (Test-Path "frontend\.env") {
    Write-Host "✅ Frontend .env exists" -ForegroundColor Green
    $apiUrl = Get-Content "frontend\.env" | Select-String "VITE_API_URL" | Select-Object -First 1
    if ($apiUrl) {
        Write-Host "   API URL configured: $apiUrl" -ForegroundColor Green
    }
} else {
    Write-Host "⚠️ Frontend .env not found (using default localhost:5000)" -ForegroundColor Yellow
}

if (Test-Path "frontend\src\services\api.js") {
    $apiContent = Get-Content "frontend\src\services\api.js" -Raw
    if ($apiContent -like "*localhost:5000*") {
        Write-Host "✅ API service configured for port 5000" -ForegroundColor Green
    } elseif ($apiContent -like "*localhost:4000*") {
        Write-Host "❌ API service still using old port 4000!" -ForegroundColor Red
        Write-Host "   → Fix applied but may need page refresh" -ForegroundColor Yellow
    }
}
Write-Host ""

# Summary
Write-Host "══════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host "DIAGNOSIS COMPLETE" -ForegroundColor Cyan
Write-Host "══════════════════════════════════════════════════════" -ForegroundColor Cyan

if ($port5000) {
    Write-Host "✅ Backend appears to be running on port 5000" -ForegroundColor Green
    Write-Host ""
    Write-Host "Next steps:" -ForegroundColor Cyan
    Write-Host "1. Open test page: file:///c:/hackthon/Reimbursement%20management%201/test-backend.html" -ForegroundColor White
    Write-Host "2. Try signing up from the frontend" -ForegroundColor White
    Write-Host "3. Check browser console (F12) for detailed logs" -ForegroundColor White
} else {
    Write-Host "❌ Backend does not appear to be running" -ForegroundColor Red
    Write-Host ""
    Write-Host "To fix:" -ForegroundColor Cyan
    Write-Host "1. Open terminal:" -ForegroundColor White
    Write-Host "   cd `"c:\hackthon\Reimbursement management 1\backend`"" -ForegroundColor Gray
    Write-Host "   npm run dev" -ForegroundColor Gray
    Write-Host ""
    Write-Host "2. Wait for 'MongoDB Connected' message" -ForegroundColor White
    Write-Host "3. Try again" -ForegroundColor White
}

Write-Host ""
Write-Host 'For detailed troubleshooting, see: TROUBLESHOOTING.md' -ForegroundColor Gray
Write-Host ""
