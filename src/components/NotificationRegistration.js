import { useEffect } from 'react';

import { useAuth } from '../context/AuthContext';
import { registerPushToken } from '../services/notifications';

export default function NotificationRegistration() {
  const { isAuthenticated, user } = useAuth();

  useEffect(() => {
    if (!isAuthenticated || !user?.id) return;

    registerPushToken(user.id);
  }, [isAuthenticated, user?.id]);

  return null;
}
