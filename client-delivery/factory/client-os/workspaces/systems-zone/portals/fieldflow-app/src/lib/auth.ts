import netlifyIdentity, { type User } from "netlify-identity-widget";

let initialized = false;

export function initAuth() {
  if (initialized) return;
  netlifyIdentity.init({ logo: false });
  initialized = true;
}

export function getToken(): string | null {
  const user = netlifyIdentity.currentUser();
  if (!user) return null;
  // The widget caches the jwt in the user record; fetch fresh if expired.
  return user.token?.access_token || null;
}

export async function getFreshToken(): Promise<string | null> {
  const user = netlifyIdentity.currentUser();
  if (!user) return null;
  try {
    // jwt() auto-refreshes if within 60s of expiry
    const token = await (user as unknown as { jwt: (force?: boolean) => Promise<string> }).jwt(false);
    return token || null;
  } catch {
    return null;
  }
}

export function currentUser(): User | null {
  return netlifyIdentity.currentUser();
}

export function openLogin() {
  netlifyIdentity.open("login");
}

export function openSignup() {
  netlifyIdentity.open("signup");
}

export function logout() {
  netlifyIdentity.logout();
}

export function onLogin(fn: (user: User) => void) {
  netlifyIdentity.on("login", fn);
}

export function onLogout(fn: () => void) {
  netlifyIdentity.on("logout", fn);
}

export function close() {
  netlifyIdentity.close();
}
