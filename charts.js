/**
 * FMC Gym Finance Manager - Charts Handler
 * Manages Chart.js instances and updates.
 */

(function (global) {
  'use strict';

  // Store chart instances globally to destroy them before updates
  const instances = {
    incomeExpense: null,
    revenueTrend: null,
    expensePie: null
  };

  // Theme styling configurations matching index.css dark aesthetics
  const chartColors = {
    income: '#a3e635',       // Primary Neon Lime Green
    incomeGlow: 'rgba(163, 230, 53, 0.15)',
    expense: '#f97316',      // Expense Orange
    expenseGlow: 'rgba(249, 115, 22, 0.15)',
    textSecondary: '#a1a1aa',
    border: '#27272a',
    tooltipBg: '#151518',
    pieColors: [
      '#ef4444', // Red (Rent)
      '#f97316', // Orange (Electricity)
      '#f59e0b', // Amber (Salary)
      '#eab308', // Yellow (Equip Purchase)
      '#84cc16', // Lime (Equip Maintenance)
      '#10b981', // Emerald (Marketing)
      '#06b6d4', // Cyan (Internet)
      '#3b82f6', // Blue (Water)
      '#8b5cf6'  // Violet (Misc)
    ]
  };

  const sharedOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        labels: {
          color: chartColors.textSecondary,
          font: {
            family: "'Inter', sans-serif",
            size: 11,
            weight: '500'
          },
          padding: 15
        }
      },
      tooltip: {
        backgroundColor: chartColors.tooltipBg,
        titleColor: '#fafafa',
        bodyColor: '#a1a1aa',
        borderColor: chartColors.border,
        borderWidth: 1,
        padding: 10,
        cornerRadius: 6,
        displayColors: true,
        callbacks: {
          label: function (context) {
            let label = context.dataset.label || '';
            if (label) {
              label += ': ';
            }
            if (context.parsed.y !== undefined) {
              label += new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(context.parsed.y);
            } else if (context.parsed !== undefined) {
              label += new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(context.parsed);
            }
            return label;
          }
        }
      }
    },
    scales: {
      x: {
        grid: {
          color: chartColors.border,
          drawBorder: false
        },
        ticks: {
          color: chartColors.textSecondary,
          font: { family: "'Inter', sans-serif", size: 10 }
        }
      },
      y: {
        grid: {
          color: chartColors.border,
          drawBorder: false
        },
        ticks: {
          color: chartColors.textSecondary,
          font: { family: "'Inter', sans-serif", size: 10 },
          callback: function (value) {
            if (value >= 1000) {
              return '₹' + (value / 1000) + 'k';
            }
            return '₹' + value;
          }
        }
      }
    }
  };

  // Helper to destroy a chart instance safely
  function destroyChart(name) {
    if (instances[name]) {
      instances[name].destroy();
      instances[name] = null;
    }
  }

  // Exposed GymCharts API
  const GymCharts = {
    
    /**
     * Renders or refreshes the 3 main charts on the dashboard
     * @param {Object} data - Contains dataset arrays for charts
     */
    updateAll: function (data) {
      if (!global.Chart) {
        console.error('Chart.js library not loaded yet!');
        return;
      }

      this.renderIncomeExpense(data.incomeExpense);
      this.renderRevenueTrend(data.revenueTrend);
      this.renderExpensePie(data.expensePie);
    },

    /**
     * Chart 1: Income vs Expense (Bar Chart comparing last 6 calendar months)
     */
    renderIncomeExpense: function (data) {
      destroyChart('incomeExpense');
      
      const ctx = document.getElementById('income-expense-chart');
      if (!ctx) return;

      const labels = data.labels || [];
      const incomes = data.incomes || [];
      const expenses = data.expenses || [];

      // If empty data, show placeholder metrics
      const displayLabels = labels.length ? labels : ['No Data'];
      const displayIncomes = incomes.length ? incomes : [0];
      const displayExpenses = expenses.length ? expenses : [0];

      instances.incomeExpense = new global.Chart(ctx, {
        type: 'bar',
        data: {
          labels: displayLabels,
          datasets: [
            {
              label: 'Collections (Income)',
              data: displayIncomes,
              backgroundColor: 'rgba(163, 230, 53, 0.85)',
              borderColor: chartColors.income,
              borderWidth: 1,
              borderRadius: 4
            },
            {
              label: 'Expenditure (Expenses)',
              data: displayExpenses,
              backgroundColor: 'rgba(249, 115, 22, 0.85)',
              borderColor: chartColors.expense,
              borderWidth: 1,
              borderRadius: 4
            }
          ]
        },
        options: {
          ...sharedOptions,
          plugins: {
            ...sharedOptions.plugins,
            title: {
              display: false
            }
          }
        }
      });
    },

    /**
     * Chart 2: Daily Revenue Trend (Line Chart showing income running total of the current month)
     */
    renderRevenueTrend: function (data) {
      destroyChart('revenueTrend');
      
      const ctx = document.getElementById('monthly-revenue-chart');
      if (!ctx) return;

      const labels = data.labels || [];
      const values = data.values || [];

      const displayLabels = labels.length ? labels : ['Day 1', 'Day 15', 'Day 30'];
      const displayValues = values.length ? values : [0, 0, 0];

      instances.revenueTrend = new global.Chart(ctx, {
        type: 'line',
        data: {
          labels: displayLabels,
          datasets: [{
            label: 'Daily Collection Trend',
            data: displayValues,
            borderColor: chartColors.income,
            backgroundColor: chartColors.incomeGlow,
            borderWidth: 2,
            fill: true,
            tension: 0.35,
            pointRadius: displayLabels.length > 15 ? 0 : 3,
            pointHoverRadius: 6,
            pointBackgroundColor: chartColors.income
          }]
        },
        options: {
          ...sharedOptions,
          scales: {
            ...sharedOptions.scales,
            y: {
              ...sharedOptions.scales.y,
              ticks: {
                ...sharedOptions.scales.y.ticks,
                callback: function (value) {
                  return '₹' + value;
                }
              }
            }
          }
        }
      });
    },

    /**
     * Chart 3: Expense Breakdown (Doughnut Chart grouping expenses by category)
     */
    renderExpensePie: function (data) {
      destroyChart('expensePie');
      
      const ctx = document.getElementById('expense-pie-chart');
      if (!ctx) return;

      const labels = data.labels || [];
      const values = data.values || [];

      const displayLabels = labels.length ? labels : ['No Expenses Recorded'];
      const displayValues = values.length ? values : [1];
      const backgroundColors = labels.length 
        ? chartColors.pieColors.slice(0, labels.length) 
        : ['#27272a'];

      instances.expensePie = new global.Chart(ctx, {
        type: 'doughnut',
        data: {
          labels: displayLabels,
          datasets: [{
            data: displayValues,
            backgroundColor: backgroundColors,
            borderColor: chartColors.tooltipBg,
            borderWidth: 2,
            hoverOffset: 6
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          cutout: '65%',
          plugins: {
            legend: {
              position: 'right',
              labels: {
                color: chartColors.textSecondary,
                font: { family: "'Inter', sans-serif", size: 10 },
                boxWidth: 12,
                padding: 10
              }
            },
            tooltip: sharedOptions.plugins.tooltip
          }
        }
      });
    }
  };

  // Expose to window scope
  global.GymCharts = GymCharts;

})(window);
