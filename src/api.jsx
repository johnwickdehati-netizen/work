const API_BASE_URL = 'http://10.11.105.56:8000'; // Use your computer's local IP for mobile access

const handleResponse = async (response) => {
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({ detail: response.statusText }));
    throw new Error(errorData.detail || 'An unknown error occurred.');
  }
  return response.json();
};

export const registerUser = async (phoneNumber) => {
  const formData = new FormData();
  formData.append('phone_number', phoneNumber);

  const response = await fetch(`${API_BASE_URL}/register`, {
    method: 'POST',
    body: formData,
  });
  return handleResponse(response);
};

export const verifyUser = async (phoneNumber, otp) => {
  const formData = new FormData();
  formData.append('phone_number', phoneNumber);
  formData.append('otp', otp);

  const response = await fetch(`${API_BASE_URL}/verify`, {
    method: 'POST',
    body: formData,
  });
  return handleResponse(response);
};

export const fetchReports = async () => {
  const response = await fetch(`${API_BASE_URL}/reports`);
  const data = await handleResponse(response);
  return data.reports; // The backend wraps it in a 'reports' object
};

export const submitReport = async (reportData) => {
    const formData = new FormData();
    formData.append('latitude', reportData.latitude);
    formData.append('longitude', reportData.longitude);
    formData.append('description', reportData.description);
    formData.append('image', reportData.image);

    const response = await fetch(`${API_BASE_URL}/reports`, {
        method: 'POST',
        body: formData,
    });
    return handleResponse(response);
};


export const searchReports = async (latitude, longitude, radius) => {
  // The correct endpoint is likely /reports/search based on backend docs
  const response = await fetch(`${API_BASE_URL}/reports/search?latitude=${latitude}&longitude=${longitude}&radius_meters=${radius}`);
  const data = await handleResponse(response);
  return data.reports;
};

// Social Media Endpoints
export const fetchSocialMediaPosts = async (filters = {}) => {
  // filters: { platform, hazard_type, sentiment }
  const params = new URLSearchParams();
  if (filters.platform) params.append('platform', filters.platform);
  if (filters.hazard_type) params.append('hazard_type', filters.hazard_type);
  if (filters.sentiment) params.append('sentiment', filters.sentiment);
  const url = `${API_BASE_URL}/social-media/posts${params.toString() ? '?' + params.toString() : ''}`;
  const response = await fetch(url);
  const data = await handleResponse(response);
  return data.posts;
};

export const fetchSocialMediaTrends = async () => {
  const response = await fetch(`${API_BASE_URL}/social-media/trends`);
  const data = await handleResponse(response);
  return data.trends;
};

// Welcome message (root endpoint)
export const fetchWelcomeMessage = async () => {
  const response = await fetch(`${API_BASE_URL}/`);
  return handleResponse(response);
};