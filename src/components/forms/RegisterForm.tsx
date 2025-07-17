import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import {
  User,
  Mail,
  Lock,
  AlertCircle,
  CheckCircle,
  Eye,
  EyeOff,
} from "lucide-react";
import type { RootState, AppDispatch } from "../../store/store";
import { loginSuccess } from "../../store/slices/authSlice";
import Button from "../ui/Button";
import Input from "../ui/Input";
import Card from "../ui/Card";

// Validation schema
const registerSchema = yup.object({
  firstName: yup
    .string()
    .min(2, "First name must be at least 2 characters")
    .max(50, "First name must be less than 50 characters")
    .matches(/^[A-Za-z\s]+$/, "First name can only contain letters and spaces")
    .required("First name is required"),
  lastName: yup
    .string()
    .min(2, "Last name must be at least 2 characters")
    .max(50, "Last name must be less than 50 characters")
    .matches(/^[A-Za-z\s]+$/, "Last name can only contain letters and spaces")
    .required("Last name is required"),
  email: yup
    .string()
    .email("Please enter a valid email address")
    .required("Email is required"),
  password: yup
    .string()
    .min(8, "Password must be at least 8 characters")
    .matches(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
      "Password must contain at least one uppercase letter, one lowercase letter, and one number"
    )
    .required("Password is required"),
  confirmPassword: yup
    .string()
    .oneOf([yup.ref("password")], "Passwords must match")
    .required("Please confirm your password"),
  role: yup
    .string()
    .oneOf(["student", "instructor"], "Please select a valid role")
    .required("Please select your role"),
  agreeToTerms: yup
    .boolean()
    .oneOf([true], "You must agree to the terms and conditions"),
  newsletter: yup.boolean(),
});

type RegisterFormData = yup.InferType<typeof registerSchema>;

interface RegisterFormProps {
  onSuccess?: (user: any) => void;
  redirectTo?: string;
  showTitle?: boolean;
  variant?: "default" | "modal" | "embedded";
  className?: string;
}

const RegisterForm: React.FC<RegisterFormProps> = ({
  onSuccess,
  redirectTo = "/dashboard",
  showTitle = true,
  variant = "default",
  className,
}) => {
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [currentStep, setCurrentStep] = useState(1);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isValid },
    watch,
    trigger,
    setError,
  } = useForm<RegisterFormData>({
    resolver: yupResolver(registerSchema),
    mode: "onChange",
    defaultValues: {
      role: "student",
      newsletter: false,
      agreeToTerms: false,
    },
  });

  // Watch form values for real-time validation and password strength
  const watchedFields = watch();
  const password = watch("password");

  // Password strength checker
  const getPasswordStrength = (password: string) => {
    if (!password) return { score: 0, label: "", color: "" };

    let score = 0;
    if (password.length >= 8) score++;
    if (/[a-z]/.test(password)) score++;
    if (/[A-Z]/.test(password)) score++;
    if (/\d/.test(password)) score++;
    if (/[^A-Za-z0-9]/.test(password)) score++;

    const strengths = [
      { score: 1, label: "Very Weak", color: "bg-red-500" },
      { score: 2, label: "Weak", color: "bg-orange-500" },
      { score: 3, label: "Fair", color: "bg-yellow-500" },
      { score: 4, label: "Good", color: "bg-blue-500" },
      { score: 5, label: "Strong", color: "bg-green-500" },
    ];

    return strengths.find((s) => s.score === score) || strengths[0];
  };

  const passwordStrength = getPasswordStrength(password || "");

  const onSubmit = async (data: RegisterFormData) => {
    try {
      setServerError(null);
      setLoading(true);

      // Simulate API call - replace with actual registration service
      const response = await simulateRegistration(data);

      if (response.success) {
        // Auto-login after successful registration
        dispatch(
          loginSuccess({
            user: response.user,
            token: response.token,
          })
        );

        // Handle success
        if (onSuccess) {
          onSuccess(response.user);
        } else {
          navigate(redirectTo);
        }
      } else {
        throw new Error(response.error || "Registration failed");
      }
    } catch (error: any) {
      setLoading(false);

      // Handle different types of errors
      if (error.message === "Email already exists") {
        setError("email", { message: "This email is already registered" });
      } else if (error.message === "Weak password") {
        setError("password", { message: "Please choose a stronger password" });
      } else {
        setServerError(
          error.message || "Registration failed. Please try again."
        );
      }
    }
  };

  const nextStep = async () => {
    const fields =
      currentStep === 1
        ? ["firstName", "lastName", "email"]
        : ["password", "confirmPassword"];

    const isStepValid = await trigger(fields as any);
    if (isStepValid) {
      setCurrentStep(currentStep + 1);
    }
  };

  const prevStep = () => {
    setCurrentStep(currentStep - 1);
  };

  const formContent = (
    <div className="space-y-6">
      {/* Title */}
      {showTitle && (
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
            Create Your Account
          </h2>
          <p className="mt-2 text-gray-600 dark:text-gray-400">
            Join thousands of learners on Knovista
          </p>
        </div>
      )}

      {/* Progress Indicator */}
      <div className="flex items-center justify-center space-x-4">
        {[1, 2, 3].map((step) => (
          <div key={step} className="flex items-center">
            <div
              className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                step <= currentStep
                  ? "bg-primary-600 text-white"
                  : "bg-gray-200 dark:bg-gray-700 text-gray-500 dark:text-gray-400"
              }`}
            >
              {step < currentStep ? <CheckCircle className="h-5 w-5" /> : step}
            </div>
            {step < 3 && (
              <div
                className={`w-12 h-0.5 mx-2 ${
                  step < currentStep
                    ? "bg-primary-600"
                    : "bg-gray-200 dark:bg-gray-700"
                }`}
              />
            )}
          </div>
        ))}
      </div>

      {/* Step Labels */}
      <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400">
        <span>Personal Info</span>
        <span>Security</span>
        <span>Preferences</span>
      </div>

      {/* Server Error */}
      {serverError && (
        <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4">
          <div className="flex items-center">
            <AlertCircle className="h-5 w-5 text-red-600 dark:text-red-400 mr-3" />
            <p className="text-sm text-red-700 dark:text-red-400">
              {serverError}
            </p>
          </div>
        </div>
      )}

      {/* Registration Form */}
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        {/* Step 1: Personal Information */}
        {currentStep === 1 && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <Input
                label="First Name"
                leftIcon={<User className="h-4 w-4" />}
                placeholder="John"
                error={errors.firstName?.message}
                success={
                  !errors.firstName &&
                  watchedFields.firstName &&
                  watchedFields.firstName.length >= 2
                }
                {...register("firstName")}
              />
              <Input
                label="Last Name"
                leftIcon={<User className="h-4 w-4" />}
                placeholder="Doe"
                error={errors.lastName?.message}
                success={
                  !errors.lastName &&
                  watchedFields.lastName &&
                  watchedFields.lastName.length >= 2
                }
                {...register("lastName")}
              />
            </div>

            <Input
              label="Email Address"
              type="email"
              leftIcon={<Mail className="h-4 w-4" />}
              placeholder="john.doe@example.com"
              error={errors.email?.message}
              success={
                !errors.email &&
                watchedFields.email &&
                watchedFields.email.includes("@")
              }
              {...register("email")}
            />

            <Button type="button" onClick={nextStep} fullWidth>
              Continue
            </Button>
          </div>
        )}

        {/* Step 2: Security */}
        {currentStep === 2 && (
          <div className="space-y-4">
            <div>
              <Input
                label="Password"
                type={showPassword ? "text" : "password"}
                leftIcon={<Lock className="h-4 w-4" />}
                rightIcon={
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                }
                placeholder="Create a strong password"
                error={errors.password?.message}
                {...register("password")}
              />

              {/* Password Strength Indicator */}
              {password && (
                <div className="mt-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-600 dark:text-gray-400">
                      Password strength:
                    </span>
                    <span
                      className={`font-medium ${
                        passwordStrength.score >= 4
                          ? "text-green-600"
                          : passwordStrength.score >= 3
                          ? "text-yellow-600"
                          : "text-red-600"
                      }`}
                    >
                      {passwordStrength.label}
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2 mt-1">
                    <div
                      className={`h-2 rounded-full transition-all duration-300 ${passwordStrength.color}`}
                      style={{
                        width: `${(passwordStrength.score / 5) * 100}%`,
                      }}
                    />
                  </div>
                </div>
              )}
            </div>

            <Input
              label="Confirm Password"
              type={showConfirmPassword ? "text" : "password"}
              leftIcon={<Lock className="h-4 w-4" />}
              rightIcon={
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  {showConfirmPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              }
              placeholder="Confirm your password"
              error={errors.confirmPassword?.message}
              success={
                !errors.confirmPassword &&
                watchedFields.confirmPassword &&
                watchedFields.confirmPassword === watchedFields.password
              }
              {...register("confirmPassword")}
            />

            <div className="flex space-x-3">
              <Button
                type="button"
                variant="outline"
                onClick={prevStep}
                className="flex-1"
              >
                Back
              </Button>
              <Button type="button" onClick={nextStep} className="flex-1">
                Continue
              </Button>
            </div>
          </div>
        )}

        {/* Step 3: Preferences & Terms */}
        {currentStep === 3 && (
          <div className="space-y-4">
            {/* Role Selection */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                I want to join as a:
              </label>
              <div className="grid grid-cols-2 gap-3">
                <label className="relative">
                  <input
                    type="radio"
                    value="student"
                    {...register("role")}
                    className="sr-only peer"
                  />
                  <div className="p-4 border-2 border-gray-200 dark:border-gray-600 rounded-lg cursor-pointer peer-checked:border-primary-600 peer-checked:bg-primary-50 dark:peer-checked:bg-primary-900/20 hover:border-gray-300 dark:hover:border-gray-500 transition-colors">
                    <div className="text-center">
                      <div className="w-8 h-8 bg-blue-100 dark:bg-blue-900/20 rounded-full mx-auto mb-2 flex items-center justify-center">
                        <User className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                      </div>
                      <p className="font-medium text-gray-900 dark:text-white">
                        Student
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        Learn new skills
                      </p>
                    </div>
                  </div>
                </label>

                <label className="relative">
                  <input
                    type="radio"
                    value="instructor"
                    {...register("role")}
                    className="sr-only peer"
                  />
                  <div className="p-4 border-2 border-gray-200 dark:border-gray-600 rounded-lg cursor-pointer peer-checked:border-primary-600 peer-checked:bg-primary-50 dark:peer-checked:bg-primary-900/20 hover:border-gray-300 dark:hover:border-gray-500 transition-colors">
                    <div className="text-center">
                      <div className="w-8 h-8 bg-green-100 dark:bg-green-900/20 rounded-full mx-auto mb-2 flex items-center justify-center">
                        <User className="h-5 w-5 text-green-600 dark:text-green-400" />
                      </div>
                      <p className="font-medium text-gray-900 dark:text-white">
                        Instructor
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        Teach others
                      </p>
                    </div>
                  </div>
                </label>
              </div>
              {errors.role && (
                <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                  {errors.role.message}
                </p>
              )}
            </div>

            {/* Terms and Conditions */}
            <div className="space-y-3">
              <div className="flex items-start">
                <input
                  type="checkbox"
                  id="agreeToTerms"
                  className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 dark:border-gray-600 rounded mt-0.5"
                  {...register("agreeToTerms")}
                />
                <label
                  htmlFor="agreeToTerms"
                  className="ml-3 text-sm text-gray-700 dark:text-gray-300"
                >
                  I agree to the{" "}
                  <Link
                    to="/terms"
                    className="text-primary-600 hover:text-primary-500 dark:text-primary-400"
                  >
                    Terms of Service
                  </Link>{" "}
                  and{" "}
                  <Link
                    to="/privacy"
                    className="text-primary-600 hover:text-primary-500 dark:text-primary-400"
                  >
                    Privacy Policy
                  </Link>
                </label>
              </div>
              {errors.agreeToTerms && (
                <p className="text-sm text-red-600 dark:text-red-400">
                  {errors.agreeToTerms.message}
                </p>
              )}

              <div className="flex items-start">
                <input
                  type="checkbox"
                  id="newsletter"
                  className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 dark:border-gray-600 rounded mt-0.5"
                  {...register("newsletter")}
                />
                <label
                  htmlFor="newsletter"
                  className="ml-3 text-sm text-gray-700 dark:text-gray-300"
                >
                  Send me updates about new courses and features
                </label>
              </div>
            </div>

            <div className="flex space-x-3">
              <Button
                type="button"
                variant="outline"
                onClick={prevStep}
                className="flex-1"
              >
                Back
              </Button>
              <Button
                type="submit"
                loading={loading}
                disabled={!isValid || loading}
                className="flex-1"
              >
                {loading ? "Creating Account..." : "Create Account"}
              </Button>
            </div>
          </div>
        )}
      </form>

      {/* Login Link */}
      <div className="text-center">
        <p className="text-sm text-gray-600 dark:text-gray-400">
          Already have an account?{" "}
          <Link
            to="/login"
            className="font-medium text-primary-600 hover:text-primary-500 dark:text-primary-400"
          >
            Sign in
          </Link>
        </p>
      </div>

      {/* Social Registration (Optional) */}
      {currentStep === 1 && (
        <div className="space-y-3">
          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-300 dark:border-gray-600" />
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-2 bg-white dark:bg-gray-800 text-gray-500 dark:text-gray-400">
                Or register with
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Button variant="outline" size="sm" disabled>
              <svg className="h-4 w-4 mr-2" viewBox="0 0 24 24">
                <path
                  fill="currentColor"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="currentColor"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="currentColor"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                />
                <path
                  fill="currentColor"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                />
              </svg>
              Google
            </Button>
            <Button variant="outline" size="sm" disabled>
              <svg
                className="h-4 w-4 mr-2"
                fill="currentColor"
                viewBox="0 0 24 24"
              >
                <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
              </svg>
              Facebook
            </Button>
          </div>
        </div>
      )}
    </div>
  );

  // Render based on variant
  if (variant === "modal" || variant === "embedded") {
    return <div className={className}>{formContent}</div>;
  }

  return (
    <Card className={`max-w-md mx-auto ${className}`} size="lg">
      {formContent}
    </Card>
  );
};

// Simulate registration API call - replace with actual implementation
async function simulateRegistration(data: RegisterFormData): Promise<any> {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      // Simulate existing email check
      const existingEmails = ["admin@example.com", "taken@example.com"];

      if (existingEmails.includes(data.email)) {
        reject(new Error("Email already exists"));
        return;
      }

      // Simulate weak password check
      if (data.password.length < 8) {
        reject(new Error("Weak password"));
        return;
      }

      // Successful registration
      resolve({
        success: true,
        user: {
          id: Math.random().toString(),
          email: data.email,
          name: `${data.firstName} ${data.lastName}`,
          role: data.role,
          firstName: data.firstName,
          lastName: data.lastName,
          newsletter: data.newsletter,
        },
        token: "demo-jwt-token-" + Math.random(),
      });
    }, 1500); // Simulate network delay
  });
}

export default RegisterForm;
