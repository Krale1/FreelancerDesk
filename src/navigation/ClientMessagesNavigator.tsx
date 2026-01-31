import { createNativeStackNavigator } from "@react-navigation/native-stack";
import React from "react";

import ClientChatPage from "../pages/ClientChatPage";
import ClientMessagesListPage from "../pages/ClientMessagesListPage";

export type ClientMessagesStackParamList = {
  ClientMessagesList: {
    openChat?: { freelancerId: string; freelancerName: string };
  } | undefined;
  ClientChat: { freelancerId: string; freelancerName: string };
};

const Stack = createNativeStackNavigator<ClientMessagesStackParamList>();

export function ClientMessagesNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="ClientMessagesList" component={ClientMessagesListPage} />
      <Stack.Screen name="ClientChat" component={ClientChatPage} />
    </Stack.Navigator>
  );
}
