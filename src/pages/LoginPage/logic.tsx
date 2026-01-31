import * as React from "react";

export interface LoginFormValues {
  email: string;
  password: string;
}

export interface LoginFormErrors {
  email?: string;
  password?: string;
}

export interface UseLoginPageLogicResult {
  values: LoginFormValues;
  errors: LoginFormErrors;
  isSubmitting: boolean;
  snackVisible: boolean;
  snackMessage: string;
  setField: <K extends keyof LoginFormValues>(
    key: K,
    value: LoginFormValues[K]
  ) => void;
  submit: () => Promise<void>;
  dismissSnack: () => void;
}

function isValidEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

export function validateLogin(values: LoginFormValues): LoginFormErrors {
  const errors: LoginFormErrors = {};

  if (!values.email.trim()) errors.email = "Email is required.";
  else if (!isValidEmail(values.email)) errors.email = "Please enter a valid email.";

  if (!values.password) errors.password = "Password is required.";

  return errors;
}

export type LoginSubmitHandler = (values: LoginFormValues) => Promise<void>;

export function useLoginPageLogic(onSubmit: LoginSubmitHandler): UseLoginPageLogicResult {
  const [values, setValues] = React.useState<LoginFormValues>({
    email: "",
    password: "",
  });
  const [errors, setErrors] = React.useState<LoginFormErrors>({});
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  const [snackVisible, setSnackVisible] = React.useState(false);
  const [snackMessage, setSnackMessage] = React.useState("");

  const setField = React.useCallback(
    <K extends keyof LoginFormValues>(key: K, value: LoginFormValues[K]) => {
      setValues((prev) => ({ ...prev, [key]: value }));
      setErrors((prev) => ({ ...prev, [key]: undefined }));
    },
    []
  );

  const submit = React.useCallback(async () => {
    const nextErrors = validateLogin(values);
    setErrors(nextErrors);
    const hasErrors = Object.values(nextErrors).some(Boolean);
    if (hasErrors) return;

    setIsSubmitting(true);
    try {
      await onSubmit(values);
      setSnackMessage("Logged in.");
      setSnackVisible(true);
    } catch (e) {
      const message = e instanceof Error ? e.message : "Login failed.";
      setSnackMessage(message);
      setSnackVisible(true);
    } finally {
      setIsSubmitting(false);
    }
  }, [onSubmit, values]);

  const dismissSnack = React.useCallback(() => setSnackVisible(false), []);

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


