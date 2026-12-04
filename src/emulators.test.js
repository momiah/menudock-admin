import { emulatorSettings } from "./emulators";

describe("emulator switch", () => {
  it("is off unless REACT_APP_USE_EMULATORS=1", () => {
    expect(emulatorSettings({ NODE_ENV: "development" })).toBeNull();
    expect(emulatorSettings({ NODE_ENV: "development", REACT_APP_USE_EMULATORS: "true" })).toBeNull();
  });
  it("points every service at the local emulators on a demo project when on", () => {
    const s = emulatorSettings({ NODE_ENV: "development", REACT_APP_USE_EMULATORS: "1" });
    expect(s.firebaseConfig.projectId).toBe("demo-menudock");
    expect(s.ports).toEqual({ auth: 9099, firestore: 8080, storage: 9199, functions: 5001 });
  });
  it("is ignored by a production build unless the build names a demo project", () => {
    expect(emulatorSettings({ NODE_ENV: "production", REACT_APP_USE_EMULATORS: "1" })).toBeNull();
    expect(emulatorSettings({ NODE_ENV: "production", REACT_APP_USE_EMULATORS: "1", REACT_APP_EMULATOR_PROJECT_ID: "demo-menudock" })).not.toBeNull();
  });
  it("refuses to run the emulators as a real project", () => {
    expect(() => emulatorSettings({ NODE_ENV: "development", REACT_APP_USE_EMULATORS: "1", REACT_APP_EMULATOR_PROJECT_ID: "menudock-platform" })).toThrow(/demo-\*/);
  });
});
