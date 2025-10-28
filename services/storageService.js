import { MMKV } from 'react-native-mmkv';

// Initialize MMKV storage
const storage = new MMKV();

// Storage keys
const STORAGE_KEYS = {
  EXPENSES: 'expenses',
  EXPENSE_COUNTER: 'expense_counter',
  SETTINGS: 'settings'
};

// Generate unique ID for expenses
const generateExpenseId = () => {
  const counter = storage.getNumber(STORAGE_KEYS.EXPENSE_COUNTER) || 0;
  const newCounter = counter + 1;
  storage.set(STORAGE_KEYS.EXPENSE_COUNTER, newCounter);
  return `expense_${newCounter}_${Date.now()}`;
};

// Expense Storage Service
export const expenseStorageService = {
  // Get all expenses
  
  getAllExpenses: () => {
    try {
      const expensesJson = storage.getString(STORAGE_KEYS.EXPENSES);
      if (expensesJson) {
        const expenses = JSON.parse(expensesJson);
        console.log(`📱 Loaded ${expenses.length} expenses from local storage`);
        return {
          success: true,
          data: expenses,
          count: expenses.length,
          message: 'Expenses loaded from local storage'
        };
      }
      return {
        success: true,
        data: [],
        count: 0,
        message: 'No expenses found in local storage'
      };
    } catch (error) {
      console.log('❌ Error loading expenses from storage:', error);
      return {
        success: false,
        data: [],
        count: 0,
        message: 'Failed to load expenses from storage'
      };
    }
  },

  // Get expenses by date
  getExpensesByDate: (date) => {
    try {
      const expensesJson = storage.getString(STORAGE_KEYS.EXPENSES);
      if (expensesJson) {
        const allExpenses = JSON.parse(expensesJson);
        const filteredExpenses = allExpenses.filter(expense => expense.date === date);
        console.log(`📱 Loaded ${filteredExpenses.length} expenses for date ${date} from local storage`);
        return {
          success: true,
          data: filteredExpenses,
          count: filteredExpenses.length,
          message: 'Expenses loaded from local storage'
        };
      }
      return {
        success: true,
        data: [],
        count: 0,
        message: 'No expenses found in local storage'
      };
    } catch (error) {
      console.log('❌ Error loading expenses by date from storage:', error);
      return {
        success: false,
        data: [],
        count: 0,
        message: 'Failed to load expenses from storage'
      };
    }
  },

  // Create new expense
  createExpense: (expenseData) => {
    try {
      const expensesJson = storage.getString(STORAGE_KEYS.EXPENSES);
      let expenses = [];
      
      if (expensesJson) {
        expenses = JSON.parse(expensesJson);
      }

      // Add unique ID and timestamp
      const newExpense = {
        id: generateExpenseId(),
        ...expenseData,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      expenses.push(newExpense);
      storage.set(STORAGE_KEYS.EXPENSES, JSON.stringify(expenses));
      
      console.log(` Expense saved to local storage with ID: ${newExpense.id}`);
      return {
        success: true,
        data: newExpense,
        message: 'Expense saved to local storage'
      };
    } catch (error) {
      console.log(' Error saving expense to storage:', error);
      return {
        success: false,
        data: null,
        message: 'Failed to save expense to storage'
      };
    }
  },

  // Update expense
  updateExpense: (id, expenseData) => {
    try {
      const expensesJson = storage.getString(STORAGE_KEYS.EXPENSES);
      if (!expensesJson) {
        return {
          success: false,
          data: null,
          message: 'No expenses found to update'
        };
      }

      let expenses = JSON.parse(expensesJson);
      const expenseIndex = expenses.findIndex(expense => expense.id === id);
      
      if (expenseIndex === -1) {
        return {
          success: false,
          data: null,
          message: 'Expense not found'
        };
      }

      expenses[expenseIndex] = {
        ...expenses[expenseIndex],
        ...expenseData,
        updatedAt: new Date().toISOString()
      };

      storage.set(STORAGE_KEYS.EXPENSES, JSON.stringify(expenses));
      
      console.log(` Expense updated in local storage: ${id}`);
      return {
        success: true,
        data: expenses[expenseIndex],
        message: 'Expense updated in local storage'
      };
    } catch (error) {
      console.log(' Error updating expense in storage:', error);
      return {
        success: false,
        data: null,
        message: 'Failed to update expense in storage'
      };
    }
  },

  // Delete expense
  deleteExpense: (id) => {
    try {
      const expensesJson = storage.getString(STORAGE_KEYS.EXPENSES);
      if (!expensesJson) {
        return {
          success: false,
          data: null,
          message: 'No expenses found to delete'
        };
      }

      let expenses = JSON.parse(expensesJson);
      const expenseIndex = expenses.findIndex(expense => expense.id === id);
      
      if (expenseIndex === -1) {
        return {
          success: false,
          data: null,
          message: 'Expense not found'
        };
      }

      const deletedExpense = expenses.splice(expenseIndex, 1)[0];
      storage.set(STORAGE_KEYS.EXPENSES, JSON.stringify(expenses));
      
      console.log(` Expense deleted from local storage: ${id}`);
      return {
        success: true,
        data: deletedExpense,
        message: 'Expense deleted from local storage'
      };
    } catch (error) {
      console.log(' Error deleting expense from storage:', error);
      return {
        success: false,
        data: null,
        message: 'Failed to delete expense from storage'
      };
    }
  },

  // Clear all expenses
  clearAllExpenses: () => {
    try {
      storage.delete(STORAGE_KEYS.EXPENSES);
      storage.delete(STORAGE_KEYS.EXPENSE_COUNTER);
      console.log('✅ All expenses cleared from local storage');
      return {
        success: true,
        message: 'All expenses cleared from local storage'
      };
    } catch (error) {
      console.log('❌ Error clearing expenses from storage:', error);
      return {
        success: false,
        message: 'Failed to clear expenses from storage'
      };
    }
  }
};

// Account Storage Service
export const accountStorageService = {
  // Get account summary (same as getAllExpenses but with different naming)
  getAccountSummary: () => {
    return expenseStorageService.getAllExpenses();
  }
};

// Stats Storage Service
export const statsStorageService = {
  // Get expenses for statistics
  getExpensesForStats: (date) => {
    return expenseStorageService.getExpensesByDate(date);
  }
};

// Settings Storage Service
export const settingsStorageService = {
  // Save settings
  saveSettings: (settings) => {
    try {
      storage.set(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
      console.log('✅ Settings saved to local storage');
      return {
        success: true,
        message: 'Settings saved to local storage'
      };
    } catch (error) {
      console.log('❌ Error saving settings to storage:', error);
      return {
        success: false,
        message: 'Failed to save settings to storage'
      };
    }
  },

  // Get settings
  getSettings: () => {
    try {
      const settingsJson = storage.getString(STORAGE_KEYS.SETTINGS);
      if (settingsJson) {
        const settings = JSON.parse(settingsJson);
        console.log('📱 Settings loaded from local storage');
        return {
          success: true,
          data: settings,
          message: 'Settings loaded from local storage'
        };
      }
      return {
        success: true,
        data: {},
        message: 'No settings found, using defaults'
      };
    } catch (error) {
      console.log('❌ Error loading settings from storage:', error);
      return {
        success: false,
        data: {},
        message: 'Failed to load settings from storage'
      };
    }
  }
};

// Export default storage instance for direct use if needed
export default storage;
