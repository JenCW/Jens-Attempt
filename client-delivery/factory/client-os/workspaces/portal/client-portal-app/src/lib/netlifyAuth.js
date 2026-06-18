/**
 * Netlify Identity auth wrapper - replaces Base44 auth.
 * Requires Netlify Identity to be enabled on the site in Netlify dashboard.
 * APIUrl must point to the site where Identity is enabled (use .netlify.app if custom domain fails).
 */
import netlifyIdentity from 'netlify-identity-widget';

// Prefer env; fallback to Netlify default URL so Identity API is reached (custom domain can 404)
const SITE_URL =
  import.meta.env.VITE_NETLIFY_IDENTITY_URL ||
  import.meta.env.VITE_NETLIFY_SITE_URL ||
  'https://brandedflowclientportal.netlify.app';

// In dev we skip loading the widget so it doesn't try to fetch settings from Netlify (avoids "failed to load settings" on localhost)
const isDev = import.meta.env.DEV;

// Initialize on first use (idempotent)
let initialized = false;
function ensureInit() {
  if (typeof window === 'undefined') return;
  if (isDev) {
    initialized = true;
    return;
  }
  if (!initialized) {
    netlifyIdentity.init({ APIUrl: SITE_URL });
    initialized = true;
  }
}

/**
 * Map Netlify user to shape expected by portal (email, full_name, role).
 */
function mapUser(netlifyUser) {
  if (!netlifyUser) return null;
  return {
    id: netlifyUser.id,
    email: netlifyUser.email,
    full_name: netlifyUser.user_metadata?.full_name || netlifyUser.email?.split('@')[0] || 'User',
    role: netlifyUser.app_metadata?.role || 'client',
  };
}

export const netlifyAuth = {
  init() {
    ensureInit();
  },

  currentUser() {
    ensureInit();
    if (isDev) return null;
    const user = netlifyIdentity.currentUser();
    return mapUser(user);
  },

  /** Async get current user - for compatibility with User.me() */
  async me() {
    ensureInit();
    if (isDev) return null;
    const user = netlifyIdentity.currentUser();
    if (user) return mapUser(user);
    return new Promise((resolve, reject) => {
      const handler = (u) => {
        netlifyIdentity.off('login', handler);
        resolve(mapUser(u));
      };
      netlifyIdentity.on('login', handler);
      netlifyIdentity.open('login');
      // If user closes without logging in, reject after a timeout
      setTimeout(() => {
        netlifyIdentity.off('login', handler);
        if (!netlifyIdentity.currentUser()) {
          reject(new Error('Authentication required'));
        }
      }, 300000);
    });
  },

  login() {
    ensureInit();
    if (isDev) return;
    netlifyIdentity.open('login');
  },

  /** Open signup tab (only works if Netlify Identity registration is Open, not Invite-only) */
  signup() {
    ensureInit();
    if (isDev) return;
    netlifyIdentity.close();
    setTimeout(() => netlifyIdentity.open('signup'), 0);
  },

  /** Open forgot-password / recover flow */
  recoverPassword() {
    ensureInit();
    if (isDev) return;
    netlifyIdentity.close();
    setTimeout(() => netlifyIdentity.open('recover'), 0);
  },

  logout(redirectUrl) {
    if (isDev) return;
    ensureInit();
    netlifyIdentity.logout();
    if (redirectUrl && typeof window !== 'undefined') {
      window.location.href = redirectUrl;
    }
  },

  onAuthChange(callback) {
    ensureInit();
    if (isDev) return;
    netlifyIdentity.on('login', (user) => callback(mapUser(user)));
    netlifyIdentity.on('logout', () => callback(null));
  },
};
