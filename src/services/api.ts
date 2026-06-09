import { apiClient, logoutUser } from './apiClient';

// Types & Interfaces
export interface Vehicle {
  _id: string;
  make: string;
  model: string;
  type: 'SUV' | 'Sedan' | 'Hatchback' | 'Bike' | 'Luxury Car';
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
    dailyRate?: number;
    fuelType?: string;
  };
  vehicleId?: string;
}

export interface DashboardStats {
  totalUsers: number;
  totalVehicles: number;
  availableVehicles: number;
  totalBookings: number;
  totalRevenue: number;
  recentBookings: any[];
}

export { logoutUser };

// User Auth Endpoints
export const authService = {
  register: async (registerData: any) => {
    const response = await apiClient.post('/user/register', registerData);
    return response.data;
  },

  verifyOtp: async (email: string, otp: string) => {
    const response = await apiClient.post('/user/verify-otp', { email, otp });
    return response.data;
  },

  resendOtp: async (email: string) => {
    const response = await apiClient.post('/user/resend-otp', { email });
    return response.data;
  },

  login: async (credentials: any) => {
    const response = await apiClient.post('/user/login', credentials);
    const { tokens, data } = response.data;
    localStorage.setItem('accessToken', tokens.accessToken);
    localStorage.setItem('refreshToken', tokens.refreshToken);
    localStorage.setItem('userRole', data.role);
    localStorage.setItem('userData', JSON.stringify(data));
    return response.data;
  },

  getProfile: async () => {
    const response = await apiClient.get('/user/profile');
    return response.data;
  },

  uploadLicense: async (formData: FormData) => {
    const response = await apiClient.post('/user/upload-license', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  }
};

// Admin Endpoints
export const adminService = {
  login: async (credentials: any) => {
    const response = await apiClient.post('/admin/login', credentials);
    const { tokens, data } = response.data;
    localStorage.setItem('accessToken', tokens.accessToken);
    localStorage.setItem('refreshToken', tokens.refreshToken);
    localStorage.setItem('userRole', data.role);
    localStorage.setItem('userData', JSON.stringify(data));
    return response.data;
  },

  getDashboardStats: async () => {
    const response = await apiClient.get('/admin/dashboard');
    return response.data;
  },

  getUsers: async () => {
    const response = await apiClient.get('/admin/users');
    return response.data;
  },

  getUser: async (id: string) => {
    const response = await apiClient.get(`/admin/users/${id}`);
    return response.data;
  },

  verifyUserLicense: async (id: string) => {
    const response = await apiClient.patch(`/admin/users/${id}/verify-license`);
    return response.data;
  },

  toggleUserStatus: async (id: string) => {
    const response = await apiClient.patch(`/admin/users/${id}/toggle-status`);
    return response.data;
  },

  getVehicles: async (filters?: any) => {
    const response = await apiClient.get('/admin/vehicles', { params: filters });
    return response.data;
  },

  getVehicle: async (id: string) => {
    const response = await apiClient.get(`/admin/vehicles/${id}`);
    return response.data;
  },

  addVehicle: async (formData: FormData) => {
    const response = await apiClient.post('/admin/vehicles', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  updateVehicle: async (id: string, formData: FormData) => {
    const response = await apiClient.put(`/admin/vehicles/${id}`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  deleteVehicle: async (id: string) => {
    const response = await apiClient.delete(`/admin/vehicles/${id}`);
    return response.data;
  },

  toggleVehicleAvailability: async (id: string) => {
    const response = await apiClient.patch(`/admin/vehicles/${id}/toggle-availability`);
    return response.data;
  },

  getBookings: async (status?: string) => {
    const response = await apiClient.get('/admin/bookings', { params: { status } });
    return response.data;
  },

  updateBookingStatus: async (id: string, status: string) => {
    const response = await apiClient.patch(`/admin/bookings/${id}/status`, { status });
    return response.data;
  }
};

// Customer Vehicle Endpoints
export const vehicleService = {
  getVehicles: async (filters?: {
    type?: string;
    location?: string;
    fuelType?: string;
    minRate?: number;
    maxRate?: number;
    startDate?: string;
    endDate?: string;
  }, includeAll?: boolean) => {
    const params: any = { ...filters };
    if (params.type === 'All') {
      delete params.type;
    }
    if (params.fuelType === 'All') {
      delete params.fuelType;
    }
    if (includeAll) {
      params.includeAll = 'true';
    }
    const response = await apiClient.get('/user/vehicles', { params });
    return response.data;
  },

  getVehicleById: async (id: string) => {
    const response = await apiClient.get(`/user/vehicles/${id}`);
    return response.data;
  }
};

// Customer Booking Endpoints
export const bookingService = {
  createBooking: async (bookingData: {
    vehicleId: string;
    startDate: string;
    endDate: string;
  }): Promise<any> => {
    const response = await apiClient.post('/user/bookings', bookingData);
    return response.data;
  },

  getMyBookings: async () => {
    const response = await apiClient.get('/user/bookings');
    return response.data;
  },

  cancelBooking: async (id: string) => {
    const response = await apiClient.patch(`/user/bookings/${id}/cancel`);
    return response.data;
  }
};
