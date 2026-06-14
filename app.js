/**
 * FMC Gym Finance Manager - Core Application Controller
 * Handles SPA navigation, local storage state, role permissions, transactions CRUD, filtering, and reporting.
 */

(function () {
  'use strict';

  // Constant Categories
  const CATEGORIES = {
    income: [
      'Membership Fee',
      'Renewal Fee',
      'Personal Training',
      'Supplement Sales',
      'Admission Fee',
      'Other Income'
    ],
    expense: [
      'Rent',
      'Electricity',
      'Salary',
      'Equipment Purchase',
      'Equipment Maintenance',
      'Marketing',
      'Internet',
      'Water',
      'Miscellaneous'
    ]
  };

  // Application State
  let state = {
    transactions: [],
    currentRole: 'owner', // 'owner' | 'admin' | 'receptionist'
    activeTab: 'dashboard', // 'dashboard' | 'transactions' | 'reports' | 'settings'
    editingId: null,
    deleteId: null
  };

  // DOM Elements Selection
  const elements = {
    // Navigation
    menuItems: document.querySelectorAll('.menu-item'),
    pageTabs: document.querySelectorAll('.page-tab'),
    pageTitle: document.getElementById('page-title'),
    menuToggleBtn: document.getElementById('menu-toggle-btn'),
    sidebar: document.getElementById('sidebar'),
    dashboardViewAllBtn: document.getElementById('dashboard-view-all-btn'),

    // Role switcher
    roleSelect: document.getElementById('role-select'),

    // Widgets
    widgetTotalIncome: document.getElementById('widget-total-income'),
    widgetTotalExpenses: document.getElementById('widget-total-expenses'),
    widgetNetProfit: document.getElementById('widget-net-profit'),
    widgetTodayCollection: document.getElementById('widget-today-collection'),
    widgetMonthlyCollection: document.getElementById('widget-monthly-collection'),
    widgetNetProfitIcon: document.getElementById('widget-net-profit-icon'),
    widgetNetProfitCard: document.getElementById('widget-net-profit-card'),
    recentTransactionsContainer: document.getElementById('recent-transactions-container'),

    // Transaction Modal
    txModal: document.getElementById('transaction-modal'),
    addTxBtn: document.getElementById('add-transaction-btn'),
    modalCloseBtn: document.getElementById('modal-close-btn'),
    modalCancelBtn: document.getElementById('modal-cancel-btn'),
    modalTitle: document.getElementById('modal-title'),
    txForm: document.getElementById('transaction-form'),
    txId: document.getElementById('tx-id'),
    typeIncomeBtn: document.getElementById('type-income-btn'),
    typeExpenseBtn: document.getElementById('type-expense-btn'),
    txDate: document.getElementById('tx-date'),
    txAmount: document.getElementById('tx-amount'),
    txName: document.getElementById('tx-name'),
    labelTxName: document.getElementById('label-tx-name'),
    txCategory: document.getElementById('tx-category'),
    txMode: document.getElementById('tx-mode'),
    txHandled: document.getElementById('tx-handled'),
    txNotes: document.getElementById('tx-notes'),
    formErrorMsg: document.getElementById('form-error-msg'),

    // Deletion Modal
    deleteModal: document.getElementById('delete-modal'),
    deleteModalCloseBtn: document.getElementById('delete-modal-close-btn'),
    deleteModalCancelBtn: document.getElementById('delete-modal-cancel-btn'),
    deleteModalConfirmBtn: document.getElementById('delete-modal-confirm-btn'),
    deleteTxSummary: document.getElementById('delete-tx-summary'),

    // Filters
    filterSearch: document.getElementById('filter-search'),
    filterType: document.getElementById('filter-type'),
    filterCategory: document.getElementById('filter-category'),
    filterPaymentMode: document.getElementById('filter-payment-mode'),
    filterStartDate: document.getElementById('filter-start-date'),
    filterEndDate: document.getElementById('filter-end-date'),
    filterResetBtn: document.getElementById('filter-reset-btn'),
    filterApplyBtn: document.getElementById('filter-apply-btn'),
    filteredTotalsLabel: document.getElementById('filtered-totals-label'),

    // Table view
    transactionsTableBody: document.getElementById('transactions-table-body'),

    // Reports View
    reportsLedgerBody: document.getElementById('reports-ledger-body'),
    btnExportCsv: document.getElementById('btn-export-csv'),
    btnPrintPdf: document.getElementById('btn-print-pdf'),
    printDate: document.getElementById('print-date'),
    btnPrintPdfTrigger: document.querySelector('.btn-print-pdf-trigger'),
    // Report individual tags
    rptMembership: document.getElementById('rpt-membership-sales'),
    rptRenewal: document.getElementById('rpt-renewal-sales'),
    rptPt: document.getElementById('rpt-pt-sales'),
    rptSupplement: document.getElementById('rpt-supplement-sales'),
    rptAdmission: document.getElementById('rpt-admission-sales'),
    rptOther: document.getElementById('rpt-other-sales'),
    rptGrossRevenue: document.getElementById('rpt-gross-revenue'),
    rptRent: document.getElementById('rpt-expense-rent'),
    rptElectricity: document.getElementById('rpt-expense-electricity'),
    rptSalary: document.getElementById('rpt-expense-salary'),
    rptEquipBuy: document.getElementById('rpt-expense-equip-buy'),
    rptEquipMaint: document.getElementById('rpt-expense-equip-maint'),
    rptMarketing: document.getElementById('rpt-expense-marketing'),
    rptMiscExpenses: document.getElementById('rpt-expense-misc'),
    rptGrossExpenses: document.getElementById('rpt-gross-expenses'),
    rptModeUpi: document.getElementById('rpt-mode-upi'),
    rptModeCash: document.getElementById('rpt-mode-cash'),
    rptModeCard: document.getElementById('rpt-mode-card'),
    rptModeNet: document.getElementById('rpt-mode-net'),
    rptNetMargin: document.getElementById('rpt-net-margin'),

    // Settings
    btnSeedData: document.getElementById('btn-seed-data'),
    btnResetDb: document.getElementById('btn-reset-db')
  };

  // Helper: Format values to INR (Indian Rupee) format
  function formatCurrency(amount) {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 2
    }).format(amount);
  }

  // Helper: Format date for tables
  function formatDateString(dateStr) {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  }

  // Load state from LocalStorage
  function loadState() {
    try {
      const saved = localStorage.getItem('fmc_finance_data');
      if (saved) {
        state.transactions = JSON.parse(saved);
      } else {
        state.transactions = [];
      }
    } catch (e) {
      console.error('Error reading localStorage data', e);
      state.transactions = [];
    }
  }

  // Save state to LocalStorage
  function saveState() {
    try {
      localStorage.setItem('fmc_finance_data', JSON.stringify(state.transactions));
    } catch (e) {
      console.error('Error writing localStorage data', e);
    }
  }

  // Change page view tab
  function switchTab(tabId) {
    state.activeTab = tabId;
    
    // Manage Sidebar active class styling
    elements.menuItems.forEach(item => {
      if (item.getAttribute('data-tab') === tabId) {
        item.classList.add('active');
      } else {
        item.classList.remove('active');
      }
    });

    // Toggle Tab display sections
    elements.pageTabs.forEach(tab => {
      if (tab.getAttribute('id') === `${tabId}-tab`) {
        tab.classList.add('active');
      } else {
        tab.classList.remove('active');
      }
    });

    // Update Page Header Title
    const titleMap = {
      dashboard: 'Dashboard Overview',
      transactions: 'Transactions Ledger',
      reports: 'Financial Reports & Exports',
      settings: 'System Settings'
    };
    elements.pageTitle.textContent = titleMap[tabId] || 'FMC Finance Manager';

    // Collapse responsive sidebar if open on mobile
    elements.sidebar.classList.remove('active');

    // Perform tab-specific rendering actions
    if (tabId === 'dashboard') {
      renderDashboard();
    } else if (tabId === 'transactions') {
      renderLedger();
    } else if (tabId === 'reports') {
      renderReports();
    }
  }

  // Apply Role Privileges to UI
  function applyRolePermissions() {
    const role = elements.roleSelect.value;
    state.currentRole = role;

    // Toggle specific elements based on classes
    const ownerAdminElements = document.querySelectorAll('.role-owner-admin');
    
    if (role === 'receptionist') {
      // Hide charts and core financial dashboards for receptionist
      ownerAdminElements.forEach(el => {
        el.style.display = 'none';
      });
      // Adjust metrics card grids layout for receptionist
      elements.widgetTotalExpensesCard.style.display = 'none';
      elements.widgetNetProfitCard.style.display = 'none';
    } else {
      // Show full dashboard elements for Owner / Administrator
      ownerAdminElements.forEach(el => {
        if (el.tagName === 'DIV' && el.classList.contains('charts-container-row')) {
          el.style.display = 'grid';
        } else if (el.tagName === 'DIV' && el.classList.contains('summary-stats-box')) {
          el.style.display = 'block';
        } else {
          el.style.display = '';
        }
      });
      elements.widgetTotalExpensesCard.style.display = 'block';
      elements.widgetNetProfitCard.style.display = 'block';
    }

    // Refresh active layout representations
    if (state.activeTab === 'dashboard') {
      renderDashboard();
    } else if (state.activeTab === 'transactions') {
      renderLedger();
    } else if (state.activeTab === 'reports') {
      renderReports();
    }
  }

  // Setup / reset category selectors in forms depending on type selection
  function updateModalCategoryOptions(type) {
    elements.txCategory.innerHTML = '';
    const list = CATEGORIES[type] || [];
    
    list.forEach(cat => {
      const opt = document.createElement('option');
      opt.value = cat;
      opt.textContent = cat;
      elements.txCategory.appendChild(opt);
    });
  }

  // Set visual focus in Modal form depending on transaction type
  function selectModalType(type) {
    if (type === 'income') {
      elements.typeIncomeBtn.classList.add('active');
      elements.typeExpenseBtn.classList.remove('active');
      elements.modalTitle.textContent = state.editingId ? 'Edit Income Entry' : 'Add Income Entry';
      elements.labelTxName.textContent = 'Member Name *';
      elements.txName.placeholder = 'Enter Member Full Name';
      updateModalCategoryOptions('income');
    } else {
      elements.typeIncomeBtn.classList.remove('active');
      elements.typeExpenseBtn.classList.add('active');
      elements.modalTitle.textContent = state.editingId ? 'Edit Expense Entry' : 'Add Expense Entry';
      elements.labelTxName.textContent = 'Vendor / Payee Name *';
      elements.txName.placeholder = 'Enter Vendor/Recipient Name';
      updateModalCategoryOptions('expense');
    }
  }

  // Reset filter dropdown categories
  function updateFilterCategoryOptions(type) {
    elements.filterCategory.innerHTML = '<option value="all">All Categories</option>';
    
    if (type === 'all' || type === 'income') {
      CATEGORIES.income.forEach(cat => {
        const opt = document.createElement('option');
        opt.value = cat;
        opt.textContent = `(Income) ${cat}`;
        elements.filterCategory.appendChild(opt);
      });
    }
    
    if (type === 'all' || type === 'expense') {
      CATEGORIES.expense.forEach(cat => {
        const opt = document.createElement('option');
        opt.value = cat;
        opt.textContent = `(Expense) ${cat}`;
        elements.filterCategory.appendChild(opt);
      });
    }
  }

  // Modal actions: Show Modal
  function openTxModal(id = null) {
    state.editingId = id;
    elements.formErrorMsg.style.display = 'none';
    elements.txForm.reset();

    // Default dates
    const today = new Date().toISOString().split('T')[0];
    elements.txDate.value = today;

    // Default Handled By field based on current user role
    const defaultHandledByMap = {
      owner: 'Yawar Hasan',
      admin: 'Administrator',
      receptionist: 'Receptionist'
    };
    elements.txHandled.value = defaultHandledByMap[state.currentRole] || 'Staff';

    if (id) {
      // Editing existing transaction mode
      const tx = state.transactions.find(t => t.id === id);
      if (tx) {
        elements.txId.value = tx.id;
        elements.txDate.value = tx.date;
        elements.txAmount.value = tx.amount;
        elements.txName.value = tx.name;
        elements.txMode.value = tx.mode;
        elements.txHandled.value = tx.handledBy;
        elements.txNotes.value = tx.notes || '';
        
        // Disable type selector during edits to preserve integrity
        elements.typeIncomeBtn.disabled = true;
        elements.typeExpenseBtn.disabled = true;
        
        selectModalType(tx.type);
        elements.txCategory.value = tx.category;
      }
    } else {
      // Create new transaction mode
      elements.typeIncomeBtn.disabled = false;
      elements.typeExpenseBtn.disabled = false;
      
      // Default to Income mode
      selectModalType('income');
    }

    // Lock visual components of modal form depending on receptionist role limits
    if (state.currentRole === 'receptionist' && id) {
      alert('Receptionists do not have authorization to edit recorded transactions.');
      return;
    }

    elements.txModal.classList.add('active');
  }

  function closeTxModal() {
    elements.txModal.classList.remove('active');
    state.editingId = null;
  }

  // Deletion Modal Actions
  function openDeleteModal(id) {
    if (state.currentRole === 'receptionist') {
      alert('Receptionists do not have authorization to delete transaction history records.');
      return;
    }

    state.deleteId = id;
    const tx = state.transactions.find(t => t.id === id);
    if (tx) {
      elements.deleteTxSummary.innerHTML = `
        <strong>Date:</strong> ${formatDateString(tx.date)}<br>
        <strong>Description:</strong> ${tx.name}<br>
        <strong>Type:</strong> <span class="badge ${tx.type === 'income' ? 'badge-income' : 'badge-expense'}">${tx.type}</span><br>
        <strong>Amount:</strong> ${formatCurrency(tx.amount)}
      `;
      elements.deleteModal.classList.add('active');
    }
  }

  function closeDeleteModal() {
    elements.deleteModal.classList.remove('active');
    state.deleteId = null;
  }

  function deleteTransactionConfirm() {
    if (state.deleteId) {
      state.transactions = state.transactions.filter(t => t.id !== state.deleteId);
      saveState();
      
      // Refresh displays
      if (state.activeTab === 'dashboard') {
        renderDashboard();
      } else if (state.activeTab === 'transactions') {
        renderLedger();
      } else if (state.activeTab === 'reports') {
        renderReports();
      }
      
      closeDeleteModal();
    }
  }

  // Form submission handler
  function handleFormSubmit(e) {
    e.preventDefault();

    // Custom validations
    const isIncome = elements.typeIncomeBtn.classList.contains('active');
    const type = isIncome ? 'income' : 'expense';
    const amount = parseFloat(elements.txAmount.value);
    const date = elements.txDate.value;
    const name = elements.txName.value.trim();
    const category = elements.txCategory.value;
    const mode = elements.txMode.value;
    const handledBy = elements.txHandled.value.trim();
    const notes = elements.txNotes.value.trim();

    if (!date || isNaN(amount) || amount <= 0 || !name || !category || !handledBy) {
      elements.formErrorMsg.style.display = 'block';
      return;
    }

    elements.formErrorMsg.style.display = 'none';

    if (state.editingId) {
      // Modify transaction
      const index = state.transactions.findIndex(t => t.id === state.editingId);
      if (index !== -1) {
        state.transactions[index] = {
          ...state.transactions[index],
          date,
          amount,
          name,
          category,
          mode,
          handledBy,
          notes
        };
      }
    } else {
      // Add new transaction
      const newTx = {
        id: 'tx_' + Date.now() + Math.random().toString(36).substr(2, 5),
        type,
        date,
        amount,
        name,
        category,
        mode,
        handledBy,
        notes
      };
      state.transactions.unshift(newTx); // Add to beginning
    }

    saveState();
    closeTxModal();
    
    // Refresh layouts
    if (state.activeTab === 'dashboard') {
      renderDashboard();
    } else if (state.activeTab === 'transactions') {
      renderLedger();
    } else if (state.activeTab === 'reports') {
      renderReports();
    }
  }

  // Calculate generic dashboard aggregates
  function getDashboardMetrics() {
    const todayStr = new Date().toISOString().split('T')[0];
    const currentMonthPrefix = new Date().toISOString().substring(0, 7); // "YYYY-MM"

    let totalIncome = 0;
    let totalExpenses = 0;
    let todayCollection = 0;
    let monthlyCollection = 0;

    state.transactions.forEach(tx => {
      if (tx.type === 'income') {
        totalIncome += tx.amount;
        if (tx.date === todayStr) {
          todayCollection += tx.amount;
        }
        if (tx.date.startsWith(currentMonthPrefix)) {
          monthlyCollection += tx.amount;
        }
      } else {
        totalExpenses += tx.amount;
      }
    });

    const netProfit = totalIncome - totalExpenses;

    return {
      totalIncome,
      totalExpenses,
      netProfit,
      todayCollection,
      monthlyCollection
    };
  }

  // Dynamic dashboard analytics preparer
  function getChartDatasets() {
    // 1. last 6 months Income & Expenses
    const monthLabels = [];
    const incomesByMonth = [];
    const expensesByMonth = [];

    // Compile sorted last 6 months keys
    const d = new Date();
    for (let i = 5; i >= 0; i--) {
      const tempDate = new Date(d.getFullYear(), d.getMonth() - i, 1);
      const label = tempDate.toLocaleString('default', { month: 'short', year: '2-digit' });
      monthLabels.push(label);
      
      const prefix = tempDate.toISOString().substring(0, 7); // "YYYY-MM"
      
      let incTotal = 0;
      let expTotal = 0;
      state.transactions.forEach(tx => {
        if (tx.date.startsWith(prefix)) {
          if (tx.type === 'income') {
            incTotal += tx.amount;
          } else {
            expTotal += tx.amount;
          }
        }
      });
      incomesByMonth.push(incTotal);
      expensesByMonth.push(expTotal);
    }

    // 2. Current Month Cumulative Daily Collection Trend
    const currentMonthPrefix = new Date().toISOString().substring(0, 7);
    const daysInMonth = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
    
    const dayLabels = [];
    const dayCollections = [];
    let runningSum = 0;

    // Prepare day increments for dynamic trend plotting
    for (let day = 1; day <= daysInMonth; day++) {
      const dayStr = day.toString().padStart(2, '0');
      const fullDateStr = `${currentMonthPrefix}-${dayStr}`;
      
      let daySum = 0;
      state.transactions.forEach(tx => {
        if (tx.date === fullDateStr && tx.type === 'income') {
          daySum += tx.amount;
        }
      });
      
      runningSum += daySum;
      
      // Plot labels on specific intervals to keep lines tidy
      if (day === 1 || day % 5 === 0 || day === daysInMonth) {
        dayLabels.push(`D${day}`);
        dayCollections.push(runningSum);
      }
    }

    // 3. Expense Categorization Doughnut Array
    const categoryTotals = {};
    state.transactions.forEach(tx => {
      if (tx.type === 'expense') {
        categoryTotals[tx.category] = (categoryTotals[tx.category] || 0) + tx.amount;
      }
    });

    const expensePieLabels = Object.keys(categoryTotals);
    const expensePieValues = Object.values(categoryTotals);

    return {
      incomeExpense: {
        labels: monthLabels,
        incomes: incomesByMonth,
        expenses: expensesByMonth
      },
      revenueTrend: {
        labels: dayLabels,
        values: dayCollections
      },
      expensePie: {
        labels: expensePieLabels,
        values: expensePieValues
      }
    };
  }

  // Dashboard View Renderer
  function renderDashboard() {
    const metrics = getDashboardMetrics();

    // Populate widgets
    elements.widgetTotalIncome.textContent = formatCurrency(metrics.totalIncome);
    elements.widgetTotalExpenses.textContent = formatCurrency(metrics.totalExpenses);
    
    elements.widgetNetProfit.textContent = formatCurrency(metrics.netProfit);
    if (metrics.netProfit < 0) {
      elements.widgetNetProfitCard.classList.add('expense-theme');
      elements.widgetNetProfitCard.classList.remove('income-theme');
      elements.widgetNetProfitIcon.style.color = 'var(--loss-color)';
      elements.widgetNetProfitIcon.style.background = 'rgba(239, 68, 68, 0.15)';
    } else {
      elements.widgetNetProfitCard.classList.add('income-theme');
      elements.widgetNetProfitCard.classList.remove('expense-theme');
      elements.widgetNetProfitIcon.style.color = 'var(--primary-neon)';
      elements.widgetNetProfitIcon.style.background = 'var(--primary-neon-glow)';
    }

    elements.widgetTodayCollection.textContent = formatCurrency(metrics.todayCollection);
    elements.widgetMonthlyCollection.textContent = formatCurrency(metrics.monthlyCollection);

    // Update charts (Owner & Administrator roles only)
    if (state.currentRole !== 'receptionist') {
      const chartData = getChartDatasets();
      if (window.GymCharts) {
        window.GymCharts.updateAll(chartData);
      }
    }

    // Render Recent 5 Transactions
    elements.recentTransactionsContainer.innerHTML = '';
    const recentTxList = state.transactions.slice(0, 5);

    if (recentTxList.length === 0) {
      elements.recentTransactionsContainer.innerHTML = `
        <div style="text-align: center; color: var(--text-muted); padding: 20px;">
          No transactions recorded yet. Click 'Add Transaction' to start.
        </div>
      `;
    } else {
      recentTxList.forEach(tx => {
        const item = document.createElement('div');
        item.className = 'recent-transaction-item';
        
        const iconName = tx.type === 'income' ? 'trending-up' : 'trending-down';
        const iconClass = tx.type === 'income' ? 'income' : 'expense';
        const amountClass = tx.type === 'income' ? 'income' : 'expense';
        const prefix = tx.type === 'income' ? '+' : '-';

        item.innerHTML = `
          <div class="t-info">
            <div class="t-icon ${iconClass}">
              <i data-lucide="${iconName}"></i>
            </div>
            <div class="t-details">
              <h4>${tx.name}</h4>
              <p>${formatDateString(tx.date)} &bull; ${tx.category}</p>
            </div>
          </div>
          <div class="t-financials">
            <div class="t-amount ${amountClass}">${prefix}${formatCurrency(tx.amount)}</div>
            <div class="t-method">${tx.mode}</div>
          </div>
        `;
        elements.recentTransactionsContainer.appendChild(item);
      });
      // Reinitialize Lucide vector graphics on dynamically appended nodes
      lucide.createIcons();
    }
  }

  // Get filtered lists of transactions
  function getFilteredTransactions() {
    const keyword = elements.filterSearch.value.trim().toLowerCase();
    const type = elements.filterType.value;
    const category = elements.filterCategory.value;
    const mode = elements.filterPaymentMode.value;
    const start = elements.filterStartDate.value;
    const end = elements.filterEndDate.value;

    return state.transactions.filter(tx => {
      // 1. Keyword search (Member/Payee Name, handledBy, notes)
      if (keyword) {
        const nameMatch = tx.name.toLowerCase().includes(keyword);
        const handledMatch = tx.handledBy.toLowerCase().includes(keyword);
        const notesMatch = tx.notes ? tx.notes.toLowerCase().includes(keyword) : false;
        
        if (!nameMatch && !handledMatch && !notesMatch) {
          return false;
        }
      }

      // 2. Transaction Type
      if (type !== 'all' && tx.type !== type) {
        return false;
      }

      // 3. Category
      if (category !== 'all' && tx.category !== category) {
        return false;
      }

      // 4. Payment Mode
      if (mode !== 'all' && tx.mode !== mode) {
        return false;
      }

      // 5. Date filters
      if (start && tx.date < start) {
        return false;
      }
      if (end && tx.date > end) {
        return false;
      }

      return true;
    });
  }

  // Transactions Ledger View Renderer
  function renderLedger() {
    const list = getFilteredTransactions();

    // Compute summary totals for currently filtered lists
    let incSum = 0;
    let expSum = 0;
    list.forEach(tx => {
      if (tx.type === 'income') incSum += tx.amount;
      else expSum += tx.amount;
    });

    elements.filteredTotalsLabel.innerHTML = `
      Showing <strong>${list.length}</strong> transactions &bull; 
      Total Collections: <span style="color: var(--primary-neon); font-weight:600;">${formatCurrency(incSum)}</span> &bull; 
      Total Expenditures: <span style="color: var(--expense-color); font-weight:600;">${formatCurrency(expSum)}</span>
    `;

    // Render table
    elements.transactionsTableBody.innerHTML = '';

    if (list.length === 0) {
      elements.transactionsTableBody.innerHTML = `
        <tr>
          <td colspan="8">
            <div class="empty-state">
              <i data-lucide="receipt"></i>
              <h3>No matching transactions found</h3>
              <p>Try clearing filters or adding a new transaction to the ledger.</p>
            </div>
          </td>
        </tr>
      `;
      lucide.createIcons();
      return;
    }

    list.forEach(tx => {
      const row = document.createElement('tr');
      const showActions = state.currentRole !== 'receptionist';
      
      const typeBadge = tx.type === 'income' 
        ? `<span class="badge badge-income">Income</span>`
        : `<span class="badge badge-expense">Expense</span>`;

      const amountClass = tx.type === 'income' ? 't-amount income' : 't-amount expense';
      const amountPrefix = tx.type === 'income' ? '+' : '-';

      const actionsCell = showActions 
        ? `<div class="action-buttons">
             <button class="btn btn-secondary btn-icon-only btn-sm edit-tx-btn" data-id="${tx.id}" title="Edit Record">
               <i data-lucide="pencil" style="width:14px; height:14px;"></i>
             </button>
             <button class="btn btn-danger btn-icon-only btn-sm delete-tx-btn" data-id="${tx.id}" title="Delete Record">
               <i data-lucide="trash-2" style="width:14px; height:14px;"></i>
             </button>
           </div>`
        : `<span style="font-size: 0.8rem; color: var(--text-muted); font-style: italic;">No permissions</span>`;

      row.innerHTML = `
        <td><strong>${formatDateString(tx.date)}</strong></td>
        <td>
          <div style="font-weight: 600;">${tx.name}</div>
          <div style="font-size:0.75rem; color: var(--text-muted); max-width: 200px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">
            ${tx.notes || ''}
          </div>
        </td>
        <td>${typeBadge}</td>
        <td><span class="badge badge-category">${tx.category}</span></td>
        <td><span class="${amountClass}">${amountPrefix}${formatCurrency(tx.amount)}</span></td>
        <td><span class="badge badge-method">${tx.mode}</span></td>
        <td><span style="font-size: 0.85rem; color: var(--text-secondary);">${tx.handledBy}</span></td>
        <td class="action-header">${actionsCell}</td>
      `;
      elements.transactionsTableBody.appendChild(row);
    });

    // Bind item action clicks
    document.querySelectorAll('.edit-tx-btn').forEach(btn => {
      btn.addEventListener('click', function () {
        openTxModal(this.getAttribute('data-id'));
      });
    });

    document.querySelectorAll('.delete-tx-btn').forEach(btn => {
      btn.addEventListener('click', function () {
        openDeleteModal(this.getAttribute('data-id'));
      });
    });

    lucide.createIcons();
  }

  // Reports View Renderer
  function renderReports() {
    // Setup reports data
    const categoryTotals = {};
    const paymentModeTotals = { UPI: 0, Cash: 0, Card: 0, 'Net Banking': 0 };
    let grossRevenue = 0;
    let grossExpenses = 0;

    // Reset categories structure values
    CATEGORIES.income.concat(CATEGORIES.expense).forEach(cat => {
      categoryTotals[cat] = 0;
    });

    state.transactions.forEach(tx => {
      // Group by Category
      categoryTotals[tx.category] = (categoryTotals[tx.category] || 0) + tx.amount;
      
      if (tx.type === 'income') {
        grossRevenue += tx.amount;
        // Group collections by payment mode
        if (paymentModeTotals[tx.mode] !== undefined) {
          paymentModeTotals[tx.mode] += tx.amount;
        }
      } else {
        grossExpenses += tx.amount;
      }
    });

    // Populate Category Values
    elements.rptMembership.textContent = formatCurrency(categoryTotals['Membership Fee'] || 0);
    elements.rptRenewal.textContent = formatCurrency(categoryTotals['Renewal Fee'] || 0);
    elements.rptPt.textContent = formatCurrency(categoryTotals['Personal Training'] || 0);
    elements.rptSupplement.textContent = formatCurrency(categoryTotals['Supplement Sales'] || 0);
    elements.rptAdmission.textContent = formatCurrency(categoryTotals['Admission Fee'] || 0);
    elements.rptOther.textContent = formatCurrency(categoryTotals['Other Income'] || 0);
    elements.rptGrossRevenue.textContent = formatCurrency(grossRevenue);

    // Operational expenses (Owner & Admin only)
    if (state.currentRole !== 'receptionist') {
      elements.rptRent.textContent = formatCurrency(categoryTotals['Rent'] || 0);
      elements.rptElectricity.textContent = formatCurrency(categoryTotals['Electricity'] || 0);
      elements.rptSalary.textContent = formatCurrency(categoryTotals['Salary'] || 0);
      elements.rptEquipBuy.textContent = formatCurrency(categoryTotals['Equipment Purchase'] || 0);
      elements.rptEquipMaint.textContent = formatCurrency(categoryTotals['Equipment Maintenance'] || 0);
      elements.rptMarketing.textContent = formatCurrency(categoryTotals['Marketing'] || 0);
      
      const miscTotal = (categoryTotals['Internet'] || 0) + 
                        (categoryTotals['Water'] || 0) + 
                        (categoryTotals['Miscellaneous'] || 0);
      elements.rptMiscExpenses.textContent = formatCurrency(miscTotal);
      elements.rptGrossExpenses.textContent = formatCurrency(grossExpenses);
    }

    // Payment modes
    elements.rptModeUpi.textContent = formatCurrency(paymentModeTotals.UPI);
    elements.rptModeCash.textContent = formatCurrency(paymentModeTotals.Cash);
    elements.rptModeCard.textContent = formatCurrency(paymentModeTotals.Card);
    elements.rptModeNet.textContent = formatCurrency(paymentModeTotals['Net Banking']);

    // Net Margins
    const net = grossRevenue - grossExpenses;
    elements.rptNetMargin.textContent = formatCurrency(net);
    if (net < 0) {
      elements.rptNetMargin.style.color = 'var(--loss-color)';
    } else {
      elements.rptNetMargin.style.color = 'var(--primary-neon)';
    }

    // Populate Report Ledger table logs
    elements.reportsLedgerBody.innerHTML = '';
    const sortedList = [...state.transactions].sort((a, b) => b.date.localeCompare(a.date));

    if (sortedList.length === 0) {
      elements.reportsLedgerBody.innerHTML = `
        <tr>
          <td colspan="7" style="text-align: center; color: var(--text-muted); padding: 24px;">
            No transactions logs registered.
          </td>
        </tr>
      `;
      return;
    }

    sortedList.forEach(tx => {
      const row = document.createElement('tr');
      const amountPrefix = tx.type === 'income' ? '+' : '-';
      const amountClass = tx.type === 'income' ? 'income' : 'expense';
      
      row.innerHTML = `
        <td>${formatDateString(tx.date)}</td>
        <td><strong>${tx.name}</strong></td>
        <td style="text-transform: capitalize;">${tx.type}</td>
        <td>${tx.category}</td>
        <td><span class="stats-val ${amountClass}">${amountPrefix}${formatCurrency(tx.amount)}</span></td>
        <td>${tx.mode}</td>
        <td>${tx.handledBy}</td>
      `;
      elements.reportsLedgerBody.appendChild(row);
    });
  }

  // Export Filtered Transaction history as CSV Spreadsheet
  function exportCSV() {
    const list = getFilteredTransactions();
    if (list.length === 0) {
      alert('There are no transactions in the current filtered view to export.');
      return;
    }

    let csvContent = '\uFEFF'; // UTF-8 BOM for Excel compatibility
    
    // Header row
    csvContent += 'Date,Payer/Payee Name,Type,Category,Amount (INR),Payment Mode,Handled By,Remarks/Notes\r\n';

    // Body rows
    list.forEach(tx => {
      // Escape field text double-quotes
      const escape = (text) => {
        if (text === undefined || text === null) return '';
        const cleaned = String(text).replace(/"/g, '""');
        return cleaned.includes(',') || cleaned.includes('"') || cleaned.includes('\n')
          ? `"${cleaned}"`
          : cleaned;
      };

      const row = [
        tx.date,
        escape(tx.name),
        tx.type,
        tx.category,
        tx.amount,
        tx.mode,
        escape(tx.handledBy),
        escape(tx.notes)
      ].join(',');
      
      csvContent += row + '\r\n';
    });

    // Trigger Browser Download Link
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `FMC_Gym_Transactions_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  // Set print header datetime and trigger print dialogue
  function triggerPrint() {
    elements.printDate.textContent = new Date().toLocaleString('en-IN');
    window.print();
  }

  // Seed relative transactions data seeder
  function seedDemoData() {
    if (state.transactions.length > 0) {
      if (!confirm('Seeding demo data will wipe any current records in storage. Do you wish to proceed?')) {
        return;
      }
    }

    const today = new Date();
    const oneDay = 24 * 60 * 60 * 1000;
    
    // Dynamic generator based on today's relative shifts
    const generateDate = (offsetDays) => {
      const d = new Date(today.getTime() - (offsetDays * oneDay));
      return d.toISOString().split('T')[0];
    };

    const mockTransactions = [
      {
        id: 'tx_seed_1',
        type: 'income',
        date: generateDate(0), // Today
        amount: 12000,
        name: 'Rahul Sharma',
        category: 'Membership Fee',
        mode: 'Cash',
        handledBy: 'Yawar Hasan',
        notes: 'Annual package signup'
      },
      {
        id: 'tx_seed_2',
        type: 'income',
        date: generateDate(1), // Yesterday
        amount: 3500,
        name: 'Amit Patel',
        category: 'Supplement Sales',
        mode: 'UPI',
        handledBy: 'Receptionist',
        notes: 'Purchased 1kg Whey Protein Isolate'
      },
      {
        id: 'tx_seed_3',
        type: 'income',
        date: generateDate(2),
        amount: 1500,
        name: 'Priya Singh',
        category: 'Admission Fee',
        mode: 'Card',
        handledBy: 'Receptionist',
        notes: 'New registration fee'
      },
      {
        id: 'tx_seed_4',
        type: 'income',
        date: generateDate(4),
        amount: 18000,
        name: 'Sanjay Dutt',
        category: 'Personal Training',
        mode: 'UPI',
        handledBy: 'Yawar Hasan',
        notes: '3-Months PT package under Coach Ravi'
      },
      {
        id: 'tx_seed_5',
        type: 'expense',
        date: generateDate(10), // 10 days ago
        amount: 45000,
        name: 'Lalghati Realty Properties',
        category: 'Rent',
        mode: 'Net Banking',
        handledBy: 'Anuradha Sisodiya',
        notes: 'Monthly gym building lease'
      },
      {
        id: 'tx_seed_6',
        type: 'expense',
        date: generateDate(12),
        amount: 12500,
        name: 'MPMKVVCL Bhopal',
        category: 'Electricity',
        mode: 'UPI',
        handledBy: 'Anuradha Sisodiya',
        notes: 'Electricity commercial consumption bill'
      },
      {
        id: 'tx_seed_7',
        type: 'expense',
        date: generateDate(14),
        amount: 35000,
        name: 'Gym Trainers & Staff',
        category: 'Salary',
        mode: 'Net Banking',
        handledBy: 'Yawar Hasan',
        notes: 'Monthly payouts for 2 personal trainers and cleaning staff'
      },
      {
        id: 'tx_seed_8',
        type: 'expense',
        date: generateDate(16),
        amount: 8000,
        name: 'FitTech Maintenance Services',
        category: 'Equipment Maintenance',
        mode: 'Cash',
        handledBy: 'Yawar Hasan',
        notes: 'Service repair of 2 running treadmills (replaced cables)'
      },
      {
        id: 'tx_seed_9',
        type: 'expense',
        date: generateDate(18),
        amount: 2500,
        name: 'Meta Platforms (Instagram Ads)',
        category: 'Marketing',
        mode: 'Card',
        handledBy: 'Anuradha Sisodiya',
        notes: 'Promotional fitness campaigns targetting Bhopal region'
      },
      {
        id: 'tx_seed_10',
        type: 'income',
        date: generateDate(20),
        amount: 6000,
        name: 'Sneha Reddy',
        category: 'Membership Fee',
        mode: 'UPI',
        handledBy: 'Receptionist',
        notes: '6 Months Gym membership subscription'
      },
      {
        id: 'tx_seed_11',
        type: 'expense',
        date: generateDate(23),
        amount: 1200,
        name: 'JioFiber Broadband',
        category: 'Internet',
        mode: 'UPI',
        handledBy: 'Receptionist',
        notes: 'Gym Wi-Fi broadband billing plan'
      },
      {
        id: 'tx_seed_12',
        type: 'expense',
        date: generateDate(26),
        amount: 15000,
        name: 'Bhopal Sports Equipments',
        category: 'Equipment Purchase',
        mode: 'UPI',
        handledBy: 'Yawar Hasan',
        notes: 'Purchased 2 pairs of rubber hex dumbbells (25kg, 30kg)'
      },
      {
        id: 'tx_seed_13',
        type: 'income',
        date: generateDate(28),
        amount: 5000,
        name: 'Karan Malhotra',
        category: 'Renewal Fee',
        mode: 'Cash',
        handledBy: 'Receptionist',
        notes: '3 Months renewal subscription fee'
      },
      {
        id: 'tx_seed_14',
        type: 'income',
        date: generateDate(33), // 33 days ago
        amount: 22000,
        name: 'Vikram Rathore',
        category: 'Personal Training',
        mode: 'UPI',
        handledBy: 'Yawar Hasan',
        notes: 'Premium personal trainer collection package'
      },
      {
        id: 'tx_seed_15',
        type: 'income',
        date: generateDate(35),
        amount: 4500,
        name: 'Neha Gupta',
        category: 'Supplement Sales',
        mode: 'UPI',
        handledBy: 'Receptionist',
        notes: 'BCAA & Creatine containers shop purchase'
      },
      {
        id: 'tx_seed_16',
        type: 'income',
        date: generateDate(39),
        amount: 3000,
        name: 'Devendra Vyas',
        category: 'Other Income',
        mode: 'Cash',
        handledBy: 'Receptionist',
        notes: 'Gym Locker locker allotment fee'
      },
      {
        id: 'tx_seed_17',
        type: 'expense',
        date: generateDate(40),
        amount: 45000,
        name: 'Lalghati Realty Properties',
        category: 'Rent',
        mode: 'Net Banking',
        handledBy: 'Anuradha Sisodiya',
        notes: 'Previous month gym facility lease'
      },
      {
        id: 'tx_seed_18',
        type: 'income',
        date: generateDate(43),
        amount: 14000,
        name: 'Aditya Birla',
        category: 'Membership Fee',
        mode: 'Net Banking',
        handledBy: 'Yawar Hasan',
        notes: 'Annual registration plan'
      },
      {
        id: 'tx_seed_19',
        type: 'income',
        date: generateDate(48),
        amount: 6500,
        name: 'Manish Mishra',
        category: 'Renewal Fee',
        mode: 'UPI',
        handledBy: 'Receptionist',
        notes: 'Renewal collections'
      }
    ];

    state.transactions = mockTransactions;
    saveState();
    
    // Direct view updates
    switchTab('dashboard');
    alert('Demo Gym financial database seeded successfully! Switch tabs to see active data layouts and charts.');
  }

  // Wipes all browser Storage
  function wipeStorage() {
    if (confirm('CAUTION: This will delete all income and expense items from this browser. Are you absolutely sure?')) {
      state.transactions = [];
      saveState();
      switchTab('dashboard');
      alert('Local database storage cleared successfully.');
    }
  }

  // Initialize event bindings & state
  function init() {
    loadState();

    // 1. Sidebar tab switching
    elements.menuItems.forEach(item => {
      item.addEventListener('click', function (e) {
        e.preventDefault();
        const tabId = this.getAttribute('data-tab');
        switchTab(tabId);
      });
    });

    // 2. Role Selector Switcher
    elements.roleSelect.addEventListener('change', applyRolePermissions);

    // 3. Modals toggle open/closes
    elements.addTxBtn.addEventListener('click', () => openTxModal());
    elements.modalCloseBtn.addEventListener('click', closeTxModal);
    elements.modalCancelBtn.addEventListener('click', closeTxModal);
    
    elements.deleteModalCloseBtn.addEventListener('click', closeDeleteModal);
    elements.deleteModalCancelBtn.addEventListener('click', closeDeleteModal);
    elements.deleteModalConfirmBtn.addEventListener('click', deleteTransactionConfirm);

    // 4. Modal form switches (Income/Expense tabs)
    elements.typeIncomeBtn.addEventListener('click', () => selectModalType('income'));
    elements.typeExpenseBtn.addEventListener('click', () => selectModalType('expense'));

    // 5. Submit Form
    elements.txForm.addEventListener('submit', handleFormSubmit);

    // 6. Navigation anchors on Dashboard list
    elements.dashboardViewAllBtn.addEventListener('click', () => switchTab('transactions'));

    // 7. Search filter elements bindings
    elements.filterType.addEventListener('change', function () {
      updateFilterCategoryOptions(this.value);
    });

    elements.filterApplyBtn.addEventListener('click', renderLedger);
    elements.filterResetBtn.addEventListener('click', function () {
      elements.filterSearch.value = '';
      elements.filterType.value = 'all';
      updateFilterCategoryOptions('all');
      elements.filterCategory.value = 'all';
      elements.filterPaymentMode.value = 'all';
      elements.filterStartDate.value = '';
      elements.filterEndDate.value = '';
      renderLedger();
    });

    // 8. Exports triggers
    elements.btnExportCsv.addEventListener('click', exportCSV);
    elements.btnPrintPdf.addEventListener('click', triggerPrint);
    elements.btnPrintPdfTrigger.addEventListener('click', triggerPrint);

    // 9. Admin operations triggers
    elements.btnSeedData.addEventListener('click', seedDemoData);
    elements.btnResetDb.addEventListener('click', wipeStorage);

    // 10. Mobile Sidebar Toggle Button
    elements.menuToggleBtn.addEventListener('click', function () {
      elements.sidebar.classList.toggle('active');
    });

    // Window clicks to dismiss modal overlay backdrops
    window.addEventListener('click', function (e) {
      if (e.target === elements.txModal) closeTxModal();
      if (e.target === elements.deleteModal) closeDeleteModal();
    });

    // Setup initial structures
    updateFilterCategoryOptions('all');
    applyRolePermissions(); // Sets default role & runs layout switches
    
    // Dynamic Icon renders
    lucide.createIcons();
  }

  // DOMContentLoaded loader
  document.addEventListener('DOMContentLoaded', init);

})();
