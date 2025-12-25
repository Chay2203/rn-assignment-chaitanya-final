# Pocket Expenses

A full-stack mobile expense tracking application built with React Native and Node.js. Features a clean, minimal UI with Poppins typography and an optimized backend with caching and rate limiting.

---

## Tech Stack

### Frontend

- React Native (Expo SDK 54)
- Expo Router (File-based navigation)
- Poppins Font Family (@expo-google-fonts/poppins)
- AsyncStorage (Local data persistence)
- Context API (State management)

### Backend

- Node.js with Express.js
- MongoDB with Mongoose ODM
- JWT Authentication
- express-validator (Input validation)
- express-rate-limit (Rate limiting)
- In-memory user caching

---

## Features

### User Authentication

- User registration with email validation
- Secure login with JWT tokens (30-day expiry)
- Token persistence using AsyncStorage
- Password change functionality
- Logout with token cleanup
- Rate limiting on auth endpoints (10 requests/15 min)

### Expense Management

- Add new expenses with amount, category, payment method, and description
- View all expenses with category filters
- Edit existing expenses
- Delete expenses with confirmation
- Offline support with local storage and bulk sync capability

### Categories

- Food
- Transport
- Shopping
- Entertainment
- Bills
- Health
- Education
- Other

### Payment Methods

- Cash
- Credit Card
- Debit Card
- UPI
- Net Banking
- Wallet

### Statistics and Insights

- Daily expense summary
- Monthly expense breakdown
- Category-wise spending analysis with progress bars
- Bar chart visualization
- Spending insights comparing current vs previous month
- Percentage change indicators

---

## Design System

### Typography

The app uses the **Poppins** font family across all screens:

| Weight    | Usage                    |
| --------- | ------------------------ |
| Light     | Currency symbols         |
| Regular   | Body text, labels        |
| Medium    | Buttons, navigation      |
| SemiBold  | Headings, amounts        |
| Bold      | Display text, key values |

### Color Palette

| Color         | Hex       | Usage                    |
| ------------- | --------- | ------------------------ |
| Primary       | `#5C6BC0` | Buttons, active states   |
| Primary Light | `#E8EAF6` | Backgrounds, badges      |
| Text          | `#1A1D21` | Primary text             |
| Text Secondary| `#6B7280` | Secondary text           |
| Background    | `#FAFBFC` | Screen backgrounds       |
| Surface       | `#FFFFFF` | Cards, inputs            |
| Success       | `#10B981` | Positive indicators      |
| Error         | `#EF4444` | Negative indicators      |

### Category Colors

Each category has a unique color scheme for visual distinction:
- Food: Red
- Transport: Green
- Shopping: Indigo
- Entertainment: Purple
- Bills: Amber
- Health: Cyan
- Education: Violet
- Other: Gray

---

## App Screens

### Authentication Flow

1. **Splash Screen** - Minimal branding with wallet icon and tagline
2. **Login Screen** - Clean form with icon inputs
3. **Signup Screen** - Registration with password confirmation

### Main App (Tab Navigation)

| Tab      | Screen       | Description                                                                                   |
| -------- | ------------ | --------------------------------------------------------------------------------------------- |
| Home     | Dashboard    | Balance card, today's spending badge, quick stats grid, recent transactions                   |
| History  | Expense List | Horizontal filter chips, expense cards with category colors, long-press to delete             |
| Add (+)  | Add Expense  | Large amount input, category grid, payment method chips                                       |
| Stats    | Statistics   | Period tabs, bar chart, category breakdown with progress bars, insights                       |
| Profile  | Settings     | Avatar card, settings menu, bottom sheet password modal                                       |

---

## API Endpoints

### Authentication

| Method | Endpoint                  | Description                 | Rate Limit    |
| ------ | ------------------------- | --------------------------- | ------------- |
| POST   | /api/auth/register        | Register new user           | 10 req/15 min |
| POST   | /api/auth/login           | Login and receive JWT token | 10 req/15 min |
| GET    | /api/auth/me              | Get current user profile    | 100 req/15 min|
| PUT    | /api/auth/profile         | Update user profile         | 100 req/15 min|
| PUT    | /api/auth/change-password | Change password             | 100 req/15 min|

### Expenses

| Method | Endpoint          | Description                                                             |
| ------ | ----------------- | ----------------------------------------------------------------------- |
| POST   | /api/expenses     | Create new expense (validated)                                          |
| GET    | /api/expenses     | Get all expenses (supports filters: category, startDate, endDate, page) |
| GET    | /api/expenses/:id | Get single expense                                                      |
| PUT    | /api/expenses/:id | Update expense (validated)                                              |
| DELETE | /api/expenses/:id | Delete expense                                                          |

### Statistics

| Method | Endpoint                       | Description                                |
| ------ | ------------------------------ | ------------------------------------------ |
| GET    | /api/expenses/stats/daily      | Get daily expense summary (aggregated)     |
| GET    | /api/expenses/stats/monthly    | Get monthly breakdown with category totals |
| GET    | /api/expenses/stats/categories | Get category-wise aggregation              |
| GET    | /api/expenses/stats/insights   | Get spending comparison insights           |

### Sync

| Method | Endpoint           | Description                          |
| ------ | ------------------ | ------------------------------------ |
| POST   | /api/expenses/sync | Bulk sync offline expenses (max 100) |

---

## Project Structure

```
pocket-expenses/
├── backend/
│   ├── config/
│   │   └── db.js              # MongoDB connection
│   ├── middleware/
│   │   └── auth.js            # JWT auth with user caching
│   ├── models/
│   │   ├── User.js
│   │   └── Expense.js
│   ├── routes/
│   │   ├── auth.js            # Auth routes with validation
│   │   └── expenses.js        # Expense routes with aggregation
│   ├── server.js              # Express app with rate limiting
│   ├── .env
│   └── package.json
│
└── expense-app/
    ├── app/
    │   ├── (auth)/
    │   │   ├── _layout.tsx
    │   │   ├── splash.tsx     # Animated splash
    │   │   ├── login.tsx      # Login form
    │   │   └── signup.tsx     # Registration form
    │   ├── (tabs)/
    │   │   ├── _layout.tsx    # Tab navigation
    │   │   ├── index.tsx      # Home dashboard
    │   │   ├── expenses.tsx   # Expense list
    │   │   ├── add.tsx        # Add expense form
    │   │   ├── stats.tsx      # Statistics
    │   │   └── profile.tsx    # Profile & settings
    │   ├── _layout.tsx        # Root layout with font loading
    │   └── index.tsx          # Auth redirect
    ├── constants/
    │   ├── theme.ts           # Colors, fonts, spacing, shadows
    │   └── categories.ts      # Category definitions
    ├── context/
    │   └── AuthContext.tsx    # Auth state management
    ├── services/
    │   └── api.ts             # API client
    └── package.json
```

---

## Setup Instructions

### Backend

1. Navigate to backend folder

   ```bash
   cd backend
   ```

2. Install dependencies

   ```bash
   npm install
   ```

3. Create .env file with the following variables

   ```env
   PORT=3000
   MONGO_URI=your_mongodb_connection_string
   JWT_SECRET=your_secret_key
   ```

4. Start the server
   ```bash
   npm start
   ```

### Frontend

1. Navigate to expense-app folder

   ```bash
   cd expense-app
   ```

2. Install dependencies

   ```bash
   npm install
   ```

3. Update API URL in services/api.ts if needed (for physical device testing, use your machine IP)

4. Start Expo

   ```bash
   npx expo start
   ```

5. Scan QR code with Expo Go app or run on simulator

---

## Backend Optimizations

### User Caching

- In-memory cache for authenticated user data
- 5-minute TTL with automatic cleanup
- Reduces database queries on protected routes
- Cache invalidation on profile updates

### MongoDB Aggregation

All stats endpoints use optimized aggregation pipelines:

- **$facet** for parallel data processing
- Single query for pagination + count
- Combined current/last month insights query
- Bulk operations for sync endpoint

### Input Validation

Using `express-validator` for all endpoints:

- Amount: 0.01 - 1,000,000
- Category: Must be valid enum
- Payment method: Must be valid enum
- Description: Max 200 characters
- Email: Valid format with normalization
- Password: 6-100 characters

### Rate Limiting

- General: 100 requests per 15 minutes
- Auth endpoints: 10 requests per 15 minutes
- Request body limit: 10KB

---

## Data Models

### User

| Field     | Type   | Description           |
| --------- | ------ | --------------------- |
| name      | String | Required, 2-50 chars  |
| email     | String | Required, unique      |
| password  | String | Hashed with bcrypt    |
| currency  | String | Default: USD          |
| createdAt | Date   | Auto-generated        |

### Expense

| Field         | Type     | Description                |
| ------------- | -------- | -------------------------- |
| user          | ObjectId | Reference to User          |
| amount        | Number   | Required, 0.01 - 1,000,000 |
| category      | String   | Enum of 8 categories       |
| paymentMethod | String   | Enum of 6 methods          |
| description   | String   | Optional, max 200 chars    |
| date          | Date     | Default: current date      |
| syncStatus    | String   | synced/pending             |
| localId       | String   | For offline sync           |

**Indexes:**
- `(user, date)` - For date range queries
- `(user, category)` - For category filtering

---

## Security

- Passwords hashed using bcrypt (10 rounds)
- JWT tokens expire after 30 days
- Protected routes require valid Bearer token
- User can only access their own expenses
- Rate limiting prevents brute force attacks
- Input validation prevents injection attacks
- Request body size limited to 10KB

---

## Offline Support

The app stores expenses locally using AsyncStorage when offline. When connectivity is restored, pending expenses can be synced to the server using the bulk sync endpoint. Each local expense has a unique localId to prevent duplicates during sync. Maximum 100 expenses per sync request.
