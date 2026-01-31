import { useNavigation, CommonActions } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import React from "react";
import { KeyboardAvoidingView, Platform, ScrollView, View } from "react-native";
import {
  Appbar,
  Button,
  HelperText,
  Snackbar,
  Surface,
  Text,
  TextInput,
  useTheme,
} from "react-native-paper";

import { useRegisterPageLogic } from "./logic";
import { makeRegisterPageStyles } from "./styles";
import { useAuth } from "../../context/AuthContext";
import type { AuthStackParamList } from "../../navigation/AuthNavigator";

export default function RegisterPage() {
  const theme = useTheme();
  const styles = React.useMemo(() => makeRegisterPageStyles(theme), [theme]);
  const { register, isAuthenticated, user } = useAuth();
  const navigation = useNavigation<NativeStackNavigationProp<AuthStackParamList>>();
  const {
    values,
    errors,
    isSubmitting,
    snackMessage,
    snackVisible,
    setField,
    submit,
    dismissSnack,
  } = useRegisterPageLogic(async (v) => {
    await register({
      role: v.role,
      fullName: v.fullName,
      email: v.email,
      password: v.password,
    });
  });

  const [pwVisible, setPwVisible] = React.useState(false);
  const [cpwVisible, setCpwVisible] = React.useState(false);

  React.useEffect(() => {
    if (isAuthenticated && user) {
      const rootNav = navigation.getParent();
      const targetRoute = user.role === "freelancer" ? "Freelancer" : "Client";
      if (rootNav) {
        let cancelled = false;
        let timeoutId: ReturnType<typeof setTimeout> | undefined;
        let attempts = 0;
        const maxAttempts = 12;
        const retryDelayMs = 75;
        const tryReset = () => {
          if (cancelled) return;
          const routeNames = rootNav.getState()?.routeNames ?? [];
          if (routeNames.includes(targetRoute)) {
            rootNav.dispatch(
              CommonActions.reset({
                index: 0,
                routes: [{ name: targetRoute as never }],
              })
            );
            return;
          }
          attempts += 1;
          if (attempts < maxAttempts) {
            timeoutId = setTimeout(tryReset, retryDelayMs);
          }
        };
        tryReset();
        return () => {
          cancelled = true;
          if (timeoutId) clearTimeout(timeoutId);
        };
      }
    }
    return;
  }, [isAuthenticated, user, navigation]);

  return (
    <View style={styles.screen}>
      <Appbar.Header style={styles.appbar} elevated>
        <Appbar.BackAction
          onPress={() => navigation.goBack()}
          accessibilityLabel="Go back"
          accessibilityHint="Returns to the previous screen."
        />
        <Appbar.Content title="Create account" />
      </Appbar.Header>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.container}>
            <View style={styles.header}>
              <Text variant="headlineSmall" style={styles.title}>
                Let’s get you set up
              </Text>
              <Text variant="bodyMedium" style={styles.subtitle}>
                Choose your role and enter your details.
              </Text>
            </View>
            <Surface elevation={1} style={styles.card}>
              <Text variant="titleMedium" style={styles.sectionTitle}>
                Role
              </Text>
              <View style={styles.roleRow}>
                <Button
                  mode={values.role === "client" ? "contained" : "outlined"}
                  onPress={() => setField("role", "client")}
                  style={styles.roleBtn}
                  contentStyle={styles.roleBtnContent}
                  icon="account"
                  accessibilityLabel="Choose client role"
                  accessibilityHint="Sets your account role to client."
                >
                  Client
                </Button>
                <Button
                  mode={values.role === "freelancer" ? "contained" : "outlined"}
                  onPress={() => setField("role", "freelancer")}
                  style={styles.roleBtn}
                  contentStyle={styles.roleBtnContent}
                  icon="briefcase"
                  accessibilityLabel="Choose freelancer role"
                  accessibilityHint="Sets your account role to freelancer."
                >
                  Freelancer
                </Button>
              </View>
              <HelperText type="error" visible={Boolean(errors.role)} style={styles.helper}>
                {errors.role ?? " "}
              </HelperText>
              <TextInput
                style={styles.field}
                mode="outlined"
                label="Full name"
                value={values.fullName}
                onChangeText={(t) => setField("fullName", t)}
                autoCapitalize="words"
                returnKeyType="next"
                error={Boolean(errors.fullName)}
                left={<TextInput.Icon icon="account-outline" />}
              />
              <HelperText type="error" visible={Boolean(errors.fullName)} style={styles.helper}>
                {errors.fullName ?? " "}
              </HelperText>
              <TextInput
                style={styles.field}
                mode="outlined"
                label="Email"
                value={values.email}
                onChangeText={(t) => setField("email", t)}
                autoCapitalize="none"
                keyboardType="email-address"
                returnKeyType="next"
                error={Boolean(errors.email)}
                left={<TextInput.Icon icon="email-outline" />}
              />
              <HelperText type="error" visible={Boolean(errors.email)} style={styles.helper}>
                {errors.email ?? " "}
              </HelperText>
              <TextInput
                style={styles.field}
                mode="outlined"
                label="Password"
                value={values.password}
                onChangeText={(t) => setField("password", t)}
                secureTextEntry={!pwVisible}
                returnKeyType="next"
                error={Boolean(errors.password)}
                left={<TextInput.Icon icon="lock-outline" />}
                right={
                  <TextInput.Icon
                    icon={pwVisible ? "eye-off-outline" : "eye-outline"}
                    onPress={() => setPwVisible((v) => !v)}
                  />
                }
              />
              <HelperText type="error" visible={Boolean(errors.password)} style={styles.helper}>
                {errors.password ?? " "}
              </HelperText>
              <TextInput
                style={styles.field}
                mode="outlined"
                label="Confirm password"
                value={values.confirmPassword}
                onChangeText={(t) => setField("confirmPassword", t)}
                secureTextEntry={!cpwVisible}
                returnKeyType="done"
                error={Boolean(errors.confirmPassword)}
                left={<TextInput.Icon icon="lock-check-outline" />}
                right={
                  <TextInput.Icon
                    icon={cpwVisible ? "eye-off-outline" : "eye-outline"}
                    onPress={() => setCpwVisible((v) => !v)}
                  />
                }
              />
              <HelperText
                type="error"
                visible={Boolean(errors.confirmPassword)}
                style={styles.helper}
              >
                {errors.confirmPassword ?? " "}
              </HelperText>
              <Button
                mode="contained"
                style={styles.button}
                contentStyle={styles.buttonContent}
                onPress={() => void submit()}
                loading={isSubmitting}
                disabled={isSubmitting}
                icon="account-plus-outline"
                accessibilityLabel="Create account"
                accessibilityHint="Creates your new account."
              >
                Create account
              </Button>

              <View style={styles.footer}>
                <Text variant="bodyMedium" style={styles.footerText}>
                  Already have an account?
                </Text>
                <Text
                  variant="bodyMedium"
                  style={styles.link}
                  onPress={() => navigation.navigate("Login")}
                  accessibilityRole="link"
                  accessibilityLabel="Log in"
                  accessibilityHint="Navigates to the login screen."
                >
                  Log in
                </Text>
              </View>
            </Surface>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
      <Snackbar visible={snackVisible} onDismiss={dismissSnack} duration={2500}>
        {snackMessage}
      </Snackbar>
    </View>
  );
}
