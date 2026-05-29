# Weighbridge Dashboard

A comprehensive web-based dashboard for monitoring and analyzing palm oil estate weighbridge operations. Built with Next.js, TypeScript, Prisma ORM, and Microsoft SQL Server.

---

## Table of Contents

- [Overview](../../Downloads/README.md#overview)
- [Tech Stack](../../Downloads/README.md#tech-stack)
- [Prerequisites](../../Downloads/README.md#prerequisites)
- [Project Setup](../../Downloads/README.md#project-setup)
- [Environment Configuration](../../Downloads/README.md#environment-configuration)
- [Database Setup](../../Downloads/README.md#database-setup)
- [Application Architecture](../../Downloads/README.md#application-architecture)
- [Directory Structure](../../Downloads/README.md#directory-structure)
- [API Reference](../../Downloads/README.md#api-reference)
- [Dashboard Features](../../Downloads/README.md#dashboard-features)
- [Troubleshooting](../../Downloads/README.md#troubleshooting)

---

## Overview

The Weighbridge Dashboard provides real-time monitoring and analytics for palm oil estate weighbridge operations including:

- **FFB (Fresh Fruit Bunches)** tonnage tracking by month and year
- **Trips IN / OUT** monitoring with tonnage totals
- **Product tonnage breakdown** across 20+ products
- **Variance analysis** between incoming and outgoing tonnage
- **Custom date range** filtering with estate and product filters
- **PDF and Excel** report generation *(upcoming)*
- **Multi-tenant** support with role-based access *(upcoming)*

---

## Tech Stack

| Category | Technology | Version |
|----------|-----------|---------|
| Framework | Next.js (App Router) | 16.1.6 |
| Language | TypeScript | ^5 |
| Database | Microsoft SQL Server | Express/Standard |
| ORM | Prisma | 5.22.0 |
| Styling | Tailwind CSS | ^3.4.1 |
| UI Components | shadcn/ui | Latest |
| Charts | Recharts | Latest |
| Icons | Lucide React | Latest |
| Date Handling | date-fns, react-day-picker | Latest |
| PDF Reports | Puppeteer | Latest *(upcoming)* |
| Excel Reports | exceljs | Latest *(upcoming)* |
| Auth | NextAuth.js v5 | Latest *(upcoming)* |

---

## Prerequisites

Before setting up the project, ensure the following are installed:

### Required Software

```
✅ Node.js v18.x or higher     → https://nodejs.org
✅ npm v9.x or higher          → Comes with Node.js
✅ Microsoft SQL Server        → Express Edition is sufficient
✅ SQL Server Management Studio (SSMS) → For database management
✅ Git                         → https://git-scm.com
```

### Verify Installations

```cmd
node --version      # Should show v18.x or higher
npm --version       # Should show v9.x or higher
```

---

## Project Setup

### Step 1: Clone or Copy Project

```cmd
REM Navigate to your desired directory (avoid paths with spaces)
cd C:\Projects

REM Copy project files (ensure no node_modules folder is copied)
```

> ⚠️ **Important:** Do NOT copy the `node_modules` or `.next` folders when transferring to a new machine.

### Step 2: Navigate to Project Root

```cmd
cd C:\Projects\weighbridge-dashboard
```

### Step 3: Clean Any Existing Build Artifacts

```cmd
REM Run this if there are any leftover files from another machine
rmdir /s /q node_modules
rmdir /s /q .next
del package-lock.json
```

### Step 4: Install All Dependencies

```cmd
npm install
```

### Step 5: Install Prisma

```cmd
npm install -D prisma@5.22.0
npm install @prisma/client@5.22.0
```

### Step 6: Install shadcn/ui Components

```cmd
npx shadcn@latest add button
npx shadcn@latest add card
npx shadcn@latest add select
npx shadcn@latest add popover
npx shadcn@latest add calendar
npx shadcn@latest add table
npx shadcn@latest add badge
npx shadcn@latest add separator
npx shadcn@latest add skeleton
npx shadcn@latest add command
```

### Step 7: Configure Environment Variables

```cmd
REM Create your .env file (see Environment Configuration section)
copy .env.example .env
REM Edit .env with your database credentials
```

### Step 8: Generate Prisma Client

```cmd
npm run prisma:generate
```

> ⚠️ **Note:** Always use `npm run prisma:generate` instead of `npx prisma generate` to avoid npx cache conflicts.

### Step 9: Start Development Server

```cmd
npm run dev
```

Visit: `http://localhost:3000`

---

## Environment Configuration

Create a `.env` file in the project root with the following:

```env
# ============================================
# Database Configuration
# ============================================

# SQL Server with named instance (recommended)
DATABASE_URL="sqlserver://YOUR_SERVER;database=WB_LKBC;user=sa;password=YOUR_PASSWORD;encrypt=false;trustServerCertificate=true;instanceName=SQLEXPRESS"

# Alternative formats:
# With backslash (escape required)
# DATABASE_URL="sqlserver://YOUR_SERVER\\SQLEXPRESS;database=WB_LKBC;user=sa;password=YOUR_PASSWORD;encrypt=false;trustServerCertificate=true"
#
# With specific port (find in SQL Server Config Manager)
# DATABASE_URL="sqlserver://YOUR_SERVER:49172;database=WB_LKBC;user=sa;password=YOUR_PASSWORD;encrypt=false;trustServerCertificate=true"
#
# With Windows Authentication
# DATABASE_URL="sqlserver://YOUR_SERVER;database=WB_LKBC;integratedSecurity=true;trustServerCertificate=true;instanceName=SQLEXPRESS"

# ============================================
# NextAuth Configuration (upcoming feature)
# ============================================
NEXTAUTH_SECRET="generate-a-random-secret-minimum-32-characters"
NEXTAUTH_URL="http://localhost:3000"

# ============================================
# Application
# ============================================
NODE_ENV="development"
```

### Finding Your SQL Server Connection Details

**Step 1:** Open SQL Server Management Studio (SSMS)

**Step 2:** Check your server name (shown at login screen)
- Named instance example: `IRGA-DIGITAL\SQLEXPRESS`
- Use `instanceName=SQLEXPRESS` in connection string instead of `\\SQLEXPRESS`

**Step 3:** Find your TCP port (if needed)
```sql
-- Run in SSMS to find active port
SELECT DISTINCT local_net_address, local_tcp_port
FROM sys.dm_exec_connections
WHERE local_net_address IS NOT NULL
```

---

## Database Setup

### SQL Server Configuration

#### 1. Enable SQL Server Authentication

```
1. Open SSMS → Connect to your server
2. Right-click server (top node) → Properties
3. Security tab → Select "SQL Server and Windows Authentication mode"
4. Click OK
5. Restart SQL Server service
```

#### 2. Enable and Configure `sa` Account

```sql
-- Run in SSMS
ALTER LOGIN sa ENABLE;
ALTER LOGIN sa WITH PASSWORD = 'YourStrongPassword';
ALTER SERVER ROLE sysadmin ADD MEMBER sa;
```

#### 3. Enable TCP/IP Protocol

```
1. Open SQL Server Configuration Manager
2. SQL Server Network Configuration → Protocols for SQLEXPRESS
3. Right-click TCP/IP → Enable
4. Double-click TCP/IP → IP Addresses tab
5. Scroll to IPAll → Set TCP Port to 1433
6. Restart SQL Server service
```

#### 4. Enable SQL Server Browser Service

```
1. Open Services (Win + R → services.msc)
2. Find "SQL Server Browser"
3. Right-click → Properties → Startup type: Automatic
4. Click Start → OK
```

#### 5. Firewall Rules (if needed)

```cmd
REM Run as Administrator
netsh advfirewall firewall add rule name="SQL Server" dir=in action=allow protocol=TCP localport=1433
netsh advfirewall firewall add rule name="SQL Browser" dir=in action=allow protocol=UDP localport=1434
```

### Database Schema

The application uses the `Weighbridge` SQL Server schema.

**Transaction Tables:**

| Table | Description |
|-------|-------------|
| `WBWeighingInOut` | Main transaction table with all weighing records |
| `WBInoutPrint` | Detailed print records with field/block breakdown |
| `NLFCS_Detail` | Field crop collection details |

**Master Tables:**

| Table | Description |
|-------|-------------|
| `WBProductMaster` | Product catalog (FFB, PKO, etc.) |
| `WBEstateDetails` | Estate information |
| `WBSupplier` | Supplier/customer master data |
| `WBVehicle` | Vehicle registration records |
| `Transporter` | Transporter company details |
| `Division` | Estate division information |
| `YOP` | Year of planting records |
| `BlockMaster` | Field block information |

### Key Column Reference

**`WBWeighingInOut` - Main Transaction Table:**

| Column | Type | Description |
|--------|------|-------------|
| `Id` | Int | Primary key |
| `WeighingDate` | Date | Date of weighing |
| `EstateID` | VarChar(50) | FK to WBEstateDetails |
| `ProductID` | VarChar(50) | FK to WBProductMaster |
| `Product_Type` | VarChar(50) | `Product_In` or `Product_Out` |
| `NetWeight` | Decimal(18,3) | Net weight in KG |
| `NoTrip` | Int | Trip number |
| `SupplierCustID` | VarChar(50) | FK to WBSupplier |
| `WBVehicleID` | VarChar(50) | FK to WBVehicle |
| `Transporter` | VarChar(100) | Transporter name |

### Test Database Connection

After setup, verify connection:

```cmd
npm run dev
```

Visit: `http://localhost:3000/api/test-db`

**Expected Response:**
```json
{
  "success": true,
  "message": "Database connection successful!",
  "data": {
    "totalWeighingRecords": 12345,
    "latestWeighing": { ... }
  }
}
```

---

## Application Architecture

### High-Level Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                        Browser                              │
│  ┌─────────────────────────────────────────────────────┐   │
│  │              React Components (Next.js)              │   │
│  │  Dashboard Page → Hooks → API Calls                  │   │
│  └─────────────────────────────────────────────────────┘   │
└────────────────────────┬────────────────────────────────────┘
                         │ HTTP (fetch)
┌────────────────────────▼────────────────────────────────────┐
│                     Next.js Server                          │
│  ┌─────────────────────────────────────────────────────┐   │
│  │               API Routes (App Router)                │   │
│  │  /api/dashboard → dashboard-queries.ts               │   │
│  │  /api/filters   → dashboard-queries.ts               │   │
│  └─────────────────────────────────────────────────────┘   │
└────────────────────────┬────────────────────────────────────┘
                         │ Prisma ORM
┌────────────────────────▼────────────────────────────────────┐
│              Microsoft SQL Server                           │
│  Schema: Weighbridge                                        │
│  Database: WB_LKBC                                          │
│  Instance: SQLEXPRESS                                       │
└─────────────────────────────────────────────────────────────┘
```

### Data Flow

```
User Interaction (Filter Change / Page Load)
        │
        ▼
useDashboard() Hook
        │
        ▼
fetch('/api/dashboard?startDate=...&endDate=...')
        │
        ▼
API Route Handler (app/api/dashboard/route.ts)
        │
        ▼
dashboard-queries.ts (Prisma $queryRaw)
        │
        ▼
SQL Server (Weighbridge.WBWeighingInOut)
        │
        ▼
Response → Transform Data → Update State → Re-render UI
```

### Component Architecture

```
app/dashboard/page.tsx (DashboardPage)
│
├── components/dashboard/DashboardFilters.tsx
│   ├── components/dashboard/DateRangePicker.tsx
│   ├── components/ui/select.tsx (Estate Filter)
│   └── components/dashboard/MultiSelect.tsx (Product Filter)
│
├── components/dashboard/MetricCards.tsx
│   ├── Card: Total Trips IN
│   ├── Card: Total Trips OUT
│   ├── Card: Tonnage Variance
│   └── Card: Net Movement
│
├── components/dashboard/TonnageChart.tsx
│   └── Recharts BarChart (Tonnage IN vs OUT)
│
├── components/dashboard/ProductBreakdown.tsx
│   └── Recharts PieChart (Product Distribution)
│
├── components/dashboard/VarianceTable.tsx
│   └── Monthly IN vs OUT vs Variance
│
├── components/dashboard/DashboardSkeleton.tsx
│   └── Loading state UI
│
└── components/dashboard/DashboardError.tsx
    └── Error state UI
```

### State Management

```
useDashboard() Hook (hooks/useDashboard.ts)
│
├── State: data (DashboardData | null)
├── State: products (Product[])
├── State: estates (Estate[])
├── State: loading (boolean)
├── State: error (string | null)
├── State: filters (DashboardFilters)
│   ├── dateRange: { startDate, endDate }
│   ├── estateId?: string
│   └── productIds?: string[]
│
├── Effect: fetchFilters() on mount
├── Effect: fetchDashboardData() on filters change
│
└── Returns: { data, products, estates, loading, error, filters, setFilters, refetch }
```

---

## Directory Structure

```
weighbridge-dashboard/
│
├── 📁 app/                              # Next.js App Router
│   ├── 📁 api/
│   │   ├── 📁 dashboard/
│   │   │   ├── 📄 route.ts              # GET /api/dashboard (all metrics)
│   │   │   ├── 📁 trips-in/
│   │   │   │   └── 📄 route.ts          # GET /api/dashboard/trips-in
│   │   │   ├── 📁 trips-out/
│   │   │   │   └── 📄 route.ts          # GET /api/dashboard/trips-out
│   │   │   └── 📁 variance/
│   │   │       └── 📄 route.ts          # GET /api/dashboard/variance
│   │   ├── 📁 filters/
│   │   │   ├── 📁 products/
│   │   │   │   └── 📄 route.ts          # GET /api/filters/products
│   │   │   └── 📁 estates/
│   │   │       └── 📄 route.ts          # GET /api/filters/estates
│   │   └── 📁 test-db/
│   │       └── 📄 route.ts              # GET /api/test-db
│   ├── 📁 dashboard/
│   │   └── 📄 page.tsx                  # Main dashboard page
│   ├── 📄 layout.tsx                    # Root HTML layout
│   ├── 📄 page.tsx                      # Root page (redirects to /dashboard)
│   └── 📄 globals.css                   # Global styles
│
├── 📁 components/
│   ├── 📁 dashboard/
│   │   ├── 📄 DateRangePicker.tsx       # Calendar date range picker
│   │   ├── 📄 DashboardFilters.tsx      # Filter bar component
│   │   ├── 📄 DashboardSkeleton.tsx     # Loading skeleton
│   │   ├── 📄 DashboardError.tsx        # Error display
│   │   ├── 📄 MetricCards.tsx           # KPI summary cards
│   │   ├── 📄 MultiSelect.tsx           # Multi-select dropdown
│   │   ├── 📄 ProductBreakdown.tsx      # Product pie chart
│   │   ├── 📄 TonnageChart.tsx          # IN vs OUT bar chart
│   │   └── 📄 VarianceTable.tsx         # Monthly variance table
│   └── 📁 ui/                           # shadcn/ui components
│       ├── 📄 button.tsx
│       ├── 📄 card.tsx
│       ├── 📄 select.tsx
│       ├── 📄 table.tsx
│       ├── 📄 badge.tsx
│       ├── 📄 calendar.tsx
│       ├── 📄 popover.tsx
│       ├── 📄 skeleton.tsx
│       └── 📄 command.tsx
│
├── 📁 hooks/
│   └── 📄 useDashboard.ts               # Main data fetching hook
│
├── 📁 lib/
│   ├── 📄 prisma.ts                     # Prisma client singleton
│   ├── 📄 dashboard-queries.ts          # All SQL queries
│   └── 📄 utils.ts                      # Utility functions (cn, etc.)
│
├── 📁 types/
│   └── 📄 dashboard.ts                  # TypeScript interfaces
│
├── 📁 prisma/
│   └── 📄 schema.prisma                 # Database schema
│
├── 📄 .env                              # Environment variables (git ignored)
├── 📄 .env.example                      # Environment template
├── 📄 .gitignore                        # Git ignore rules
├── 📄 next.config.js                    # Next.js configuration
├── 📄 package.json                      # Dependencies and scripts
├── 📄 tsconfig.json                     # TypeScript configuration
├── 📄 tailwind.config.ts                # Tailwind CSS configuration
└── 📄 README.md                         # This file
```

---

## API Reference

### Base URL
```
Development: http://localhost:3000/api
```

### Endpoints

#### `GET /api/dashboard`
Returns all dashboard metrics in a single request.

**Query Parameters:**

| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| `startDate` | ISO Date | No | Start of current month | Filter start date |
| `endDate` | ISO Date | No | End of current month | Filter end date |
| `estateId` | String | No | All estates | Filter by estate ID |
| `productIds` | String (comma-separated) | No | All products | Filter by product IDs |

**Example:**
```
GET /api/dashboard?startDate=2023-10-01&endDate=2023-10-31&estateId=L2
```

---

#### `GET /api/dashboard/trips-in`
Returns total trips and tonnage for incoming products.

**Example Response:**
```json
{
  "success": true,
  "data": {
    "totalTrips": 150,
    "totalTonnage": 5420.50
  }
}
```

---

#### `GET /api/dashboard/trips-out`
Returns total trips and tonnage for outgoing products.

---

#### `GET /api/dashboard/variance`
Returns monthly variance analysis between IN and OUT tonnage.

**Example Response:**
```json
{
  "success": true,
  "data": [{
    "year": 2023,
    "month": 10,
    "monthName": "Oct 2023",
    "tonnageIn": 5420.50,
    "tonnageOut": 5380.20,
    "variance": 40.30,
    "variancePercentage": 0.74,
    "tripsIn": 150,
    "tripsOut": 145
  }]
}
```

---

#### `GET /api/filters/products`
Returns all active products for the filter dropdown.

**Example Response:**
```json
{
  "success": true,
  "data": [
    { "id": "LKBC6", "name": "Fresh Fruit Bunches" }
  ]
}
```

---

#### `GET /api/filters/estates`
Returns all active estates for the filter dropdown.

---

#### `GET /api/test-db`
Tests the database connection. Use this to verify setup.

---

## Dashboard Features

### Metric Cards
| Card | Description |
|------|-------------|
| Total Trips IN | Count of incoming trips + total tonnage |
| Total Trips OUT | Count of outgoing trips + total tonnage |
| Tonnage Variance | Difference between IN and OUT (color coded) |
| Net Movement | Combined total tonnage (IN + OUT) |

### Charts
| Chart | Type | Description |
|-------|------|-------------|
| Tonnage Comparison | Bar Chart | Monthly IN vs OUT comparison |
| Product Breakdown | Pie Chart | Top 10 products by tonnage |

### Filters
| Filter | Description |
|--------|-------------|
| Date Range | Custom start and end date picker |
| Estate | Single estate selection |
| Products | Multi-select for multiple products |

### Default View
On page load, the dashboard defaults to the **current month** with all estates and products shown.

---

## Available Scripts

```json
{
  "dev":              "next dev",
  "build":            "next build",
  "start":            "next start",
  "lint":             "next lint",
  "prisma:generate":  "prisma generate",
  "prisma:studio":    "prisma studio",
  "prisma:push":      "prisma db push",
  "prisma:pull":      "prisma db pull"
}
```

| Script | Description |
|--------|-------------|
| `npm run dev` | Start development server on port 3000 |
| `npm run build` | Build production bundle |
| `npm start` | Start production server |
| `npm run prisma:generate` | Generate Prisma Client from schema |
| `npm run prisma:studio` | Open Prisma database GUI |
| `npm run prisma:pull` | Introspect database to update schema |

---

## Troubleshooting

### Common Errors and Solutions

---

#### ❌ `Cannot find generator: "prisma"`
**Cause:** npx cache conflict picking up wrong generator  
**Fix:**
```cmd
npm install -D prisma@5.22.0
npm install @prisma/client@5.22.0
npm run prisma:generate
```

---

#### ❌ `Access is denied. (os error 5)`
**Cause:** Windows permission issue with Turbopack  
**Fix:**
```cmd
REM Run CMD as Administrator, or update package.json:
"dev": "next dev --turbopack=false"
```

---

#### ❌ `Can't reach database server`
**Cause:** SQL Server not running or TCP/IP disabled  
**Fix:**
1. Check SQL Server service is running (services.msc)
2. Enable TCP/IP in SQL Server Configuration Manager
3. Start SQL Server Browser service

---

#### ❌ `Connection pool timeout (P2024)`
**Cause:** SQL Authentication not enabled  
**Fix:**
1. Enable Mixed Mode Authentication in SSMS
2. Enable and configure `sa` account
3. Restart SQL Server service

---

#### ❌ `The table does not exist (P2021)`
**Cause:** Wrong schema mapping in Prisma  
**Fix:**
```prisma
// Use @@map with full schema prefix
@@map("Weighbridge.WBProductMaster")
```

---

#### ❌ Multiple lockfiles warning
**Cause:** Extra package-lock.json files in parent directories  
**Fix:**
```cmd
del C:\Users\Fabian\package-lock.json
del C:\Users\Fabian\weigbridge-dash-dev\package-lock.json
```

---

#### ❌ Products/Estates not showing in filters
**Cause:** Missing API routes or wrong column names  
**Fix:**
1. Create `app/api/filters/products/route.ts`
2. Create `app/api/filters/estates/route.ts`
3. Test: `http://localhost:3000/api/filters/products`
4. Verify column names match your database using:
```sql
SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS
WHERE TABLE_SCHEMA = 'Weighbridge'
AND TABLE_NAME = 'WBProductMaster'
```

---

## Upcoming Features

### Phase 3: Reports
- [ ] PDF report generation (Puppeteer)
- [ ] Excel export (exceljs)
- [ ] Custom report templates
- [ ] Scheduled reports
- [ ] Email delivery

### Phase 4: Authentication
- [ ] User login with NextAuth.js
- [ ] Role-based access (Admin / User / Viewer)
- [ ] Multi-tenant support (per estate)
- [ ] Password reset
- [ ] Session management

### Phase 5: Advanced Analytics
- [ ] Daily drill-down view
- [ ] Trend analysis
- [ ] Variance threshold alerts
- [ ] Comparative year-over-year analysis
- [ ] Mobile responsive improvements

---

## Contributing

1. Create a feature branch: `git checkout -b feature/your-feature`
2. Commit changes: `git commit -m 'Add your feature'`
3. Push branch: `git push origin feature/your-feature`
4. Open a Pull Request

---

## License

This project is proprietary and confidential. All rights reserved.

---

*Last updated: February 2026 | Version 1.0.0*
