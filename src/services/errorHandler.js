// Error handling and notification system
class ErrorHandler {
  constructor() {
    this.errorLog = [];
    this.maxLogSize = 100;
    this.notificationCallbacks = new Set();
  }

  // Error types
  static ErrorTypes = {
    NETWORK: 'NETWORK_ERROR',
    VALIDATION: 'VALIDATION_ERROR',
    AUTHENTICATION: 'AUTH_ERROR',
    AUTHORIZATION: 'AUTHORIZATION_ERROR',
    SERVER: 'SERVER_ERROR',
    CLIENT: 'CLIENT_ERROR',
    UNKNOWN: 'UNKNOWN_ERROR'
  };

  // Error severity levels
  static Severity = {
    LOW: 'low',
    MEDIUM: 'medium',
    HIGH: 'high',
    CRITICAL: 'critical'
  };

  // Handle different types of errors
  handleError(error, context = {}) {
    const errorInfo = this.parseError(error, context);
    this.logError(errorInfo);
    this.notifyError(errorInfo);
    
    return errorInfo;
  }

  parseError(error, context) {
    const errorInfo = {
      id: this.generateErrorId(),
      timestamp: new Date().toISOString(),
      message: error.message || 'เกิดข้อผิดพลาดที่ไม่ทราบสาเหตุ',
      type: this.determineErrorType(error),
      severity: this.determineSeverity(error),
      context,
      stack: error.stack,
      userAgent: navigator.userAgent,
      url: window.location.href
    };

    // Add user-friendly message
    errorInfo.userMessage = this.getUserFriendlyMessage(errorInfo);

    return errorInfo;
  }

  determineErrorType(error) {
    if (error.name === 'NetworkError' || error.message.includes('fetch')) {
      return ErrorHandler.ErrorTypes.NETWORK;
    }
    
    if (error.message.includes('401') || error.message.includes('Unauthorized')) {
      return ErrorHandler.ErrorTypes.AUTHENTICATION;
    }
    
    if (error.message.includes('403') || error.message.includes('Forbidden')) {
      return ErrorHandler.ErrorTypes.AUTHORIZATION;
    }
    
    if (error.message.includes('400') || error.message.includes('validation')) {
      return ErrorHandler.ErrorTypes.VALIDATION;
    }
    
    if (error.message.includes('5')) {
      return ErrorHandler.ErrorTypes.SERVER;
    }
    
    return ErrorHandler.ErrorTypes.CLIENT;
  }

  determineSeverity(error) {
    if (error.message.includes('5') || error.name === 'NetworkError') {
      return ErrorHandler.Severity.HIGH;
    }
    
    if (error.message.includes('401') || error.message.includes('403')) {
      return ErrorHandler.Severity.MEDIUM;
    }
    
    return ErrorHandler.Severity.LOW;
  }

  getUserFriendlyMessage(errorInfo) {
    switch (errorInfo.type) {
      case ErrorHandler.ErrorTypes.NETWORK:
        return 'ไม่สามารถเชื่อมต่อกับเซิร์ฟเวอร์ได้ กรุณาตรวจสอบการเชื่อมต่ออินเทอร์เน็ต';
      
      case ErrorHandler.ErrorTypes.AUTHENTICATION:
        return 'กรุณาเข้าสู่ระบบใหม่อีกครั้ง';
      
      case ErrorHandler.ErrorTypes.AUTHORIZATION:
        return 'คุณไม่มีสิทธิ์ในการเข้าถึงข้อมูลนี้';
      
      case ErrorHandler.ErrorTypes.VALIDATION:
        return 'ข้อมูลที่กรอกไม่ถูกต้อง กรุณาตรวจสอบและลองใหม่';
      
      case ErrorHandler.ErrorTypes.SERVER:
        return 'เซิร์ฟเวอร์ขัดข้อง กรุณาลองใหม่ในภายหลัง';
      
      default:
        return 'เกิดข้อผิดพลาด กรุณาลองใหม่อีกครั้ง';
    }
  }

  logError(errorInfo) {
    this.errorLog.unshift(errorInfo);
    
    // Keep log size manageable
    if (this.errorLog.length > this.maxLogSize) {
      this.errorLog = this.errorLog.slice(0, this.maxLogSize);
    }

    // Log to console in development
    if (process.env.NODE_ENV === 'development') {
      console.error('Error logged:', errorInfo);
    }

    // Send to external logging service in production
    if (process.env.NODE_ENV === 'production') {
      this.sendToLoggingService(errorInfo);
    }
  }

  notifyError(errorInfo) {
    this.notificationCallbacks.forEach(callback => {
      try {
        callback(errorInfo);
      } catch (error) {
        console.error('Error in notification callback:', error);
      }
    });
  }

  // Subscribe to error notifications
  onError(callback) {
    this.notificationCallbacks.add(callback);
    
    return () => {
      this.notificationCallbacks.delete(callback);
    };
  }

  // Get error logs
  getErrorLog(filters = {}) {
    let filteredLog = [...this.errorLog];

    if (filters.type) {
      filteredLog = filteredLog.filter(error => error.type === filters.type);
    }

    if (filters.severity) {
      filteredLog = filteredLog.filter(error => error.severity === filters.severity);
    }

    if (filters.since) {
      const sinceDate = new Date(filters.since);
      filteredLog = filteredLog.filter(error => new Date(error.timestamp) >= sinceDate);
    }

    return filteredLog;
  }

  // Clear error log
  clearErrorLog() {
    this.errorLog = [];
  }

  // Generate unique error ID
  generateErrorId() {
    return 'ERR_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
  }

  // Send to external logging service (placeholder)
  async sendToLoggingService(errorInfo) {
    try {
      // In a real application, this would send to a service like Sentry, LogRocket, etc.
      // await fetch('/api/errors', {
      //   method: 'POST',
      //   headers: { 'Content-Type': 'application/json' },
      //   body: JSON.stringify(errorInfo)
      // });
    } catch (error) {
      console.error('Failed to send error to logging service:', error);
    }
  }

  // Retry mechanism for failed operations
  async retry(operation, maxAttempts = 3, delay = 1000) {
    let lastError;
    
    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      try {
        return await operation();
      } catch (error) {
        lastError = error;
        
        if (attempt === maxAttempts) {
          throw this.handleError(error, { 
            operation: operation.name,
            attempt,
            maxAttempts 
          });
        }
        
        // Wait before retry with exponential backoff
        await new Promise(resolve => setTimeout(resolve, delay * Math.pow(2, attempt - 1)));
      }
    }
  }
}

// Notification system
class NotificationManager {
  constructor() {
    this.notifications = [];
    this.subscribers = new Set();
    this.maxNotifications = 10;
  }

  // Notification types
  static Types = {
    SUCCESS: 'success',
    ERROR: 'error',
    WARNING: 'warning',
    INFO: 'info'
  };

  show(message, type = NotificationManager.Types.INFO, options = {}) {
    const notification = {
      id: this.generateId(),
      message,
      type,
      timestamp: Date.now(),
      duration: options.duration || 5000,
      persistent: options.persistent || false,
      action: options.action || null
    };

    this.notifications.unshift(notification);
    
    // Keep notifications manageable
    if (this.notifications.length > this.maxNotifications) {
      this.notifications = this.notifications.slice(0, this.maxNotifications);
    }

    this.notifySubscribers();

    // Auto-remove non-persistent notifications
    if (!notification.persistent) {
      setTimeout(() => {
        this.remove(notification.id);
      }, notification.duration);
    }

    return notification.id;
  }

  remove(id) {
    this.notifications = this.notifications.filter(n => n.id !== id);
    this.notifySubscribers();
  }

  clear() {
    this.notifications = [];
    this.notifySubscribers();
  }

  subscribe(callback) {
    this.subscribers.add(callback);
    
    return () => {
      this.subscribers.delete(callback);
    };
  }

  notifySubscribers() {
    this.subscribers.forEach(callback => {
      try {
        callback([...this.notifications]);
      } catch (error) {
        console.error('Error in notification subscriber:', error);
      }
    });
  }

  generateId() {
    return 'NOTIF_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
  }

  // Convenience methods
  success(message, options = {}) {
    return this.show(message, NotificationManager.Types.SUCCESS, options);
  }

  error(message, options = {}) {
    return this.show(message, NotificationManager.Types.ERROR, options);
  }

  warning(message, options = {}) {
    return this.show(message, NotificationManager.Types.WARNING, options);
  }

  info(message, options = {}) {
    return this.show(message, NotificationManager.Types.INFO, options);
  }
}

// Create singleton instances
const errorHandler = new ErrorHandler();
const notificationManager = new NotificationManager();

// Connect error handler to notification manager
errorHandler.onError((errorInfo) => {
  if (errorInfo.severity === ErrorHandler.Severity.HIGH || 
      errorInfo.severity === ErrorHandler.Severity.CRITICAL) {
    notificationManager.error(errorInfo.userMessage, { persistent: true });
  } else {
    notificationManager.warning(errorInfo.userMessage);
  }
});

export { errorHandler, notificationManager, ErrorHandler, NotificationManager };
