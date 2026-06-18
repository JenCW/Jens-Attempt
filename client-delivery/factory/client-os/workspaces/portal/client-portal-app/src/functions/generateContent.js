// Client-side wrapper - calls Client Portal API for content generation
const CLIENT_PORTAL_API_URL = import.meta.env.VITE_CLIENT_PORTAL_API_URL || 'https://brandedflow-client-portal-api.onrender.com';

export async function generateContent(params) {
  // Get Netlify Identity token
  const user = window.netlifyIdentity?.currentUser();
  if (!user) {
    throw new Error('Not authenticated');
  }
  
  const token = user.token?.access_token;
  if (!token) {
    throw new Error('No access token available');
  }

  const response = await fetch(`${CLIENT_PORTAL_API_URL}/generate`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
    },
    body: JSON.stringify({
      prompt: params.prompt || params.topic,
      ...params,
    }),
  });
  
  const result = await response.json();
  if (!result.ok && result.error) throw new Error(result.error);
  return result.data;
}
