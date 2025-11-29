import { useState, useEffect } from 'react';
import { Card, CardContent } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Bell, Package, MessageSquare, Star, Briefcase, X } from 'lucide-react';
import { notificationsAPI } from '../utils/api';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from './ui/sheet';

interface Notification {
  userId: string;
  type: string;
  title: string;
  message: string;
  orderId?: string;
  senderId?: string;
  read: boolean;
  createdAt: string;
}

interface NotificationsPanelProps {
  userId: string;
  isOpen: boolean;
  onClose: () => void;
}

export function NotificationsPanel({ userId, isOpen, onClose }: NotificationsPanelProps) {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen && userId) {
      loadNotifications();
    }
  }, [isOpen, userId]);

  const loadNotifications = async () => {
    try {
      setLoading(true);
      const response = await notificationsAPI.getNotifications(userId);
      setNotifications(response.notifications || []);
    } catch (error) {
      console.error('Failed to load notifications:', error);
    } finally {
      setLoading(false);
    }
  };

  const markAsRead = async (notificationId: string) => {
    try {
      await notificationsAPI.markAsRead(notificationId);
      setNotifications(prev =>
        prev.map(n =>
          n.userId + ':' + new Date(n.createdAt).getTime() === notificationId
            ? { ...n, read: true }
            : n
        )
      );
    } catch (error) {
      console.error('Failed to mark notification as read:', error);
    }
  };

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'new_order':
        return <Package className="h-5 w-5 text-blue-400" />;
      case 'new_message':
        return <MessageSquare className="h-5 w-5 text-green-400" />;
      case 'review_request':
        return <Star className="h-5 w-5 text-yellow-400" />;
      case 'project_match':
        return <Briefcase className="h-5 w-5 text-purple-400" />;
      default:
        return <Bell className="h-5 w-5 text-white/60" />;
    }
  };

  const formatTimeAgo = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffMins < 1) return 'Baru saja';
    if (diffMins < 60) return `${diffMins} menit yang lalu`;
    if (diffHours < 24) return `${diffHours} jam yang lalu`;
    if (diffDays < 7) return `${diffDays} hari yang lalu`;
    return date.toLocaleDateString('id-ID');
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <Sheet open={isOpen} onOpenChange={onClose}>
      <SheetContent className="bg-gradient-to-br from-purple-900/95 to-blue-900/95 backdrop-blur-xl border-white/20 text-white w-full sm:max-w-md overflow-y-auto">
        <SheetHeader>
          <div className="flex items-center justify-between">
            <SheetTitle className="text-white flex items-center gap-2">
              <Bell className="h-5 w-5" />
              Notifikasi
              {unreadCount > 0 && (
                <Badge className="bg-red-500 text-white ml-2">
                  {unreadCount}
                </Badge>
              )}
            </SheetTitle>
          </div>
        </SheetHeader>

        <div className="mt-6 space-y-3">
          {loading ? (
            <div className="text-center py-12">
              <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-white border-r-transparent"></div>
              <p className="mt-4 text-white/60">Memuat notifikasi...</p>
            </div>
          ) : notifications.length === 0 ? (
            <Card className="bg-black/60 backdrop-blur-md border-white/20">
              <CardContent className="py-12 text-center">
                <Bell className="h-12 w-12 mx-auto mb-4 text-white/40" />
                <p className="text-white/60">Belum ada notifikasi</p>
              </CardContent>
            </Card>
          ) : (
            notifications.map((notification, index) => {
              const notifId = `${notification.userId}:${new Date(notification.createdAt).getTime()}`;
              return (
                <Card
                  key={index}
                  className={`
                    bg-black/60 backdrop-blur-md border-white/20 
                    hover:bg-black/70 transition-all cursor-pointer
                    ${!notification.read ? 'border-l-4 border-l-blue-400' : ''}
                  `}
                  onClick={() => !notification.read && markAsRead(notifId)}
                >
                  <CardContent className="p-4">
                    <div className="flex items-start gap-3">
                      <div className="p-2 rounded-lg bg-white/20">
                        {getNotificationIcon(notification.type)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <h4 className={`${!notification.read ? 'font-semibold' : ''}`}>
                            {notification.title}
                          </h4>
                          {!notification.read && (
                            <div className="h-2 w-2 rounded-full bg-blue-400 flex-shrink-0 mt-1.5"></div>
                          )}
                        </div>
                        <p className="text-sm text-white/70 mt-1 line-clamp-2">
                          {notification.message}
                        </p>
                        <p className="text-xs text-white/50 mt-2">
                          {formatTimeAgo(notification.createdAt)}
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}
