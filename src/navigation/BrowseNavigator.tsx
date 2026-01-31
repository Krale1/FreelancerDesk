import { createNativeStackNavigator } from "@react-navigation/native-stack";
import React from "react";

import FreelancerProfilePage from "../pages/FreelancerProfilePage";
import FreelancersListPage from "../pages/FreelancersListPage";
import SubmitJobRequestPage from "../pages/SubmitJobRequestPage";
import SubmitMessagePage from "../pages/SubmitMessagePage";

export type BrowseStackParamList = {
  FreelancersList: undefined;
  FreelancerProfile: { freelancerId: string };
  SubmitJobRequest: { freelancerId: string };
  SubmitMessage: { freelancerId: string };
};

const Stack = createNativeStackNavigator<BrowseStackParamList>();

export function BrowseNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="FreelancersList" component={FreelancersListPage} />
      <Stack.Screen name="FreelancerProfile" component={FreelancerProfilePage} />
      <Stack.Screen name="SubmitJobRequest" component={SubmitJobRequestPage} />
      <Stack.Screen name="SubmitMessage" component={SubmitMessagePage} />
    </Stack.Navigator>
  );
}
