module.exports = {
  testEnvironment: "jsdom",
  roots: ["<rootDir>/src"],
  testMatch: ["<rootDir>/src/tests/**/*.test.jsx"],
  setupFilesAfterEnv: ["<rootDir>/setupTests.js"],
  transform: {
    "^.+\\.(js|jsx)$": ["babel-jest", { presets: [["react-app", { runtime: "automatic" }]] }],
  },
  moduleFileExtensions: ["js", "jsx"],
  clearMocks: true,
};
