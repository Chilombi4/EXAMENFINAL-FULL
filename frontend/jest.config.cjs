module.exports = {
  testEnvironment: 'jsdom',
  setupFilesAfterEnv: ['<rootDir>/src/setupTests.js'],
  transform: { '^.+\\.[jt]sx?$': 'babel-jest' },
  moduleNameMapper: {
    '\\.(css|less|scss)$': 'identity-obj-proxy',
    // Axios publica ESM; Jest necesita su build CommonJS
    '^axios$': 'axios/dist/node/axios.cjs',
  },
  testMatch: ['<rootDir>/src/**/*.test.{js,jsx}'],
};