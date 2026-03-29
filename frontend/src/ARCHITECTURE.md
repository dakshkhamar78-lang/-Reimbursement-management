# 🏗️ Frontend Architecture - Enhanced Folder Structure

## Current Structure ✅
```
frontend/src/
├── App.jsx
├── main.jsx
├── pages/
│   ├── Analytics/
│   ├── Approvals/
│   ├── Auth/
│   ├── Dashboard/
│   └── Expenses/
├── services/
├── store/
└── styles/
```

## Enhanced Structure (Phase 3) 🚀

```
frontend/src/
├── App.jsx
├── main.jsx
│
├── assets/              # Static assets
│   ├── images/
│   ├── icons/
│   └── threejs/        # 3D models, textures
│
├── components/          # Reusable UI components
│   ├── common/         # Generic components
│   │   ├── Button/
│   │   ├── Card/
│   │   ├── Modal/
│   │   ├── Table/
│   │   ├── Input/
│   │   ├── Select/
│   │   ├── Badge/
│   │   ├── Avatar/
│   │   └── Loading/
│   │
│   ├── layout/         # Layout components
│   │   ├── Sidebar/
│   │   ├── Header/
│   │   ├── Footer/
│   │   └── PageLayout/
│   │
│   ├── dashboard/      # Dashboard widgets
│   │   ├── StatsCard/
│   │   ├── ChartWidget/
│   │   ├── RecentActivity/
│   │   └── QuickActions/
│   │
│   ├── expenses/       # Expense-specific components
│   │   ├── ExpenseForm/
│   │   ├── ExpenseList/
│   │   ├── ExpenseCard/
│   │   ├── ExpenseFilters/
│   │   ├── ReceiptUpload/
│   │   └── OCRScanner/
│   │
│   ├── approvals/      # Approval components
│   │   ├── ApprovalBoard/
│   │   ├── ApprovalCard/
│   │   ├── ApprovalDecision/
│   │   └── ApprovalFlowBuilder/
│   │
│   ├── analytics/      # Analytics components
│   │   ├── TrendChart/
│   │   ├── CategoryPieChart/
│   │   ├── Leaderboard/
│   │   └── MetricsGrid/
│   │
│   └── threejs/        # Three.js components
│       ├── ParticleBackground/
│       ├── FloatingShapes/
│       ├── InteractiveCard/
│       └── AnimatedLogo/
│
├── config/             # Configuration files
│   ├── constants.js
│   ├── routes.js
│   └── theme.js
│
├── hooks/              # Custom React hooks
│   ├── useAuth.js
│   ├── useExpenses.js
│   ├── useApprovals.js
│   ├── useAnalytics.js
│   ├── useUsers.js
│   ├── useCompany.js
│   ├── useLocalStorage.js
│   └── useDebounce.js
│
├── pages/              # Page components (routes)
│   ├── Auth/
│   │   ├── Login.jsx
│   │   ├── Signup.jsx
│   │   └── ForgotPassword.jsx
│   │
│   ├── Dashboard/
│   │   ├── AdminDashboard.jsx
│   │   ├── ManagerDashboard.jsx
│   │   └── EmployeeDashboard.jsx
│   │
│   ├── Expenses/
│   │   ├── ExpenseList.jsx
│   │   ├── SubmitExpense.jsx
│   │   └── ExpenseDetail.jsx
│   │
│   ├── Approvals/
│   │   ├── ApprovalBoard.jsx
│   │   └── ApprovalHistory.jsx
│   │
│   ├── Analytics/
│   │   ├── Overview.jsx
│   │   ├── Reports.jsx
│   │   └── Insights.jsx
│   │
│   ├── Users/
│   │   ├── UserManagement.jsx
│   │   └── UserDetail.jsx
│   │
│   └── Settings/
│       ├── CompanySettings.jsx
│       └── ProfileSettings.jsx
│
├── services/           # API service layer
│   ├── api.js          # Axios instance + interceptors
│   ├── authService.js
│   ├── expenseService.js
│   ├── approvalService.js
│   ├── analyticsService.js
│   ├── userService.js
│   ├── companyService.js
│   └── uploadService.js
│
├── store/              # Zustand state management
│   ├── useAuthStore.js
│   ├── useExpenseStore.js
│   ├── useApprovalStore.js
│   ├── useAnalyticsStore.js
│   ├── useUserStore.js
│   ├── useCompanyStore.js
│   └── index.js        # Store exports
│
├── styles/             # Global styles
│   ├── globals.css
│   ├── glassmorphism.css
│   └── animations.css
│
├── utils/              # Utility functions
│   ├── formatters.js   # Currency, date formatting
│   ├── validators.js   # Form validation
│   ├── helpers.js      # General helpers
│   └── calculations.js # Math utilities
│
└── middleware/         # Route protection
    └── authMiddleware.jsx
```

---

## Implementation Plan

### Step 1: Create Enhanced Services ⭐ CURRENT
- Upgrade API service with interceptors
- Add error handling utilities
- Create request/response transformers

### Step 2: Create Zustand Stores
- Expense store (CRUD operations)
- Approval store (workflow management)
- Analytics store (dashboard data)
- User store (user management)
- Company store (company settings)

### Step 3: Create Custom Hooks
- useAuth (authentication wrapper)
- useExpenses (expense operations)
- useApprovals (approval workflow)
- useAnalytics (dashboard metrics)
- useUsers (user management)

### Step 4: Create Common Components
- Glassmorphic cards
- Animated buttons
- Loading states
- Error boundaries

### Step 5: Setup Route Protection
- Public vs Private routes
- Role-based route guards
- Redirect logic

---

## State Management Strategy

### Zustand Store Pattern:
```javascript
// Store structure
const use[Feature]Store = create((set, get) => ({
  // State
  items: [],
  loading: false,
  error: null,
  
  // Actions
  fetchItems: async () => { ... },
  createItem: async (data) => { ... },
  updateItem: async (id, data) => { ... },
  deleteItem: async (id) => { ... },
  
  // Selectors (computed values)
  getFilteredItems: () => { ... },
  getTotalCount: () => { ... },
}));
```

### Service Layer Pattern:
```javascript
// API service pattern
export const [feature]Service = {
  getAll: (params) => api.get('/endpoint', { params }),
  getById: (id) => api.get(`/endpoint/${id}`),
  create: (data) => api.post('/endpoint', data),
  update: (id, data) => api.put(`/endpoint/${id}`, data),
  delete: (id) => api.delete(`/endpoint/${id}`),
};
```

---

## Key Features

### 1. **Centralized API Handling**
- Single axios instance with interceptors
- Automatic token refresh
- Global error handling
- Request/response logging

### 2. **Optimistic Updates**
- UI updates before API confirmation
- Rollback on failure
- Better UX perception

### 3. **Caching Strategy**
- In-memory cache for frequently accessed data
- Stale-while-revalidate pattern
- Manual cache invalidation

### 4. **Role-Based UI**
- Component-level role checks
- Conditional rendering
- Permission-based features

### 5. **Three.js Integration Ready**
- Dedicated component folder
- Canvas container setup
- Performance optimizations

---

## Next Steps

1. ✅ Create enhanced service layer
2. ⏳ Build Zustand stores
3. ⏳ Implement custom hooks
4. ⏳ Create common components
5. ⏳ Setup route protection

This architecture supports:
- Scalability (easy to add features)
- Maintainability (clear separation)
- Performance (optimized rendering)
- Developer Experience (intuitive patterns)
