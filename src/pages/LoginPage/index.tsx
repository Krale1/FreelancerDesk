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

import { useAuth } from "../../context/AuthContext";
import type { AuthStackParamList } from "../../navigation/AuthNavigator";
import { useLoginPageLogic } from "./logic";
import { makeLoginPageStyles } from "./styles";

export default function LoginPage() {
  const theme = useTheme();
  const styles = React.useMemo(() => makeLoginPageStyles(theme), [theme]);

  const { login, isAuthenticated, user } = useAuth();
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
  } = useLoginPageLogic(async (v) => {
    await login({ email: v.email, password: v.password });
  });

  const [pwVisible, setPwVisible] = React.useState(false);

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
        <Appbar.Content title="Log in" />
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
                Welcome back
              </Text>
              <Text variant="bodyMedium" style={styles.subtitle}>
                Log in to continue.
              </Text>
            </View>

            <Surface elevation={1} style={styles.card}>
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
                returnKeyType="done"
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
              <Button
                mode="contained"
                style={styles.button}
                contentStyle={styles.buttonContent}
                onPress={() => void submit()}
                loading={isSubmitting}
                disabled={isSubmitting}
                icon="login"
                accessibilityLabel="Log in"
                accessibilityHint="Logs you into your account."
              >
                Log in
              </Button>
              <View style={styles.footer}>
                <Text variant="bodyMedium" style={styles.footerText}>
                  Don’t have an account?
                </Text>
                <Text
                  variant="bodyMedium"
                  style={styles.link}
                  onPress={() => navigation.navigate("Register")}
                  accessibilityRole="link"
                  accessibilityLabel="Create an account"
                  accessibilityHint="Navigates to the registration screen."
                >
                  Create one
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
