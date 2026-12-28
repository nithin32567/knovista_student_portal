import React, { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { AlertCircle, Check, Eye, EyeOff, Lock } from "lucide-react";
import type { RootState } from "../../store/store";
import {
  useGetStudentSectionsQuery,
  useStudentChangePasswordMutation,
} from "../../store/api/apiSlice";
import StudentPortalShell, {
  type StudentThemePreference,
} from "../../components/student-dashboard/StudentPortalShell";

const formatShortDate = (value?: string | null) => {
  if (!value) return null;
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return null;
  return d.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

const SettingsPage: React.FC = () => {
  const { user } = useSelector((state: RootState) => state.auth);
  const [internType, setInternType] = useState<string | null>(null);
  const [themePref, setThemePref] = useState<StudentThemePreference>(() => {
    try {
      const saved = localStorage.getItem("knovista-student-theme");
      if (saved === "light" || saved === "dark" || saved === "system") {
        return saved;
      }
    } catch {
      // Ignore storage errors
    }
    return "light";
  });

  const [studentChangePassword, { isLoading }] =
    useStudentChangePasswordMutation();
  const { data: sectionsData } = useGetStudentSectionsQuery(
    { student_id: user?.id || 0 },
    { skip: !user?.id }
  );

  const [formData, setFormData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [showPasswords, setShowPasswords] = useState({
    current: false,
    new: false,
    confirm: false,
  });

  const [message, setMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  useEffect(() => {
    const storedInternType =
      localStorage.getItem("knovista-intern-type") ||
      sessionStorage.getItem("knovista-intern-type");
    setInternType(storedInternType);
  }, []);

  const isDemoIntern = internType === "demo";
  const isFormDisabled = isLoading || isDemoIntern;

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    if (message) setMessage(null);
  };

  const togglePasswordVisibility = (field: "current" | "new" | "confirm") => {
    setShowPasswords((prev) => ({
      ...prev,
      [field]: !prev[field],
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);

    if (isDemoIntern) {
      setMessage({
        type: "error",
        text: "Password change is not available for demo accounts.",
      });
      return;
    }

    if (
      !formData.currentPassword ||
      !formData.newPassword ||
      !formData.confirmPassword
    ) {
      setMessage({
        type: "error",
        text: "All fields are required",
      });
      return;
    }

    if (formData.newPassword !== formData.confirmPassword) {
      setMessage({
        type: "error",
        text: "New passwords do not match",
      });
      return;
    }

    if (formData.newPassword.length < 6) {
      setMessage({
        type: "error",
        text: "New password must be at least 6 characters long",
      });
      return;
    }

    if (formData.currentPassword === formData.newPassword) {
      setMessage({
        type: "error",
        text: "New password must be different from current password",
      });
      return;
    }

    try {
      const result = await studentChangePassword({
        student_id: user?.id || 0,
        current_password: formData.currentPassword,
        new_password: formData.newPassword,
        new_password_confirmation: formData.confirmPassword,
      }).unwrap();

      if (result.success) {
        setMessage({
          type: "success",
          text: result.message || "Password changed successfully",
        });
        setFormData({
          currentPassword: "",
          newPassword: "",
          confirmPassword: "",
        });
      }
    } catch (error: unknown) {
      const errObj = error as { data?: { message?: string }; message?: string };
      setMessage({
        type: "error",
        text:
          errObj?.data?.message ||
          errObj?.message ||
          "Failed to change password",
      });
    }
  };

  const primarySection = sectionsData?.data?.[0] ?? null;
  const startLabel = formatShortDate(
    primarySection?.actual_start_date || primarySection?.expected_start_date
  );
  const endLabel = formatShortDate(primarySection?.expected_end_date);
  const programSummary = primarySection
    ? `${primarySection.section_name}${
        startLabel && endLabel ? `, ${startLabel} to ${endLabel}` : ""
      }`
    : null;

  const inputStyle = {
    backgroundColor: "var(--sd-surface)",
    border: "1px solid var(--sd-border-strong)",
    color: "var(--sd-text)",
  };

  return (
    <StudentPortalShell
      activeNav="settings"
      themePreference={themePref}
      onThemePreferenceChange={setThemePref}
    >
      <div className="flex max-w-[820px] flex-col gap-5">
        {/* Heading (Figma 47:115) */}
        <div>
          <h1
            className="text-[27px] leading-[32.4px] font-bold"
            style={{ color: "var(--sd-text)" }}
          >
            Settings
          </h1>
          <p
            className="mt-1 text-[14px] leading-[21px]"
            style={{ color: "var(--sd-text-muted)" }}
          >
            Manage your appearance, account details, and password.
          </p>
        </div>

        {/* Appearance Card (Figma 47:118) */}
        <section className="sd-card p-5" aria-labelledby="sd-appearance-heading">
          <h2
            id="sd-appearance-heading"
            className="text-[17px] leading-[22.1px] font-bold"
            style={{ color: "var(--sd-text)" }}
          >
            Appearance
          </h2>

          <div className="mt-1 flex flex-wrap items-center justify-between gap-3 py-3.5">
            <div>
              <p
                className="text-[15px] leading-[23.25px] font-bold"
                style={{ color: "var(--sd-text)" }}
              >
                Theme
              </p>
              <p
                className="text-[13.5px] leading-[20.9px]"
                style={{ color: "var(--sd-text-muted)" }}
              >
                System follows your phone or laptop setting
              </p>
            </div>

            <div
              className="inline-flex h-[38px] items-center rounded-full p-[3px]"
              style={{ backgroundColor: "var(--sd-track)" }}
              role="radiogroup"
              aria-label="Theme"
            >
              {(
                [
                  { id: "light", label: "Light" },
                  { id: "dark", label: "Dark" },
                  { id: "system", label: "System" },
                ] as const
              ).map((option) => {
                const isSelected = themePref === option.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    onClick={() => setThemePref(option.id)}
                    className="h-[32px] rounded-full px-3 text-[13px] leading-none transition"
                    style={{
                      backgroundColor: isSelected
                        ? "var(--sd-surface)"
                        : "transparent",
                      color: isSelected
                        ? "var(--sd-text)"
                        : "var(--sd-text-secondary)",
                      fontWeight: isSelected ? 600 : 500,
                    }}
                  >
                    {option.label}
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Account Card (Figma 47:207) */}
        <section className="sd-card p-5" aria-labelledby="sd-account-heading">
          <h2
            id="sd-account-heading"
            className="text-[17px] leading-[22.1px] font-bold"
            style={{ color: "var(--sd-text)" }}
          >
            Account
          </h2>

          <div className="mt-1 flex flex-col">
            <div className="sd-divider-b flex flex-wrap items-center justify-between gap-3 py-3.5 text-[15px] leading-[23.25px]">
              <span style={{ color: "var(--sd-text-muted)" }}>Name</span>
              <span style={{ color: "var(--sd-text)" }}>
                {user?.name || "Student"}
              </span>
            </div>

            {user?.email && (
              <div className="sd-divider-b flex flex-wrap items-center justify-between gap-3 py-3.5 text-[15px] leading-[23.25px]">
                <span style={{ color: "var(--sd-text-muted)" }}>Email</span>
                <span style={{ color: "var(--sd-text)" }}>{user.email}</span>
              </div>
            )}

            {programSummary && (
              <div className="sd-divider-b flex flex-wrap items-center justify-between gap-3 py-3.5 text-[15px] leading-[23.25px]">
                <span style={{ color: "var(--sd-text-muted)" }}>Program</span>
                <span style={{ color: "var(--sd-text)" }}>
                  {programSummary}
                </span>
              </div>
            )}

            {primarySection?.batch?.name && (
              <div className="flex flex-wrap items-center justify-between gap-3 py-3.5 text-[15px] leading-[23.25px]">
                <span style={{ color: "var(--sd-text-muted)" }}>Batch</span>
                <span
                  style={{
                    color: "var(--sd-text)",
                    fontFamily: "var(--sd-font-mono)",
                  }}
                >
                  {primarySection.batch.name}
                </span>
              </div>
            )}
          </div>
        </section>

        {/* Change Password Card (preserving full existing functionality) */}
        <section className="sd-card p-5" aria-labelledby="sd-password-heading">
          <div className="sd-divider-b flex items-center gap-3 pb-4">
            <span
              className="inline-flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-[12px]"
              style={{
                backgroundColor: "var(--sd-accent-soft)",
                color: "var(--sd-accent-text)",
              }}
            >
              <Lock size={19} strokeWidth={1.6} />
            </span>
            <div>
              <h2
                id="sd-password-heading"
                className="text-[17px] leading-[22.1px] font-bold"
                style={{ color: "var(--sd-text)" }}
              >
                Change Password
              </h2>
              <p
                className="text-[13.5px] leading-[20px]"
                style={{ color: "var(--sd-text-muted)" }}
              >
                Update your password to keep your account secure
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="mt-5 flex flex-col gap-4">
            {message && (
              <div
                className="flex items-start gap-2.5 rounded-[12px] px-4 py-3 text-[13.5px] font-medium"
                style={{
                  backgroundColor:
                    message.type === "success"
                      ? "var(--sd-green-tint)"
                      : "var(--sd-accent-soft)",
                  color:
                    message.type === "success"
                      ? "var(--sd-green)"
                      : "var(--sd-danger)",
                }}
                role="alert"
              >
                {message.type === "success" ? (
                  <Check size={17} className="mt-0.5 flex-shrink-0" />
                ) : (
                  <AlertCircle size={17} className="mt-0.5 flex-shrink-0" />
                )}
                <span>{message.text}</span>
              </div>
            )}

            {/* Current Password */}
            <label className="flex flex-col gap-1.5">
              <span
                className="text-[13.5px] font-semibold"
                style={{ color: "var(--sd-text)" }}
              >
                Current Password
              </span>
              <div className="relative">
                <input
                  type={showPasswords.current ? "text" : "password"}
                  id="currentPassword"
                  name="currentPassword"
                  value={formData.currentPassword}
                  onChange={handleInputChange}
                  className="h-[42px] w-full rounded-[10px] pl-3.5 pr-10 text-[14px] outline-none"
                  style={inputStyle}
                  placeholder="Enter your current password"
                  required
                />
                <button
                  type="button"
                  onClick={() => togglePasswordVisibility("current")}
                  aria-label={
                    showPasswords.current ? "Hide password" : "Show password"
                  }
                  className="absolute right-3 top-1/2 -translate-y-1/2 transition-opacity hover:opacity-75"
                  style={{ color: "var(--sd-text-muted)" }}
                >
                  {showPasswords.current ? (
                    <EyeOff size={18} />
                  ) : (
                    <Eye size={18} />
                  )}
                </button>
              </div>
            </label>

            {/* New Password */}
            <label className="flex flex-col gap-1.5">
              <span
                className="text-[13.5px] font-semibold"
                style={{ color: "var(--sd-text)" }}
              >
                New Password
              </span>
              <div className="relative">
                <input
                  type={showPasswords.new ? "text" : "password"}
                  id="newPassword"
                  name="newPassword"
                  value={formData.newPassword}
                  onChange={handleInputChange}
                  className="h-[42px] w-full rounded-[10px] pl-3.5 pr-10 text-[14px] outline-none"
                  style={inputStyle}
                  placeholder="Enter your new password"
                  required
                />
                <button
                  type="button"
                  onClick={() => togglePasswordVisibility("new")}
                  aria-label={
                    showPasswords.new ? "Hide password" : "Show password"
                  }
                  className="absolute right-3 top-1/2 -translate-y-1/2 transition-opacity hover:opacity-75"
                  style={{ color: "var(--sd-text-muted)" }}
                >
                  {showPasswords.new ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              <span
                className="text-[12px]"
                style={{ color: "var(--sd-text-muted)" }}
              >
                Must be at least 6 characters long
              </span>
            </label>

            {/* Confirm New Password */}
            <label className="flex flex-col gap-1.5">
              <span
                className="text-[13.5px] font-semibold"
                style={{ color: "var(--sd-text)" }}
              >
                Confirm New Password
              </span>
              <div className="relative">
                <input
                  type={showPasswords.confirm ? "text" : "password"}
                  id="confirmPassword"
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={handleInputChange}
                  className="h-[42px] w-full rounded-[10px] pl-3.5 pr-10 text-[14px] outline-none"
                  style={inputStyle}
                  placeholder="Confirm your new password"
                  required
                />
                <button
                  type="button"
                  onClick={() => togglePasswordVisibility("confirm")}
                  aria-label={
                    showPasswords.confirm ? "Hide password" : "Show password"
                  }
                  className="absolute right-3 top-1/2 -translate-y-1/2 transition-opacity hover:opacity-75"
                  style={{ color: "var(--sd-text-muted)" }}
                >
                  {showPasswords.confirm ? (
                    <EyeOff size={18} />
                  ) : (
                    <Eye size={18} />
                  )}
                </button>
              </div>
            </label>

            <div className="flex justify-end pt-2">
              <button
                type="submit"
                disabled={isFormDisabled}
                title={isDemoIntern ? "Not available for demo accounts" : ""}
                className="sd-btn-primary h-[40px] px-5 text-[14px] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isLoading ? "Changing Password..." : "Change Password"}
              </button>
            </div>
          </form>
        </section>
      </div>
    </StudentPortalShell>
  );
};

export default SettingsPage;
