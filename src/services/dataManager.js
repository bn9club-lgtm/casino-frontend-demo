// Centralized data management with caching and validation
class DataManager {
  constructor() {
    this.cache = new Map();
    this.cacheTimeout = 5 * 60 * 1000; // 5 minutes
    this.subscribers = new Map();
  }

  // Cache management
  setCache(key, data, timeout = this.cacheTimeout) {
    this.cache.set(key, {
      data,
      timestamp: Date.now(),
      timeout
    });
  }

  getCache(key) {
    const cached = this.cache.get(key);
    if (!cached) return null;

    const isExpired = Date.now() - cached.timestamp > cached.timeout;
    if (isExpired) {
      this.cache.delete(key);
      return null;
    }

    return cached.data;
  }

  clearCache(pattern = null) {
    if (pattern) {
      for (const key of this.cache.keys()) {
        if (key.includes(pattern)) {
          this.cache.delete(key);
        }
      }
    } else {
      this.cache.clear();
    }
  }

  // Data validation
  validateUser(user) {
    const errors = [];
    
    if (!user.phone || !/^0[0-9]{9}$/.test(user.phone)) {
      errors.push('เบอร์โทรศัพท์ไม่ถูกต้อง');
    }
    
    if (!user.password || user.password.length < 6) {
      errors.push('รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร');
    }
    
    return {
      isValid: errors.length === 0,
      errors
    };
  }

  validateTransaction(transaction) {
    const errors = [];
    
    if (!transaction.type || !['deposit', 'withdraw', 'bet', 'bonus'].includes(transaction.type)) {
      errors.push('ประเภทธุรกรรมไม่ถูกต้อง');
    }
    
    if (!transaction.amount || transaction.amount <= 0) {
      errors.push('จำนวนเงินต้องมากกว่า 0');
    }
    
    if (transaction.type === 'withdraw' && transaction.amount > 100000) {
      errors.push('จำนวนเงินถอนต้องไม่เกิน 100,000 บาท');
    }
    
    return {
      isValid: errors.length === 0,
      errors
    };
  }

  // Data transformation
  formatCurrency(amount, locale = 'th-TH') {
    return new Intl.NumberFormat(locale, {
      style: 'currency',
      currency: 'THB',
      minimumFractionDigits: 2
    }).format(amount);
  }

  formatDate(date, locale = 'th-TH') {
    return new Intl.DateTimeFormat(locale, {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(new Date(date));
  }

  formatPhoneNumber(phone) {
    if (!phone) return '';
    return phone.replace(/(\d{3})(\d{3})(\d{4})/, '$1-$2-$3');
  }

  // Data aggregation
  calculateStats(transactions) {
    const stats = {
      totalTransactions: transactions.length,
      totalDeposits: 0,
      totalWithdrawals: 0,
      totalBets: 0,
      totalBonus: 0,
      pendingCount: 0,
      completedCount: 0,
      failedCount: 0
    };

    transactions.forEach(transaction => {
      // Count by type
      switch (transaction.type) {
        case 'deposit':
          stats.totalDeposits += transaction.amount;
          break;
        case 'withdraw':
          stats.totalWithdrawals += transaction.amount;
          break;
        case 'bet':
          stats.totalBets += transaction.amount;
          break;
        case 'bonus':
          stats.totalBonus += transaction.amount;
          break;
      }

      // Count by status
      switch (transaction.status) {
        case 'pending':
          stats.pendingCount++;
          break;
        case 'completed':
          stats.completedCount++;
          break;
        case 'failed':
          stats.failedCount++;
          break;
      }
    });

    stats.netAmount = stats.totalDeposits + stats.totalBonus - stats.totalWithdrawals - stats.totalBets;
    stats.successRate = stats.totalTransactions > 0 
      ? (stats.completedCount / stats.totalTransactions * 100).toFixed(2)
      : 0;

    return stats;
  }

  calculateMemberStats(members) {
    const stats = {
      totalMembers: members.length,
      activeMembers: 0,
      suspendedMembers: 0,
      bannedMembers: 0,
      totalBalance: 0,
      averageBalance: 0,
      vipMembers: 0
    };

    members.forEach(member => {
      stats.totalBalance += member.balance || 0;
      
      switch (member.status) {
        case 'active':
          stats.activeMembers++;
          break;
        case 'suspended':
          stats.suspendedMembers++;
          break;
        case 'banned':
          stats.bannedMembers++;
          break;
      }

      if (member.level >= 3) {
        stats.vipMembers++;
      }
    });

    stats.averageBalance = stats.totalMembers > 0 
      ? stats.totalBalance / stats.totalMembers 
      : 0;

    return stats;
  }

  // Event subscription for real-time updates
  subscribe(event, callback) {
    if (!this.subscribers.has(event)) {
      this.subscribers.set(event, new Set());
    }
    this.subscribers.get(event).add(callback);

    // Return unsubscribe function
    return () => {
      const eventSubscribers = this.subscribers.get(event);
      if (eventSubscribers) {
        eventSubscribers.delete(callback);
      }
    };
  }

  emit(event, data) {
    const eventSubscribers = this.subscribers.get(event);
    if (eventSubscribers) {
      eventSubscribers.forEach(callback => {
        try {
          callback(data);
        } catch (error) {
          console.error(`Error in event subscriber for ${event}:`, error);
        }
      });
    }
  }

  // Data filtering and sorting
  filterTransactions(transactions, filters) {
    return transactions.filter(transaction => {
      if (filters.type && filters.type !== 'all' && transaction.type !== filters.type) {
        return false;
      }
      
      if (filters.status && filters.status !== 'all' && transaction.status !== filters.status) {
        return false;
      }
      
      if (filters.userPhone && !transaction.userPhone.includes(filters.userPhone)) {
        return false;
      }
      
      if (filters.dateFrom) {
        const transactionDate = new Date(transaction.date);
        const fromDate = new Date(filters.dateFrom);
        if (transactionDate < fromDate) {
          return false;
        }
      }
      
      if (filters.dateTo) {
        const transactionDate = new Date(transaction.date);
        const toDate = new Date(filters.dateTo);
        if (transactionDate > toDate) {
          return false;
        }
      }
      
      return true;
    });
  }

  sortData(data, sortBy, sortOrder = 'asc') {
    return [...data].sort((a, b) => {
      let aValue = a[sortBy];
      let bValue = b[sortBy];
      
      // Handle different data types
      if (typeof aValue === 'string') {
        aValue = aValue.toLowerCase();
        bValue = bValue.toLowerCase();
      }
      
      if (typeof aValue === 'number') {
        return sortOrder === 'asc' ? aValue - bValue : bValue - aValue;
      }
      
      if (aValue instanceof Date || !isNaN(Date.parse(aValue))) {
        const dateA = new Date(aValue);
        const dateB = new Date(bValue);
        return sortOrder === 'asc' ? dateA - dateB : dateB - dateA;
      }
      
      // String comparison
      if (sortOrder === 'asc') {
        return aValue > bValue ? 1 : aValue < bValue ? -1 : 0;
      } else {
        return aValue < bValue ? 1 : aValue > bValue ? -1 : 0;
      }
    });
  }

  // Pagination
  paginate(data, page, itemsPerPage) {
    const startIndex = (page - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    
    return {
      data: data.slice(startIndex, endIndex),
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(data.length / itemsPerPage),
        totalItems: data.length,
        itemsPerPage,
        startIndex: startIndex + 1,
        endIndex: Math.min(endIndex, data.length)
      }
    };
  }
}

// Create singleton instance
const dataManager = new DataManager();

export default dataManager;
