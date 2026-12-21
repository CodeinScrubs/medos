/**
 * Unit and data-layer tests. `jest-expo` supplies the React Native transform
 * and module mocks; the database tests run the real SQL against sql.js (SQLite
 * compiled to WebAssembly), with the same synchronous drizzle driver semantics
 * the app has on the phone.
 */
module.exports = {
  preset: 'jest-expo',
  // Each worker loads React Native transforms and SQLite/WASM. Unbounded CPU-based
  // parallelism can time out otherwise fast tests on a shared development machine.
  maxWorkers: 2,
  roots: ['<rootDir>/src'],
  testMatch: ['**/*.test.ts', '**/*.test.tsx'],
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/src/$1',
    // Native on the phone; backed by Node's Web Crypto in tests.
    '^expo-crypto$': '<rootDir>/src/test/mocks/expo-crypto.ts',
  },
  // Transform the ESM-only crypto and router decoder packages through Babel too.
  transformIgnorePatterns: [
    'node_modules/(?!((jest-)?react-native|@react-native(-community)?)|expo(nent)?|@expo(nent)?/.*|@expo-google-fonts/.*|react-navigation|@react-navigation/.*|react-native-svg|@noble/.*|decode-uri-component-esm/)',
  ],
};
