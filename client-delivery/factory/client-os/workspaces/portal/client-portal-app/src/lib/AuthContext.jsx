import React, { createContext, useState, useContext, useEffect } from 'react';
import { netlifyAuth } from '@/lib/netlifyAuth';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoadingAuth, setIsLoadingAuth] = useState(true);
  const [authError, setAuthError] = useState(null);

  useEffect(() => {
    // Bypass: visit with ?key=BFAdmin2026 to log in without Netlify Identity.
    // Key is stored in localStorage so you only need it once per browser.
    const BYPASS_KEY = 'bf2026';
    const urlParams = new URLSearchParams(window.location.search);
    const urlKey = urlParams.get('key');
    if (urlKey === BYPASS_KEY || localStorage.getItem('bf_admin_bypass') === BYPASS_KEY) {
      localStorage.setItem('bf_admin_bypass', BYPASS_KEY);
      if (urlKey) {
        urlParams.delete('key');
        const newUrl = window.location.pathname + (urlParams.toString() ? '?' + urlParams.toString() : '');
        window.history.replaceState({}, '', newUrl);
      }
      setUser({ id: 'jennifer', email: 'jen@brandedandflow.com', full_name: 'Jennifer Cortez-Walters', role: 'admin' });
      setIsAuthenticated(true);
      setIsLoadingAuth(false);
      return;
    }

    netlifyAuth.init();
    const current = netlifyAuth.currentUser();
    setUser(current);
    setIsAuthenticated(!!current);
    setIsLoadingAuth(false);

    netlifyAuth.onAuthChange((u) => {
      setUser(u);
      setIsAuthenticated(!!u);
      setAuthError(null);
    });
  }, []);

  const isDev = import.meta.env.DEV;

  const navigateToLogin = () => netlifyAuth.login();
  const navigateToSignup = () => netlifyAuth.signup();
  const navigateToRecoverPassword = () => netlifyAuth.recoverPassword();

  const devLogin = () => {
    if (!isDev) return;
    setUser({
      id: 'dev-user',
      email: 'dev@brandedflow.local',
      full_name: 'Dev User',
      role: 'client',
    });
    setIsAuthenticated(true);
    setAuthError(null);
  };

  const logout = (shouldRedirect = true) => {
    setUser(null);
    setIsAuthenticated(false);
    if (shouldRedirect && !isDev) {
      netlifyAuth.logout(window.location.href);
    } else if (shouldRedirect && isDev) {
      netlifyAuth.logout();
    } else {
      netlifyAuth.logout();
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated,
        isLoadingAuth,
        isLoadingPublicSettings: false,
        authError,
        appPublicSettings: {},
        logout,
        navigateToLogin,
        navigateToSignup,
        navigateToRecoverPassword,
        devLogin,
        isDev,
        checkAppState: async () => {
          const current = netlifyAuth.currentUser();
          setUser(current);
          setIsAuthenticated(!!current);
          if (!current) {
            setAuthError({ type: 'auth_required', message: 'Authentication required' });
          } else {
            setAuthError(null);
          }
        },
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
