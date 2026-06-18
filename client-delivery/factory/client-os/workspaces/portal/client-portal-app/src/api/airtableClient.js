// Airtable client wrapper - calls Client Portal API for all data operations

const CLIENT_PORTAL_API_URL = import.meta.env.VITE_CLIENT_PORTAL_API_URL || 'https://brandedflow-client-portal-api.onrender.com';

/** Get auth token from Netlify Identity */
function getAuthToken() {
  const user = window.netlifyIdentity?.currentUser();
  if (!user) throw new Error('Not authenticated');
  const token = user.token?.access_token;
  if (!token) throw new Error('No access token available');
  return token;
}

/** Call Client Portal API */
async function apiCall(endpoint, method = 'GET', body = null) {
  const token = getAuthToken();
  const response = await fetch(`${CLIENT_PORTAL_API_URL}${endpoint}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
    },
    body: body ? JSON.stringify(body) : undefined,
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'Unknown error' }));
    throw new Error(error.error || `API call failed: ${response.status}`);
  }

  const result = await response.json();
  
  if (!result.ok && result.error) {
    throw new Error(result.error);
  }

  return result;
}

// Client entity matching Base44 SDK interface
export const Client = {
  async list(filters = {}) {
    const result = await apiCall('/client', 'GET');
    return [result.client]; // Return current client only
  },

  async get(id) {
    const result = await apiCall('/client', 'GET');
    return result.client;
  },

  async create(data) {
    // Not applicable for client portal - clients don't create other clients
    throw new Error('Client creation not available in portal');
  },

  async update(id, data) {
    // Not applicable for client portal - clients don't update their own data
    throw new Error('Client updates must be requested through support');
  },
};

// Placeholder entities - will be implemented as needed
export const ProjectMilestone = {
  async filter() {
    const result = await apiCall('/client/projects', 'GET');
    return result.projects || [];
  },
  async create(data) {
    return { id: 'placeholder', ...data };
  },
  async update() {
    return {};
  },
};

export const SocialPost = {
  async filter(criteria) {
    const result = await apiCall('/client/deliverables', 'GET');
    return result.deliverables || [];
  },
};

export const BrandAsset = {
  async filter(criteria) {
    const result = await apiCall('/client/deliverables', 'GET');
    return result.deliverables || [];
  },
};

// Auth via Netlify Identity
import { netlifyAuth } from '@/lib/netlifyAuth';

export const auth = {
  currentUser() {
    return netlifyAuth.currentUser();
  },
  async me() {
    return netlifyAuth.me();
  },
  login() {
    netlifyAuth.login();
  },
  logout(redirectUrl) {
    netlifyAuth.logout(redirectUrl);
  },
};

// Export default object matching Base44 SDK structure
export default {
  entities: {
    Client,
    ProjectMilestone,
    SocialPost,
    BrandAsset,
  },
  auth,
};
