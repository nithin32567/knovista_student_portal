import { User } from "../store/slices/authSlice";

// API base URL - replace with your actual API endpoint
const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || "/api/v1";

// Types
interface LoginCredentials {
  email: string;
  password: string;
  rememberMe?: boolean;
}

interface RegisterData {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  confirmPassword: string;
  role: "student" | "instructor";
  agreeToTerms: boolean;
  newsletter?: boolean;
}

interface AuthResponse {
  success: boolean;
  user?: User;
  token?: string;
  error?: string;
  message?: string;
}

interface PasswordResetData {
  email: string;
}

interface PasswordChangeData {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

interface RefreshTokenResponse {
  success: boolean;
  token?: string;
  error?: string;
}

class AuthService {
  private getAuthHeaders(token?: string): HeadersInit {
    const headers: HeadersInit = {
      "Content-Type": "application/json",
    };

    const authToken = token || this.getStoredToken();
    if (authToken) {
      headers["Authorization"] = `Bearer ${authToken}`;
    }

    return headers;
  }

  private getStoredToken(): string | null {
    return (
      localStorage.getItem("knovista-token") ||
      sessionStorage.getItem("knovista-token")
    );
  }

  // Login user
  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/login`, {
        method: "POST",
        headers: this.getAuthHeaders(),
        body: JSON.stringify(credentials),
      });

      const data = await response.json();

      if (!response.ok) {
        return {
          success: false,
          error: data.message || "Login failed",
        };
      }

      return {
        success: true,
        user: data.user,
        token: data.token,
      };
    } catch (error) {
      console.error("Login error:", error);
      return {
        success: false,
        error: "Network error. Please check your connection.",
      };
    }
  }

  // Register new user
  async register(userData: RegisterData): Promise<AuthResponse> {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/register`, {
        method: "POST",
        headers: this.getAuthHeaders(),
        body: JSON.stringify(userData),
      });

      const data = await response.json();

      if (!response.ok) {
        return {
          success: false,
          error: data.message || "Registration failed",
        };
      }

      return {
        success: true,
        user: data.user,
        token: data.token,
      };
    } catch (error) {
      console.error("Registration error:", error);
      return {
        success: false,
        error: "Network error. Please check your connection.",
      };
    }
  }

  // Logout user
  async logout(): Promise<{ success: boolean }> {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/logout`, {
        method: "POST",
        headers: this.getAuthHeaders(),
      });

      // Clear local storage regardless of API response
      localStorage.removeItem("knovista-token");
      localStorage.removeItem("knovista-user");
      sessionStorage.removeItem("knovista-token");
      sessionStorage.removeItem("knovista-user");

      return { success: true };
    } catch (error) {
      console.error("Logout error:", error);
      // Still clear local storage even if API call fails
      localStorage.removeItem("knovista-token");
      localStorage.removeItem("knovista-user");
      sessionStorage.removeItem("knovista-token");
      sessionStorage.removeItem("knovista-user");

      return { success: true };
    }
  }

  // Get current user profile
  async getProfile(): Promise<{
    success: boolean;
    user?: User;
    error?: string;
  }> {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/profile`, {
        method: "GET",
        headers: this.getAuthHeaders(),
      });

      const data = await response.json();

      if (!response.ok) {
        return {
          success: false,
          error: data.message || "Failed to fetch profile",
        };
      }

      return {
        success: true,
        user: data.user,
      };
    } catch (error) {
      console.error("Get profile error:", error);
      return {
        success: false,
        error: "Network error. Please check your connection.",
      };
    }
  }

  // Update user profile
  async updateProfile(
    profileData: Partial<User>
  ): Promise<{ success: boolean; user?: User; error?: string }> {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/profile`, {
        method: "PUT",
        headers: this.getAuthHeaders(),
        body: JSON.stringify(profileData),
      });

      const data = await response.json();

      if (!response.ok) {
        return {
          success: false,
          error: data.message || "Failed to update profile",
        };
      }

      return {
        success: true,
        user: data.user,
      };
    } catch (error) {
      console.error("Update profile error:", error);
      return {
        success: false,
        error: "Network error. Please check your connection.",
      };
    }
  }

  // Request password reset
  async requestPasswordReset(
    data: PasswordResetData
  ): Promise<{ success: boolean; message?: string; error?: string }> {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/forgot-password`, {
        method: "POST",
        headers: this.getAuthHeaders(),
        body: JSON.stringify(data),
      });

      const responseData = await response.json();

      if (!response.ok) {
        return {
          success: false,
          error: responseData.message || "Failed to send reset email",
        };
      }

      return {
        success: true,
        message:
          responseData.message || "Password reset email sent successfully",
      };
    } catch (error) {
      console.error("Password reset request error:", error);
      return {
        success: false,
        error: "Network error. Please check your connection.",
      };
    }
  }

  // Reset password with token
  async resetPassword(
    token: string,
    newPassword: string
  ): Promise<{ success: boolean; message?: string; error?: string }> {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/reset-password`, {
        method: "POST",
        headers: this.getAuthHeaders(),
        body: JSON.stringify({ token, password: newPassword }),
      });

      const data = await response.json();

      if (!response.ok) {
        return {
          success: false,
          error: data.message || "Failed to reset password",
        };
      }

      return {
        success: true,
        message: data.message || "Password reset successfully",
      };
    } catch (error) {
      console.error("Password reset error:", error);
      return {
        success: false,
        error: "Network error. Please check your connection.",
      };
    }
  }

  // Change password (authenticated user)
  async changePassword(
    data: PasswordChangeData
  ): Promise<{ success: boolean; message?: string; error?: string }> {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/change-password`, {
        method: "POST",
        headers: this.getAuthHeaders(),
        body: JSON.stringify(data),
      });

      const responseData = await response.json();

      if (!response.ok) {
        return {
          success: false,
          error: responseData.message || "Failed to change password",
        };
      }

      return {
        success: true,
        message: responseData.message || "Password changed successfully",
      };
    } catch (error) {
      console.error("Change password error:", error);
      return {
        success: false,
        error: "Network error. Please check your connection.",
      };
    }
  }

  // Refresh authentication token
  async refreshToken(): Promise<RefreshTokenResponse> {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/refresh`, {
        method: "POST",
        headers: this.getAuthHeaders(),
      });

      const data = await response.json();

      if (!response.ok) {
        return {
          success: false,
          error: data.message || "Failed to refresh token",
        };
      }

      return {
        success: true,
        token: data.token,
      };
    } catch (error) {
      console.error("Token refresh error:", error);
      return {
        success: false,
        error: "Network error. Please check your connection.",
      };
    }
  }

  // Verify email address
  async verifyEmail(
    token: string
  ): Promise<{ success: boolean; message?: string; error?: string }> {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/verify-email`, {
        method: "POST",
        headers: this.getAuthHeaders(),
        body: JSON.stringify({ token }),
      });

      const data = await response.json();

      if (!response.ok) {
        return {
          success: false,
          error: data.message || "Email verification failed",
        };
      }

      return {
        success: true,
        message: data.message || "Email verified successfully",
      };
    } catch (error) {
      console.error("Email verification error:", error);
      return {
        success: false,
        error: "Network error. Please check your connection.",
      };
    }
  }

  // Resend verification email
  async resendVerificationEmail(): Promise<{
    success: boolean;
    message?: string;
    error?: string;
  }> {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/resend-verification`, {
        method: "POST",
        headers: this.getAuthHeaders(),
      });

      const data = await response.json();

      if (!response.ok) {
        return {
          success: false,
          error: data.message || "Failed to resend verification email",
        };
      }

      return {
        success: true,
        message: data.message || "Verification email sent successfully",
      };
    } catch (error) {
      console.error("Resend verification error:", error);
      return {
        success: false,
        error: "Network error. Please check your connection.",
      };
    }
  }

  // Check if user is authenticated
  isAuthenticated(): boolean {
    const token = this.getStoredToken();
    if (!token) return false;

    try {
      // If using JWT, you can decode and check expiration here
      // For now, we'll just check if token exists
      return true;
    } catch {
      return false;
    }
  }

  // Get stored user data
  getStoredUser(): User | null {
    try {
      const userStr =
        localStorage.getItem("knovista-user") ||
        sessionStorage.getItem("knovista-user");
      return userStr ? JSON.parse(userStr) : null;
    } catch {
      return null;
    }
  }

  // Store user data
  storeUserData(user: User, token: string, rememberMe: boolean = false): void {
    const storage = rememberMe ? localStorage : sessionStorage;
    storage.setItem("knovista-user", JSON.stringify(user));
    storage.setItem("knovista-token", token);
  }

  // Clear stored user data
  clearStoredData(): void {
    localStorage.removeItem("knovista-user");
    localStorage.removeItem("knovista-token");
    sessionStorage.removeItem("knovista-user");
    sessionStorage.removeItem("knovista-token");
  }
}

// Export singleton instance
export const authService = new AuthService();
export default authService;
