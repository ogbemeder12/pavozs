const API_BASE_URL = 'http://localhost:8000/api';

interface ApiResponse<T = any> {
  success: boolean;
  message: string;
  data?: T;
  user?: T;
  credit_status?: T;
  can_create_design?: boolean;
  errors?: Record<string, string[]>;
}

interface User {
  id: string;
  name: string;
  email: string;
  phone?: string;
  location?: string;
  bio?: string;
  website?: string;
  social_links?: {
    instagram?: string;
    tweeter?: string;
    facebook?: string;
  };
}



interface LoginRequest {
  email: string;
  password: string;
  remember?: boolean;
}

interface RegisterRequest {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  password_confirmation: string;
}

export interface UserSettings {
  emailNotifications: boolean;
  pushNotifications: boolean;
  designReminders: boolean;
  marketingEmails: boolean;
  weeklyDigest: boolean;
  publicProfile: boolean;
  showEmail: boolean;
  allowMessages: boolean;
  theme: 'light' | 'dark' | 'auto';
  autoSave: boolean;
  highQualityExports: boolean;
  defaultStyle: string;
  exportFormat: 'jpg' | 'png' | 'webp';
  exportQuality: 'low' | 'medium' | 'high';
}

export interface ProfileUpdateRequest {
  name?: string;
  email?: string;
  phone?: string;
  location?: string;
  bio?: string;
  website?: string;
  social_links?: {
    instagram?: string;
    tweeter?: string;
    facebook?: string;
  };
}

export interface SettingsResponse {
  success: boolean;
  settings: UserSettings;
  message?: string;
}

class ApiService {
  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<ApiResponse<T>> {
    const url = `${API_BASE_URL}${endpoint}`;
    
    const defaultOptions: RequestInit = {
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
      credentials: 'include', // Include cookies for session-based auth
    };

    const config = {
      ...defaultOptions,
      ...options,
      headers: {
        ...defaultOptions.headers,
        ...options.headers,
      },
    };

    try {
      const response = await fetch(url, config);
      const data = await response.json();

      if (!response.ok) {
        // Enhanced error handling to preserve Laravel error details
        let errorMessage = data.message || `HTTP ${response.status}: ${response.statusText}`;

        // Handle Laravel validation errors
        if (data.errors && typeof data.errors === 'object') {
          const validationErrors = Object.entries(data.errors)
            .map(([field, messages]) => `${field}: ${Array.isArray(messages) ? messages.join(', ') : messages}`)
            .join('; ');
          errorMessage = `Validation errors: ${validationErrors}`;
        }

        // Handle other Laravel error formats
        if (data.error) {
          errorMessage = data.error;
        }

        const error = new Error(errorMessage);
        (error as any).response = {
          status: response.status,
          statusText: response.statusText,
          data: data
        };
        (error as any).status = response.status;
        (error as any).originalMessage = data.message;
        (error as any).validationErrors = data.errors;

        // Enhanced console logging for debugging
        console.error('🚨 API Error Details:', {
          status: response.status,
          statusText: response.statusText,
          url: url,
          method: config.method || 'GET',
          errorMessage: errorMessage,
          responseData: data,
          validationErrors: data.errors,
          timestamp: new Date().toISOString()
        });

        throw error;
      }

      return data;
    } catch (error) {
      // If it's already our enhanced error, just re-throw it
      if ((error as any).response) {
        throw error;
      }

      // Handle network/fetch errors
      console.error('🌐 Network/Fetch Error:', {
        error: error,
        message: error instanceof Error ? error.message : 'Unknown error',
        timestamp: new Date().toISOString()
      });

      throw error;
    }
  }



  // Authentication methods
  async login(credentials: LoginRequest): Promise<ApiResponse<User>> {
    return this.request<User>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    });
  }

  async register(userData: RegisterRequest): Promise<ApiResponse<User>> {
    return this.request<User>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(userData),
    });
  }

  async logout(): Promise<ApiResponse> {
    return this.request('/auth/logout', {
      method: 'POST',
    });
  }

  async getCurrentUser(): Promise<ApiResponse<User>> {
    return this.request<User>('/auth/user');
  }

  async updateProfile(profileData: ProfileUpdateRequest): Promise<ApiResponse<User>> {
    return this.request<User>('/auth/profile', {
      method: 'PUT',
      body: JSON.stringify(profileData),
    });
  }

  async getUserSettings(): Promise<ApiResponse<UserSettings>> {
    return this.request<UserSettings>('/auth/settings');
  }

  async updateUserSettings(settings: UserSettings): Promise<ApiResponse<UserSettings>> {
    return this.request<UserSettings>('/auth/settings', {
      method: 'PUT',
      body: JSON.stringify(settings),
    });
  }

  // Design methods
  async getDesigns(): Promise<ApiResponse<any[]>> {
    return this.request<any[]>('/designs');
  }

  async saveDesign(designData: any): Promise<ApiResponse<any>> {
    return this.request<any>('/designs', {
      method: 'POST',
      body: JSON.stringify(designData),
    });
  }

  async updateDesign(id: string, updates: any): Promise<ApiResponse<any>> {
    return this.request<any>(`/designs/${id}`, {
      method: 'PUT',
      body: JSON.stringify(updates),
    });
  }

  async deleteDesign(id: string): Promise<ApiResponse<boolean>> {
    return this.request<boolean>(`/designs/${id}`, {
      method: 'DELETE',
    });
  }

  async toggleFavorite(id: string): Promise<ApiResponse<any>> {
    return this.request<any>(`/designs/${id}/toggle-favorite`, {
      method: 'POST',
    });
  }

  async getDesignStats(): Promise<ApiResponse<any>> {
    return this.request<any>('/designs/stats');
  }

  async getDesignsByStyle(style: string): Promise<ApiResponse<any[]>> {
    return this.request<any[]>(`/designs/style/${encodeURIComponent(style)}`);
  }

  async incrementDesignViews(id: string): Promise<ApiResponse<any>> {
    return this.request<any>(`/designs/${id}/increment-views`, {
      method: 'POST',
    });
  }

  // Credit methods
  async getCreditStatus(): Promise<ApiResponse<any>> {
    return this.request<any>('/credits/status');
  }

  async canCreateDesign(): Promise<ApiResponse<any>> {
    return this.request<any>('/credits/can-create');
  }

  async resetMonthlyCredits(): Promise<ApiResponse<any>> {
    return this.request<any>('/credits/reset-monthly', {
      method: 'POST',
    });
  }

  async deductCredits(): Promise<ApiResponse<any>> {
    return this.request<any>('/credits/deduct', {
      method: 'POST',
    });
  }

  async confirmPayment(subscriptionPlan: string): Promise<ApiResponse<any>> {
    return this.request<any>('/credits/confirm-payment', {
      method: 'POST',
      body: JSON.stringify({ subscription_plan: subscriptionPlan }),
    });
  }

  // Achievement methods
  async getAchievements(): Promise<ApiResponse<any[]>> {
    return this.request<any[]>('/achievements');
  }

  async checkAchievements(): Promise<ApiResponse<any>> {
    return this.request<any>('/achievements/check', {
      method: 'POST',
    });
  }

  async initializeAchievements(): Promise<ApiResponse<any>> {
    return this.request<any>('/achievements/initialize', {
      method: 'POST',
    });
  }
}

export const apiService = new ApiService();
export type { User, LoginRequest, RegisterRequest, ApiResponse }; 