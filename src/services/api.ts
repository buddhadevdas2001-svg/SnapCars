import axios from 'axios';

const API_BASE_URL = 'http://localhost:4009/api/v1';

export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor to inject the JWT accessToken
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('accessToken');
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Flag to prevent infinite loops during token refreshing
let isRefreshing = false;
let failedQueue: any[] = [];

const processQueue = (error: any, token: string | null = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });
  failedQueue = [];
};

// Response interceptor for token refresh
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // If request failed with 401 Unauthorized and was not a login/refresh request
    if (
      error.response?.status === 401 &&
      !originalRequest._retry &&
      !originalRequest.url?.includes('/login') &&
      !originalRequest.url?.includes('/refresh-token') &&
      !originalRequest.url?.includes('/register')
    ) {
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        })
          .then((token) => {
            originalRequest.headers.Authorization = `Bearer ${token}`;
            return api(originalRequest);
          })
          .catch((err) => Promise.reject(err));
      }

      originalRequest._retry = true;
      isRefreshing = true;

      const refreshToken = localStorage.getItem('refreshToken');
      const role = localStorage.getItem('userRole'); // 'customer' or 'admin'

      if (!refreshToken) {
        isRefreshing = false;
        logoutUser();
        return Promise.reject(error);
      }

      try {
        const refreshEndpoint = role === 'admin' ? '/admin/refresh-token' : '/user/refresh-token';
        const response = await axios.post(`${API_BASE_URL}${refreshEndpoint}`, {
          refreshToken,
        });

        const newAccessToken = response.data.accessToken;
        localStorage.setItem('accessToken', newAccessToken);

        // Update default headers
        api.defaults.headers.common['Authorization'] = `Bearer ${newAccessToken}`;
        originalRequest.headers['Authorization'] = `Bearer ${newAccessToken}`;

        processQueue(null, newAccessToken);
        isRefreshing = false;

        return api(originalRequest);
      } catch (refreshError) {
        processQueue(refreshError, null);
        isRefreshing = false;
        logoutUser();
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

// Clear storage and trigger a logout custom event so App.tsx can handle state changes
export const logoutUser = () => {
  localStorage.removeItem('accessToken');
  localStorage.removeItem('refreshToken');
  localStorage.removeItem('userRole');
  localStorage.removeItem('userData');
  window.dispatchEvent(new Event('auth_logout'));
};

// Types & Interfaces
export interface Vehicle {
  _id: string;
  make: string;
  model: string;
  type: 'SUV' | 'Sedan' | 'Hatchback' | 'Bike';
  year: number;
  vehicleImage: string;
  fuelType: string;
  seatingCapacity: number;
  location: string;
  dailyRate: number;
  isAvailable: boolean;
  createdAt?: string;
}

export interface UserProfile {
  _id: string;
  userName: string;
  email: string;
  licenseNumber: string | null;
  licenseFile: string | null;
  isLicenseVerified: boolean;
  isActive: 'Active' | 'Inactive';
  role: 'customer' | 'admin';
  createdAt: string;
}

export interface Booking {
  _id: string;
  startDate: string;
  endDate: string;
  totalAmount: number;
  status: 'confirmed' | 'cancelled' | 'completed';
  bookedAt: string;
  user?: {
    _id: string;
    userName: string;
    email: string;
    licenseNumber: string | null;
  };
  vehicle?: {
    _id: string;
    make: string;
    model: string;
    type: string;
    location: string;
    vehicleImage?: string;
  };
  vehicleId?: string; // fallback if aggregate is not done
}

export interface DashboardStats {
  totalUsers: number;
  totalVehicles: number;
  availableVehicles: number;
  totalBookings: number;
  totalRevenue: number;
  recentBookings: any[];
}

// User Endpoints
export const authService = {
  register: async (registerData: any) => {
    const response = await api.post('/user/register', registerData);
    return response.data;
  },
  verifyOtp: async (email: string, otp: string) => {
    const response = await api.post('/user/verify-otp', { email, otp });
    return response.data;
  },
  resendOtp: async (email: string) => {
    const response = await api.post('/user/resend-otp', { email });
    return response.data;
  },
  login: async (credentials: any) => {
    const response = await api.post('/user/login', credentials);
    return response.data;
  },
  getProfile: async () => {
    const response = await api.get('/user/profile');
    return response.data;
  },
  uploadLicense: async (formData: FormData) => {
    const response = await api.post('/user/upload-license', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },
};

// Admin Endpoints
export const adminService = {
  login: async (credentials: any) => {
    const response = await api.post('/admin/login', credentials);
    return response.data;
  },
  getDashboardStats: async () => {
    const response = await api.get('/admin/dashboard');
    return response.data;
  },
  getUsers: async () => {
    const response = await api.get('/admin/users');
    return response.data;
  },
  getUser: async (id: string) => {
    const response = await api.get(`/admin/users/${id}`);
    return response.data;
  },
  verifyUserLicense: async (id: string) => {
    const response = await api.patch(`/admin/users/${id}/verify-license`);
    return response.data;
  },
  toggleUserStatus: async (id: string) => {
    const response = await api.patch(`/admin/users/${id}/toggle-status`);
    return response.data;
  },
  getVehicles: async (filters?: any) => {
    const response = await api.get('/admin/vehicles', { params: filters });
    return response.data;
  },
  getVehicle: async (id: string) => {
    const response = await api.get(`/admin/vehicles/${id}`);
    return response.data;
  },
  addVehicle: async (formData: FormData) => {
    const response = await api.post('/admin/vehicles', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },
  updateVehicle: async (id: string, formData: FormData) => {
    const response = await api.put(`/admin/vehicles/${id}`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },
  deleteVehicle: async (id: string) => {
    const response = await api.delete(`/admin/vehicles/${id}`);
    return response.data;
  },
  toggleVehicleAvailability: async (id: string) => {
    const response = await api.patch(`/admin/vehicles/${id}/toggle-availability`);
    return response.data;
  },
  getBookings: async (status?: string) => {
    const response = await api.get('/admin/bookings', { params: { status } });
    return response.data;
  },
  updateBookingStatus: async (id: string, status: string) => {
    const response = await api.patch(`/admin/bookings/${id}/status`, { status });
    return response.data;
  },
};

// Vehicles Endpoints for Customers
export const vehicleService = {
  getVehicles: async (filters?: {
    type?: string;
    location?: string;
    fuelType?: string;
    minRate?: number;
    maxRate?: number;
  }, includeAll?: boolean) => {
    const params: any = { ...(filters || {}) };
    if (includeAll) params.includeAll = true;
    const response = await api.get('/user/vehicles', { params });
    return response.data;
  },
  getVehicleById: async (id: string) => {
    const response = await api.get(`/user/vehicles/${id}`);
    return response.data;
  },
};

// Bookings Endpoints for Customers
export const bookingService = {
  createBooking: async (bookingData: {
    vehicleId: string;
    startDate: string;
    endDate: string;
  }) => {
    const response = await api.post('/user/bookings', bookingData);
    return response.data;
  },
  getMyBookings: async () => {
    const response = await api.get('/user/bookings');
    return response.data;
  },
  cancelBooking: async (id: string) => {
    const response = await api.patch(`/user/bookings/${id}/cancel`);
    return response.data;
  },
};
