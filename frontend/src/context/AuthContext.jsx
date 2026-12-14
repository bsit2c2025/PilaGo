import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from 'react';
import api from '../api/client';
import {
  clearOfflineSession,
  getOfflineSession,
  offlineSessionAllows,
  saveOfflineSession,
} from '../services/offlineStore';

const AuthContext = createContext(null);
const OFFLINE_EXPIRED_KEY = 'pilago_offline_session_expired';

const isAdministrator = (user) =>
  Boolean(user && user.is_active !== false && user.role === 'ADMIN');

const isConnectivityFailure = (error) =>
  !navigator.onLine || !error?.response || error.response.status >= 500;

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [offlineExpiresAt, setOfflineExpiresAt] = useState(null);
  const [offlineSessionExpired, setOfflineSessionExpired] = useState(false);

  useEffect(() => {
    let active = true;
    api.get('/auth/csrf/').catch(() => {});
    if (localStorage.getItem(OFFLINE_EXPIRED_KEY) === 'true') {
      setOfflineSessionExpired(true);
    }

    const reloadAfterExpiredSessionReconnects = () => {
      if (localStorage.getItem(OFFLINE_EXPIRED_KEY) === 'true')
        window.location.reload();
    };
    window.addEventListener('online', reloadAfterExpiredSessionReconnects);

    const restoreSession = async () => {
      const savedUser = localStorage.getItem('pilago_user');
      const token = localStorage.getItem('pilago_access_token');
      if (!savedUser || !token) {
        if (active) setLoading(false);
        return;
      }

      let cachedUser;
      try {
        cachedUser = JSON.parse(savedUser);
      } catch (error) {
        console.error('Failed to parse user cache', error);
        localStorage.removeItem('pilago_user');
        localStorage.removeItem('pilago_access_token');
        localStorage.removeItem('pilago_refresh_token');
        if (active) setLoading(false);
        return;
      }

      try {
        const response = await api.get('/users/profile/');
        const refreshedUser = { ...cachedUser, ...response.data };
        localStorage.setItem('pilago_user', JSON.stringify(refreshedUser));
        if (isAdministrator(refreshedUser)) {
          const session = await getOfflineSession().catch(() => null);
          if (active)
            setOfflineExpiresAt(
              offlineSessionAllows(session, refreshedUser)
                ? session.expiresAt
                : null,
            );
        } else {
          await clearOfflineSession().catch(() => {});
          if (active) setOfflineExpiresAt(null);
        }
        localStorage.removeItem(OFFLINE_EXPIRED_KEY);
        if (active) {
          setOfflineSessionExpired(false);
          setUser(refreshedUser);
        }
      } catch (error) {
        if (!isConnectivityFailure(error)) {
          await clearOfflineSession().catch(() => {});
          if (active) {
            setOfflineExpiresAt(null);
            setOfflineSessionExpired(false);
            setUser(null);
          }
          return;
        }
        const session = await getOfflineSession().catch(() => null);
        if (offlineSessionAllows(session, cachedUser)) {
          if (active) {
            setOfflineExpiresAt(session.expiresAt);
            setOfflineSessionExpired(false);
            setUser(cachedUser);
          }
          localStorage.removeItem(OFFLINE_EXPIRED_KEY);
        } else {
          const expired = Boolean(session && session.expiresAt <= Date.now());
          if (expired) localStorage.setItem(OFFLINE_EXPIRED_KEY, 'true');
          if (active) {
            setOfflineExpiresAt(expired ? session.expiresAt : null);
            setOfflineSessionExpired(expired);
            setUser(null);
          }
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    restoreSession();
    return () => {
      active = false;
      window.removeEventListener('online', reloadAfterExpiredSessionReconnects);
    };
  }, []);

  useEffect(() => {
    if (!offlineExpiresAt) return undefined;
    const expireOfflineAccess = () => {
      if (Date.now() < offlineExpiresAt || navigator.onLine) return;
      setUser(null);
      setOfflineSessionExpired(true);
      localStorage.setItem(OFFLINE_EXPIRED_KEY, 'true');
    };
    const timeout = window.setTimeout(
      expireOfflineAccess,
      Math.max(0, offlineExpiresAt - Date.now()),
    );
    window.addEventListener('offline', expireOfflineAccess);
    return () => {
      window.clearTimeout(timeout);
      window.removeEventListener('offline', expireOfflineAccess);
    };
  }, [offlineExpiresAt]);

  useEffect(() => {
    if (!user) return undefined;
    let active = true;
    const enforceOfflineSession = async () => {
      if (navigator.onLine) return;
      const session = await getOfflineSession().catch(() => null);
      if (!active || offlineSessionAllows(session, user)) return;
      setUser(null);
      setOfflineExpiresAt(session?.expiresAt || null);
      setOfflineSessionExpired(true);
      localStorage.setItem(OFFLINE_EXPIRED_KEY, 'true');
    };
    window.addEventListener('offline', enforceOfflineSession);
    enforceOfflineSession();
    return () => {
      active = false;
      window.removeEventListener('offline', enforceOfflineSession);
    };
  }, [user]);

  const login = async (username, password) => {
    const res = await api.post('/auth/login/', { username, password });
    localStorage.setItem('pilago_access_token', res.data.access);
    localStorage.setItem('pilago_refresh_token', res.data.refresh);
    localStorage.setItem('pilago_user', JSON.stringify(res.data.user));
    setUser(res.data.user);
    localStorage.removeItem(OFFLINE_EXPIRED_KEY);
    setOfflineSessionExpired(false);
    if (isAdministrator(res.data.user)) {
      try {
        const session = await saveOfflineSession(res.data.user);
        setOfflineExpiresAt(session.expiresAt);
      } catch {
        setOfflineExpiresAt(null);
      }
    } else {
      await clearOfflineSession().catch(() => {});
      setOfflineExpiresAt(null);
    }
    return res.data.user;
  };

  const logout = async () => {
    const refreshToken = localStorage.getItem('pilago_refresh_token');
    if (refreshToken) {
      try {
        await api.post('/auth/logout/', { refresh: refreshToken });
      } catch {
        // Local logout still removes the session if the server is unavailable.
      }
    }
    localStorage.removeItem('pilago_access_token');
    localStorage.removeItem('pilago_refresh_token');
    localStorage.removeItem('pilago_user');
    localStorage.removeItem(OFFLINE_EXPIRED_KEY);
    clearOfflineSession().catch(() => {});
    setOfflineExpiresAt(null);
    setOfflineSessionExpired(false);
    setUser(null);
  };

  const refreshProfile = useCallback(async () => {
    try {
      const res = await api.get('/users/profile/');
      const updated = { ...(user || {}), ...res.data };
      setUser(updated);
      localStorage.setItem('pilago_user', JSON.stringify(updated));
      if (isAdministrator(updated)) {
        const session = await getOfflineSession().catch(() => null);
        setOfflineExpiresAt(
          offlineSessionAllows(session, updated) ? session.expiresAt : null,
        );
      } else {
        await clearOfflineSession().catch(() => {});
        setOfflineExpiresAt(null);
      }
      localStorage.removeItem(OFFLINE_EXPIRED_KEY);
      setOfflineSessionExpired(false);
      return updated;
    } catch (e) {
      console.error('Failed to refresh profile', e);
      if (!isConnectivityFailure(e)) return null;
      const session = await getOfflineSession().catch(() => null);
      if (offlineSessionAllows(session, user)) return user;
      return null;
    }
  }, [user]);

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        logout,
        refreshProfile,
        offlineSessionExpired,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
