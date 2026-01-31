import { createNativeStackNavigator } from "@react-navigation/native-stack";
import React from "react";

import LoginPage from "../pages/LoginPage";
import RegisterPage from "../pages/RegisterPage";

export type AuthStackParamList = {
  Login: undefined;
  Register: undefined;
};

const Stack = createNativeStackNavigator<AuthStackParamList>();

export function AuthNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Login" component={LoginPage} />
      <Stack.Screen name="Register" component={RegisterPage} />
    </Stack.Navigator>
  );
}


