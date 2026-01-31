import * as React from "react";

export type RegisterRole = "client" | "freelancer";

export interface RegisterFormValues {
  role: RegisterRole;
  fullName: string;
  email: string;
  password: string;
  confirmPassword: string;
}

export interface RegisterFormErrors {
  role?: string;
  fullName?: string;
  email?: string;
  password?: string;
  confirmPassword?: string;
}

export interface UseRegisterPageLogicResult {
  values: RegisterFormValues;
  errors: RegisterFormErrors;
  isSubmitting: boolean;
  snackVisible: boolean;
  snackMessage: string;
  setField: <K extends keyof RegisterFormValues>(
    key: K,
    value: RegisterFormValues[K]
  ) => void;
  submit: () => Promise<void>;
  dismissSnack: () => void;
}

function isValidEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

export function validateRegister(values: RegisterFormValues): RegisterFormErrors {
  const errors: RegisterFormErrors = {};
  if (!values.role) errors.role = "Please choose a role.";
  if (!values.fullName.trim()) errors.fullName = "Full name is required.";
  if (!values.email.trim()) {
    errors.email = "Email is required.";
  } else if (!isValidEmail(values.email)) {
    errors.email = "Please enter a valid email.";
  }
  if (!values.password) {
    errors.password = "Password is required.";
  } else if (values.password.length < 6) {
    errors.password = "Password must be at least 6 characters.";
  }
  if (!values.confirmPassword) {
    errors.confirmPassword = "Please confirm your password.";
  } else if (values.confirmPassword !== values.password) {
    errors.confirmPassword = "Passwords do not match.";
  }
  return errors;
}

export type RegisterSubmitHandler = (values: RegisterFormValues) => Promise<void>;

export function useRegisterPageLogic(
  onSubmit: RegisterSubmitHandler
): UseRegisterPageLogicResult {
  const [values, setValues] = React.useState<RegisterFormValues>({
    role: "client",
    fullName: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [errors, setErrors] = React.useState<RegisterFormErrors>({});
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  const [snackVisible, setSnackVisible] = React.useState(false);
  const [snackMessage, setSnackMessage] = React.useState("");

  const setField = React.useCallback(
    <K extends keyof RegisterFormValues>(
      key: K,
      value: RegisterFormValues[K]
    ) => {
      setValues((prev) => ({ ...prev, [key]: value }));
      setErrors((prev) => ({ ...prev, [key]: undefined }));
    },
    []
  );

  const submit = React.useCallback(async () => {
    const nextErrors = validateRegister(values);
    setErrors(nextErrors);

    const hasErrors = Object.values(nextErrors).some(Boolean);
    if (hasErrors) return;

    setIsSubmitting(true);
    try {
      await onSubmit(values);
      setSnackMessage("Account created. You are now logged in.");
      setSnackVisible(true);
    } catch (e) {
      const message = e instanceof Error ? e.message : "Registration failed.";
      setSnackMessage(message);
      setSnackVisible(true);
    } finally {
      setIsSubmitting(false);
    }
  }, [onSubmit, values]);

  const dismissSnack = React.useCallback(() => {
    setSnackVisible(false);
  }, []);

  return {
    values,
    errors,
    isSubmitting,
    snackVisible,
    snackMessage,
    setField,
    submit,
    dismissSnack,
  };
}


