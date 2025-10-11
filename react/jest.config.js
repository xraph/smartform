module.exports = {
  preset: "ts-jest",
  testEnvironment: "jsdom",
  setupFilesAfterEnv: ["@testing-library/jest-dom"],
  coverageDirectory: "coverage",
  collectCoverageFrom: [
    "{components,core,lib,logger,template-engine}/**/*.{ts,tsx}",
    "index.ts",
    "web.ts",
    "!**/__tests__/**",
    "!**/*.{test,spec}.{ts,tsx}"
  ],
  coverageThreshold: {
    global: {
      branches: 80,
      functions: 80,
      lines: 80,
      statements: 80
    }
  },
  moduleFileExtensions: ["ts", "tsx", "js", "jsx", "json", "node"],
  moduleNameMapper: {
    "^@/(.*)$": "<rootDir>/$1"
  },
  globals: {
    'ts-jest': {
      tsconfig: '<rootDir>/tsconfig.cjs.json'
    }
  },
  testPathIgnorePatterns: ["/node_modules/", "/dist/"],
  testRegex: "(/__tests__/.*|(\\.|/)(test|spec))\\.(tsx?|jsx?)$"
};
