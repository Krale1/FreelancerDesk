import { createNativeStackNavigator } from "@react-navigation/native-stack";
import React from "react";

import FreelancerChatPage from "../pages/FreelancerChatPage";
import FreelancerMessagesListPage from "../pages/FreelancerMessagesListPage";

export type FreelancerMessagesStackParamList = {
  FreelancerMessagesList: undefined;
  FreelancerChat: { clientId: string; clientName: string };
};

const Stack = createNativeStackNavigator<FreelancerMessagesStackParamList>();

export function FreelancerMessagesNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="FreelancerMessagesList" component={FreelancerMessagesListPage} />
      <Stack.Screen name="FreelancerChat" component={FreelancerChatPage} />
    </Stack.Navigator>
  );
}
