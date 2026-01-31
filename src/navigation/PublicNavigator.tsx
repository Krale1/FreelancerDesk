import React from "react";

import { BrowseNavigator, type BrowseStackParamList } from "./BrowseNavigator";

export type PublicStackParamList = BrowseStackParamList;

export function PublicNavigator() {
  return <BrowseNavigator />;
}
