module.exports = {
  preset: "jest-expo",
  setupFilesAfterEnv: [
    "@testing-library/jest-native/extend-expect",
    "<rootDir>/jest.setup.ts",
  ],
  testMatch: ["**/__tests__/**/*.test.(ts|tsx|js)"],
};

