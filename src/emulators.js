// Opt-in switch for running the admin console against the local Firebase emulators
// (local development and the journey tests). Set REACT_APP_USE_EMULATORS=1 to turn it on.
//
// It can never point a real deploy at the emulators, or the emulators at production:
//   - a production build (npm run build) ignores it, unless the build names a demo-*
//     project (the journey tests build the console for demo-menudock);
//   - when on, the project is always a demo-* one (demo-menudock by default), which the
//     emulators treat as offline-only, so nothing can reach menudock-platform.
const DEFAULT_PROJECT = "demo-menudock";

export function emulatorSettings(env) {
  if (env.REACT_APP_USE_EMULATORS !== "1") return null;
  const projectId = env.REACT_APP_EMULATOR_PROJECT_ID || DEFAULT_PROJECT;
  if (!projectId.startsWith("demo-")) {
    throw new Error(`REACT_APP_EMULATOR_PROJECT_ID must be a demo-* project, not "${projectId}".`);
  }
  if (env.NODE_ENV === "production" && env.REACT_APP_EMULATOR_PROJECT_ID === undefined) return null;
  const host = env.REACT_APP_EMULATOR_HOST || "127.0.0.1";
  return {
    host,
    ports: {
      auth: Number(env.REACT_APP_AUTH_EMULATOR_PORT || 9099),
      firestore: Number(env.REACT_APP_FIRESTORE_EMULATOR_PORT || 8080),
      storage: Number(env.REACT_APP_STORAGE_EMULATOR_PORT || 9199),
      functions: Number(env.REACT_APP_FUNCTIONS_EMULATOR_PORT || 5001),
    },
    functionsUrl: `http://${host}:${Number(env.REACT_APP_FUNCTIONS_EMULATOR_PORT || 5001)}/${projectId}/us-central1/payments`,
    firebaseConfig: {
      apiKey: "demo-api-key",
      authDomain: `${projectId}.firebaseapp.com`,
      projectId,
      storageBucket: `${projectId}.appspot.com`,
      appId: "demo-app",
    },
  };
}
