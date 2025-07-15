import { useSelector, useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import { RootState, AppDispatch } from "../store/store";
import {
  loginStart,
  loginSuccess,
  loginFailure,
  registerStart,
  registerSuccess,
  registerFailure,
  logout,
  updateProfile,
  clearError,
  User,
} from "../store/slices/authSlice";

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
  role: "student" | "instructor";
}

export const useAuth = () => {
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();

  const { user, token, isAuthenticated, loading, error, rememberMe } =
    useSelector((state: RootState) => state.auth);

  // Login function
  const login = async (credentials: LoginCredentials) => {
    try {
      dispatch(loginStart());

      // Simulate API call - replace with actual authentication service
      const response = await simulateLogin(
        credentials.email,
        credentials.password
      );

      if (response.success) {
        dispatch(
          loginSuccess({
            user: response.user,
            token: response.token,
            rememberMe: credentials.rememberMe,
          })
        );

        // Redirect based on user role
        const redirectPath =
          response.user.role === "admin" ? "/admin/dashboard" : "/dashboard";
        navigate(redirectPath);

        return { success: true, user: response.user };
      } else {
        throw new Error(response.error || "Login failed");
      }
    } catch (error: any) {
      dispatch(loginFailure(error.message));
      return { success: false, error: error.message };
    }
  };

  // Register function
  const register = async (userData: RegisterData) => {
    try {
      dispatch(registerStart());

      // Simulate API call - replace with actual registration service
      const response = await simulateRegister(userData);

      if (response.success) {
        dispatch(
          registerSuccess({
            user: response.user,
            token: response.token,
          })
        );

        // Redirect to dashboard after successful registration
        navigate("/dashboard");

        return { success: true, user: response.user };
      } else {
        throw new Error(response.error || "Registration failed");
      }
    } catch (error: any) {
      dispatch(registerFailure(error.message));
      return { success: false, error: error.message };
    }
  };

  // Logout function
  const signOut = () => {
    dispatch(logout());
    navigate("/login");
  };

  // Update user profile
  const updateUserProfile = async (profileData: Partial<User>) => {
    try {
      // Simulate API call - replace with actual update service
      const response = await simulateProfileUpdate(profileData);

      if (response.success) {
        dispatch(updateProfile(response.user));
        return { success: true, user: response.user };
      } else {
        throw new Error(response.error || "Profile update failed");
      }
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  };

  // Check if user has specific role
  const hasRole = (role: string) => {
    return user?.role === role;
  };

  // Check if user is admin
  const isAdmin = () => {
    return user?.role === "admin";
  };

  // Check if user is student
  const isStudent = () => {
    return user?.role === "student";
  };

  // Check if user is instructor
  const isInstructor = () => {
    return user?.role === "instructor";
  };

  // Clear authentication error
  const clearAuthError = () => {
    dispatch(clearError());
  };

  // Get user initials for avatar
  const getUserInitials = () => {
    if (!user?.name) return "U";
    return user.name
      .split(" ")
      .map((name) => name.charAt(0))
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  // Get user display name
  const getDisplayName = () => {
    return user?.name || "User";
  };

  // Check if token is expired (basic check)
  const isTokenExpired = () => {
    if (!token) return true;

    try {
      // If using JWT, you can decode and check expiration
      // For demo purposes, we'll assume token is valid if it exists
      return false;
    } catch {
      return true;
    }
  };

  // Refresh token if needed
  const refreshToken = async () => {
    try {
      if (isTokenExpired()) {
        // Simulate token refresh - replace with actual refresh logic
        const response = await simulateTokenRefresh(token);

        if (response.success) {
          dispatch(
            loginSuccess({
              user: response.user,
              token: response.token,
              rememberMe,
            })
          );
          return { success: true };
        } else {
          // Token refresh failed, logout user
          signOut();
          return { success: false };
        }
      }
      return { success: true };
    } catch (error) {
      signOut();
      return { success: false };
    }
  };

  return {
    // State
    user,
    token,
    isAuthenticated,
    loading,
    error,
    rememberMe,

    // Actions
    login,
    register,
    logout: signOut,
    updateProfile: updateUserProfile,
    clearError: clearAuthError,
    refreshToken,

    // Utility functions
    hasRole,
    isAdmin,
    isStudent,
    isInstructor,
    getUserInitials,
    getDisplayName,
    isTokenExpired,
  };
};

// Demo API simulation functions - replace with actual API calls
async function simulateLogin(email: string, password: string): Promise<any> {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      const demoAccounts = {
        "student@demo.com": { role: "student", name: "John Student" },
        "admin@demo.com": { role: "admin", name: "Jane Admin" },
        "instructor@demo.com": { role: "instructor", name: "Mike Instructor" },
        "user@example.com": { role: "student", name: "Demo User" },
      };

      const account = demoAccounts[email as keyof typeof demoAccounts];

      if (account && (password === "demo123" || password === "password")) {
        resolve({
          success: true,
          user: {
            id: Math.random().toString(),
            email,
            name: account.name,
            role: account.role,
          },
          token: "demo-jwt-token-" + Math.random(),
        });
      } else {
        reject(new Error("Invalid credentials"));
      }
    }, 1000);
  });
}

async function simulateRegister(userData: RegisterData): Promise<any> {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      const existingEmails = ["admin@example.com", "taken@example.com"];

      if (existingEmails.includes(userData.email)) {
        reject(new Error("Email already exists"));
        return;
      }

      resolve({
        success: true,
        user: {
          id: Math.random().toString(),
          email: userData.email,
          name: `${userData.firstName} ${userData.lastName}`,
          role: userData.role,
          firstName: userData.firstName,
          lastName: userData.lastName,
        },
        token: "demo-jwt-token-" + Math.random(),
      });
    }, 1500);
  });
}

async function simulateProfileUpdate(profileData: Partial<User>): Promise<any> {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        success: true,
        user: profileData,
      });
    }, 1000);
  });
}

async function simulateTokenRefresh(token: string | null): Promise<any> {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (token) {
        resolve({
          success: true,
          token: "refreshed-jwt-token-" + Math.random(),
          user: {
            /* current user data */
          },
        });
      } else {
        reject(new Error("No token to refresh"));
      }
    }, 500);
  });
}
