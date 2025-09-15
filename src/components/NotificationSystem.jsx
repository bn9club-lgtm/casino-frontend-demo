import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button.jsx';
import { Card, CardContent } from '@/components/ui/card.jsx';
import {
  CheckCircle,
  AlertCircle,
  AlertTriangle,
  Info,
  X
} from 'lucide-react';
import { notificationManager, NotificationManager } from '../services/errorHandler.js';

function NotificationSystem() {
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    const unsubscribe = notificationManager.subscribe(setNotifications);
    return unsubscribe;
  }, []);

  const getIcon = (type) => {
    switch (type) {
      case NotificationManager.Types.SUCCESS:
        return <CheckCircle className="h-5 w-5 text-green-500" />;
      case NotificationManager.Types.ERROR:
        return <AlertCircle className="h-5 w-5 text-red-500" />;
      case NotificationManager.Types.WARNING:
        return <AlertTriangle className="h-5 w-5 text-yellow-500" />;
      case NotificationManager.Types.INFO:
      default:
        return <Info className="h-5 w-5 text-blue-500" />;
    }
  };

  const getBackgroundColor = (type) => {
    switch (type) {
      case NotificationManager.Types.SUCCESS:
        return 'bg-green-500/20 border-green-500/30';
      case NotificationManager.Types.ERROR:
        return 'bg-red-500/20 border-red-500/30';
      case NotificationManager.Types.WARNING:
        return 'bg-yellow-500/20 border-yellow-500/30';
      case NotificationManager.Types.INFO:
      default:
        return 'bg-blue-500/20 border-blue-500/30';
    }
  };

  const handleRemove = (id) => {
    notificationManager.remove(id);
  };

  if (notifications.length === 0) {
    return null;
  }

  return (
    <div className="fixed top-4 right-4 z-50 space-y-2 max-w-sm">
      {notifications.map((notification) => (
        <Card
          key={notification.id}
          className={`${getBackgroundColor(notification.type)} backdrop-blur-lg border animate-in slide-in-from-right duration-300`}
        >
          <CardContent className="p-4">
            <div className="flex items-start space-x-3">
              <div className="flex-shrink-0">
                {getIcon(notification.type)}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm text-white font-medium">
                  {notification.message}
                </p>
                {notification.action && (
                  <Button
                    size="sm"
                    variant="outline"
                    className="mt-2 border-white/20 text-white hover:bg-white/10"
                    onClick={notification.action.onClick}
                  >
                    {notification.action.label}
                  </Button>
                )}
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => handleRemove(notification.id)}
                className="text-white hover:bg-white/10 flex-shrink-0"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

export default NotificationSystem;
