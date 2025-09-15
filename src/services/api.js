const users = {
  "0811111111": { 
    id: 1,
    phone: "0811111111", 
    password: "Aa112233", 
    role: "player", 
    balance: 15750.50, 
    name: "สมชาย ใจดี",
    status: "active",
    joinDate: "2024-01-15",
    level: 2,
    transactions: [
      { id: 1001, type: "deposit", amount: 5000, date: "2024-01-15 10:30:00", status: "completed" },
      { id: 1002, type: "bonus", amount: 500, date: "2024-01-15 10:35:00", status: "completed" },
      { id: 1003, type: "withdraw", amount: 2000, date: "2024-01-16 14:20:00", status: "pending" }
    ]
  },
  "0822222222": { 
    id: 2,
    phone: "0822222222", 
    password: "Bb223344", 
    role: "player", 
    balance: 8250.75, 
    name: "สมหญิง รักเงิน",
    status: "active",
    joinDate: "2024-01-20",
    level: 1,
    transactions: [
      { id: 2001, type: "deposit", amount: 3000, date: "2024-01-20 09:15:00", status: "completed" },
      { id: 2002, type: "bet", amount: 500, date: "2024-01-20 11:45:00", status: "completed" }
    ]
  },
  "0833333333": { 
    id: 3,
    phone: "0833333333", 
    password: "Cc334455", 
    role: "player", 
    balance: 25000.00, 
    name: "สมศักดิ์ มีเงิน",
    status: "suspended",
    joinDate: "2024-01-10",
    level: 3,
    transactions: [
      { id: 3001, type: "deposit", amount: 20000, date: "2024-01-10 16:00:00", status: "completed" },
      { id: 3002, type: "bonus", amount: 2000, date: "2024-01-10 16:05:00", status: "completed" },
      { id: 3003, type: "withdraw", amount: 5000, date: "2024-01-25 13:30:00", status: "failed" }
    ]
  },
  "admin": { 
    id: 999,
    phone: "admin", 
    password: "admin123", 
    role: "admin",
    name: "ผู้ดูแลระบบ"
  }
};

import { errorHandler, notificationManager } from './errorHandler.js';
import dataManager from './dataManager.js';

const delay = (ms) => new Promise(res => setTimeout(res, ms));

// Enhanced API functions with better error handling and data management

export const loginApi = async (phone, password) => {
  try {
    await delay(500);
    
    // Validate input
    const validation = dataManager.validateUser({ phone, password });
    if (!validation.isValid) {
      throw new Error(validation.errors.join(', '));
    }
    
    const user = users[phone];
    if (user && user.password === password) {
      // Cache user data
      dataManager.setCache(`user_${phone}`, user);
      
      // Log successful login
      dataManager.emit('user_login', { phone, timestamp: Date.now() });
      
      notificationManager.success('เข้าสู่ระบบสำเร็จ');
      
      return { 
        success: true, 
        user: { 
          phone: user.phone, 
          role: user.role, 
          balance: user.balance,
          level: user.level || 1
        } 
      };
    } else {
      throw new Error('เบอร์โทรศัพท์หรือรหัสผ่านไม่ถูกต้อง');
    }
  } catch (error) {
    const errorInfo = errorHandler.handleError(error, { operation: 'login', phone });
    return { success: false, message: errorInfo.userMessage };
  }
};

export const registerApi = async (phone, password) => {
  await delay(500);
  if (users[phone]) {
    return { success: false, message: "Phone number already registered" };
  } else {
    users[phone] = { phone, password, role: "player", balance: 0, transactions: [] };
    return { success: true, user: { phone, role: "player", balance: 0 } };
  }
};

export const getUserDataApi = async (phone) => {
  await delay(300);
  const user = users[phone];
  if (user) {
    return { success: true, user: { phone: user.phone, role: user.role, balance: user.balance, transactions: user.transactions } };
  } else {
    return { success: false, message: "User not found" };
  }
};

export const depositApi = async (phone, amount) => {
  try {
    await delay(500);
    
    // Validate transaction
    const validation = dataManager.validateTransaction({ type: 'deposit', amount });
    if (!validation.isValid) {
      throw new Error(validation.errors.join(', '));
    }
    
    const user = users[phone];
    if (!user || user.role !== "player") {
      throw new Error('ไม่พบข้อมูลผู้ใช้หรือไม่มีสิทธิ์');
    }
    
    // Process deposit
    user.balance += amount;
    const transaction = {
      id: Date.now(),
      type: "deposit",
      amount,
      date: new Date().toLocaleString('th-TH'),
      status: "completed"
    };
    
    user.transactions.unshift(transaction);
    
    // Clear cache and emit event
    dataManager.clearCache(`user_${phone}`);
    dataManager.emit('transaction_created', { ...transaction, userPhone: phone });
    
    notificationManager.success(`ฝากเงิน ${dataManager.formatCurrency(amount)} สำเร็จ`);
    
    return { 
      success: true, 
      newBalance: user.balance, 
      transaction: { ...transaction, userPhone: phone }
    };
  } catch (error) {
    const errorInfo = errorHandler.handleError(error, { operation: 'deposit', phone, amount });
    return { success: false, message: errorInfo.userMessage };
  }
};

export const withdrawApi = async (phone, amount) => {
  try {
    await delay(500);
    
    // Validate transaction
    const validation = dataManager.validateTransaction({ type: 'withdraw', amount });
    if (!validation.isValid) {
      throw new Error(validation.errors.join(', '));
    }
    
    const user = users[phone];
    if (!user || user.role !== "player") {
      throw new Error('ไม่พบข้อมูลผู้ใช้หรือไม่มีสิทธิ์');
    }
    
    if (user.balance < amount) {
      throw new Error('ยอดเงินไม่เพียงพอ');
    }
    
    // Process withdrawal
    user.balance -= amount;
    const transaction = {
      id: Date.now(),
      type: "withdraw",
      amount,
      date: new Date().toLocaleString('th-TH'),
      status: "pending"
    };
    
    user.transactions.unshift(transaction);
    
    // Clear cache and emit event
    dataManager.clearCache(`user_${phone}`);
    dataManager.emit('transaction_created', { ...transaction, userPhone: phone });
    
    notificationManager.success(`ส่งคำขอถอนเงิน ${dataManager.formatCurrency(amount)} สำเร็จ`);
    
    return { 
      success: true, 
      newBalance: user.balance, 
      transaction: { ...transaction, userPhone: phone }
    };
  } catch (error) {
    const errorInfo = errorHandler.handleError(error, { operation: 'withdraw', phone, amount });
    return { success: false, message: errorInfo.userMessage };
  }
};

export const getAdminStatsApi = async () => {
  await delay(500);
  const totalPlayers = Object.values(users).filter(u => u.role === "player").length;
  const onlinePlayers = Math.floor(Math.random() * totalPlayers);
  const todayDeposit = Math.floor(Math.random() * 100000) + 50000;
  const pendingWithdrawals = Math.floor(Math.random() * 20);

  return {
    success: true,
    stats: {
      totalPlayers,
      onlinePlayers,
      todayDeposit,
      pendingWithdrawals
    }
  };
};

export const getMembersApi = async () => {
  await delay(500);
  const playerMembers = Object.values(users).filter(u => u.role === "player").map(u => ({
    id: u.id,
    phone: u.phone,
    name: u.name,
    balance: u.balance,
    status: u.status,
    joinDate: u.joinDate,
    level: u.level
  }));
  return { success: true, members: playerMembers };
};

export const getTransactionsApi = async () => {
  await delay(500);
  const allTransactions = Object.values(users).flatMap(u => u.transactions.map(t => ({ ...t, userPhone: u.phone })));
  return { success: true, transactions: allTransactions.sort((a, b) => b.id - a.id) };
};
