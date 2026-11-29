/// <reference types="react-native-css/types" />

// `expo-env.d.ts` only exists after a first `expo start`: without this
// declaration, `tsc` fails on the `global.css` import in a fresh repo.
declare module '*.css';
