# BahiKhata - FMC Fitness Maniac Club Personal Finance Manager

A premium, modern, responsive, and frontend-only Personal Finance Management System custom-tailored for **FMC Fitness Maniac Club**. 

This application is built with standard vanilla web technologies (HTML5, CSS3, modern ES6 JavaScript) with zero build tools or dependencies, utilizing **Chart.js** for interactive data visualizations and **Lucide Icons** for clean vector layouts.

---

## 🏋️‍♂️ Business Profile Details
- **Gym Name:** FMC Fitness Maniac Club
- **Owners:** Yawar Hasan & Anuradha Sisodiya
- **Location:** Near Rukhmani Devi School, Singarcholi, Data Colony, Lalghati, Bhopal, Madhya Pradesh 462030
- **Phone:** 08770459713

---

## 🔥 Key Features

### 1. Interactive Dashboard Widgets
- **Total Income:** Cumulative sum of all gym collections.
- **Total Expenses:** Cumulative sum of all facility costs (hidden for receptionists).
- **Net Profit:** Dynamic profit/loss display (hidden for receptionists).
- **Today's Collection:** Income recorded on the current calendar date.
- **Monthly Collection:** Total revenue for the current calendar month.
- **Recent Transactions:** Overview of the last 5 transactions with quick status details.

### 2. High-Fidelity Data Visualization (Charts)
- **Income vs Expense Chart:** Side-by-side grouped bar chart comparing previous months.
- **Monthly Revenue Trend:** Cumulative area line chart detailing daily revenue growth.
- **Expense Breakdown Chart:** Doughnut chart displaying operational expense allocations.

### 3. Comprehensive Ledger & Filtering
- Instant Search by member/payer name, handled by staff, or remarks.
- Multi-dimensional filters (date ranges, transaction types, categories, payment modes).
- Full table layout that collapses to card-based grids on mobile displays.
- Quick Actions: Edit and Delete entries directly from the ledger.

### 4. Privilege Model Matrix (Role-Based Access)
Toggle roles in the top header to see how the system adapts:
* **Owner / Administrator:** Full access to all dashboards, charts, reports, adding, editing, and deleting.
* **Receptionist:** Restricted access. Can only add and view collections. Expenses, profits, charts, reports breakdowns, and edit/delete permissions are hidden or locked.

### 5. Financial Reports & Exports
- **CSV Spreadsheet Export:** Downloads active filtered ledger data directly as an Excel-compatible CSV file.
- **Print / Save as PDF:** Custom `@media print` style overrides hide menus and control headers, generating a clean A4 printed financial summary sheet suitable for physical audits.

### 6. Local Persistence & Data Seeder
- Data is saved directly in the browser's `localStorage` and persists across reloads.
- Includes a **"Seed Gym Data"** button in Settings to instantly load 30 days of realistic gym collections and expenses to view chart representations.

---

## 🛠️ Technology Stack
- **Structure:** HTML5 (Semantic elements)
- **Styling:** CSS3 (Variables, Custom Grids/Flexbox, Keyframes, responsive transitions, print sheets)
- **Logics:** Modern JavaScript (ES6+, modular IIFE structure, vanilla state control)
- **APIs:** [Chart.js](https://www.chartjs.org/) via CDN, [Lucide Icons](https://lucide.dev/) via CDN

---

## 🚀 How to Run Locally

### Option 1: Direct Run (Browser)
Simply open the `index.html` file directly in any modern web browser.

### Option 2: Local Server (Recommended for full asset loading)
If you have Python installed, host it using:
```bash
python -m http.server 8000
```
Then visit `http://localhost:8000` in your browser.

Alternatively, if you have Node.js / npm installed:
```bash
npx http-server -p 8000
```
