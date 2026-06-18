/**
 * Integration stubs - replaced Base44 SDK.
 * UploadFile uses Cloudinary when configured; InvokeLLM uses Client Portal API.
 */

const CLIENT_PORTAL_API_URL = import.meta.env.VITE_CLIENT_PORTAL_API_URL || 'https://brandedflow-client-portal-api.onrender.com';
const CLOUDINARY_CLOUD = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME;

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
  const result = await response.json();
  if (!result.ok && result.error) throw new Error(result.error);
  return result;
}

/** Upload file to Cloudinary (when configured) or return placeholder */
export const UploadFile = async ({ file }) => {
  if (!CLOUDINARY_CLOUD || !import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET) {
    console.warn('Cloudinary not configured - returning placeholder URL');
    return { file_url: URL.createObjectURL(file) };
  }
  const formData = new FormData();
  formData.append('file', file);
  formData.append('upload_preset', import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET);
  const res = await fetch(
    `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD}/upload`,
    { method: 'POST', body: formData }
  );
  const data = await res.json();
  return { file_url: data.secure_url };
};

/** Invoke LLM via Client Portal API */
export const InvokeLLM = async (params) => {
  try {
    const result = await apiCall('/generate', 'POST', params);
    return result.data;
  } catch (e) {
    console.warn('InvokeLLM error:', e.message);
    throw new Error('Content generation failed. Please try again.');
  }
};

/** Stubs - not yet implemented */
export const SendEmail = async () => {
  throw new Error('SendEmail not yet implemented');
};
export const SendSMS = async () => {
  throw new Error('SendSMS not yet implemented');
};
export const GenerateImage = async () => {
  throw new Error('GenerateImage not yet implemented');
};
export const ExtractDataFromUploadedFile = async () => {
  throw new Error('ExtractDataFromUploadedFile not yet implemented');
};
