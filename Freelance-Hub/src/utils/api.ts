import { projectId, publicAnonKey } from './supabase/info';

const API_BASE_URL = `https://${projectId}.supabase.co/functions/v1/make-server-b8ab8d29`;

// Get auth token from localStorage
export function getAuthToken(): string | null {
  return localStorage.getItem('access_token');
}

// Set auth token
export function setAuthToken(token: string) {
  localStorage.setItem('access_token', token);
}

// Remove auth token
export function removeAuthToken() {
  localStorage.removeItem('access_token');
  localStorage.removeItem('user_data');
}

// Get current user data
export function getCurrentUser() {
  const userData = localStorage.getItem('user_data');
  return userData ? JSON.parse(userData) : null;
}

// Set current user data
export function setCurrentUser(user: any) {
  localStorage.setItem('user_data', JSON.stringify(user));
}

// Generic API call helper
async function apiCall(
  endpoint: string,
  options: RequestInit = {},
  useAuth: boolean = true
): Promise<any> {
  const token = useAuth ? getAuthToken() : null;
  
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...(token ? { 'Authorization': `Bearer ${token}` } : { 'Authorization': `Bearer ${publicAnonKey}` }),
    ...options.headers,
  };

  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers,
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || 'API request failed');
    }

    return data;
  } catch (error) {
    console.error(`API Error (${endpoint}):`, error);
    throw error;
  }
}

// ========== AUTH API ==========

export const authAPI = {
  clientSignup: async (data: any) => {
    return apiCall('/auth/client/signup', {
      method: 'POST',
      body: JSON.stringify(data),
    }, false);
  },

  freelancerSignup: async (data: any) => {
    return apiCall('/auth/freelancer/signup', {
      method: 'POST',
      body: JSON.stringify(data),
    }, false);
  },

  login: async (email: string, password: string) => {
    const response = await apiCall('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }, false);
    
    if (response.session) {
      setAuthToken(response.session.access_token);
      setCurrentUser(response.user);
    }
    
    return response;
  },

  logout: async () => {
    removeAuthToken();
    return apiCall('/auth/logout', { method: 'POST' }, false);
  },

  getSession: async () => {
    return apiCall('/auth/session');
  },
};

// ========== USER API ==========

export const userAPI = {
  getProfile: async (userId: string) => {
    return apiCall(`/users/${userId}`);
  },

  updateProfile: async (userId: string, updates: any) => {
    return apiCall(`/users/${userId}`, {
      method: 'PUT',
      body: JSON.stringify(updates),
    });
  },

  searchFreelancers: async (params: { category?: string; location?: string; skills?: string }) => {
    const queryParams = new URLSearchParams(params as any).toString();
    return apiCall(`/freelancers/search?${queryParams}`, {}, false);
  },

  follow: async (userId: string, action: 'follow' | 'unfollow') => {
    return apiCall(`/users/${userId}/follow`, {
      method: 'POST',
      body: JSON.stringify({ action }),
    });
  },
};

// ========== ORDERS API ==========

export const ordersAPI = {
  create: async (orderData: any) => {
    return apiCall('/orders', {
      method: 'POST',
      body: JSON.stringify(orderData),
    });
  },

  updateStatus: async (orderId: string, status: string) => {
    return apiCall(`/orders/${orderId}/status`, {
      method: 'PUT',
      body: JSON.stringify({ status }),
    });
  },

  updateOrderStatus: async (orderId: string, status: string) => {
    return apiCall(`/orders/${orderId}`, {
      method: 'PUT',
      body: JSON.stringify({ status }),
    });
  },

  getUserOrders: async (userId: string) => {
    return apiCall(`/orders/user/${userId}`);
  },

  getOrderById: async (orderId: string) => {
    return apiCall(`/orders/${orderId}`);
  },

  updateOrder: async (orderId: string, data: any) => {
    return apiCall(`/orders/${orderId}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },

  addOrderUpdate: async (orderId: string, update: any) => {
    return apiCall(`/orders/${orderId}/updates`, {
      method: 'POST',
      body: JSON.stringify(update),
    });
  },
};

// ========== PAYMENTS API ==========

export const paymentsAPI = {
  process: async (paymentData: any) => {
    return apiCall('/payments/process', {
      method: 'POST',
      body: JSON.stringify(paymentData),
    });
  },

  getTransactions: async (userId: string) => {
    return apiCall(`/transactions/user/${userId}`);
  },
};

// ========== REVIEWS API ==========

export const reviewsAPI = {
  create: async (reviewData: any) => {
    return apiCall('/reviews', {
      method: 'POST',
      body: JSON.stringify(reviewData),
    });
  },

  getFreelancerReviews: async (freelancerId: string) => {
    return apiCall(`/reviews/freelancer/${freelancerId}`, {}, false);
  },
};

// ========== CHAT API ==========

export const chatAPI = {
  sendMessage: async (messageData: any) => {
    return apiCall('/chat/messages', {
      method: 'POST',
      body: JSON.stringify(messageData),
    });
  },

  getMessages: async (userId1: string, userId2: string) => {
    return apiCall(`/chat/${userId1}/${userId2}`);
  },

  markAsRead: async (messageId: string) => {
    return apiCall(`/chat/messages/${messageId}/read`, {
      method: 'PUT',
    });
  },
};

// ========== NOTIFICATIONS API ==========

export const notificationsAPI = {
  getNotifications: async (userId: string) => {
    return apiCall(`/notifications/${userId}`);
  },

  markAsRead: async (notificationId: string) => {
    return apiCall(`/notifications/${notificationId}/read`, {
      method: 'PUT',
    });
  },
};

// ========== PORTFOLIO API ==========

export const portfolioAPI = {
  createPost: async (postData: any) => {
    return apiCall('/portfolio/posts', {
      method: 'POST',
      body: JSON.stringify(postData),
    });
  },

  getUserPosts: async (userId: string) => {
    return apiCall(`/portfolio/user/${userId}`, {}, false);
  },

  getFeed: async (userId: string) => {
    return apiCall(`/portfolio/feed/${userId}`);
  },
};

// ========== AI API ==========

export const aiAPI = {
  recommendFreelancers: async (projectData: any) => {
    return apiCall('/ai/recommend-freelancers', {
      method: 'POST',
      body: JSON.stringify(projectData),
    });
  },

  recommendProjects: async () => {
    return apiCall('/ai/recommend-projects', {
      method: 'POST',
      body: JSON.stringify({}),
    });
  },
};

// ========== ASSETS API ==========

export const assetsAPI = {
  upload: async (assetData: any) => {
    return apiCall('/assets', {
      method: 'POST',
      body: JSON.stringify(assetData),
    });
  },

  getByCategory: async (category: string) => {
    return apiCall(`/assets/category/${category}`, {}, false);
  },

  purchase: async (assetId: string, paymentMethod: string) => {
    return apiCall(`/assets/${assetId}/purchase`, {
      method: 'POST',
      body: JSON.stringify({ paymentMethod }),
    });
  },
};

// ========== FORUM API ==========

export const forumAPI = {
  createPost: async (postData: any) => {
    return apiCall('/forum/posts', {
      method: 'POST',
      body: JSON.stringify(postData),
    });
  },

  getPosts: async (category?: string) => {
    const query = category ? `?category=${category}` : '';
    return apiCall(`/forum/posts${query}`, {}, false);
  },

  addComment: async (postId: string, content: string) => {
    return apiCall(`/forum/posts/${postId}/comments`, {
      method: 'POST',
      body: JSON.stringify({ content }),
    });
  },
};

// ========== STATS API ==========

export const statsAPI = {
  getFreelancerStats: async (freelancerId: string) => {
    return apiCall(`/freelancers/${freelancerId}/stats`);
  },

  getAdminDashboard: async () => {
    return apiCall('/admin/dashboard');
  },
};
