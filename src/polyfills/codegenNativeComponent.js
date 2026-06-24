// Shim for react-native on web.
// Re-exports everything from react-native-web and adds missing Fabric
// functions (codegenNativeComponent, codegenNativeCommands) that libraries
// like react-native-maps, react-native-screens, and
// react-native-safe-area-context expect.

export * from "react-native-web";
export { default } from "react-native-web";

import { View } from "react-native-web";

export function codegenNativeComponent(name, _options) {
  return View;
}

export function codegenNativeCommands(_options) {
  return new Proxy(
    {},
    {
      get: () => () => {
        console.warn("codegenNativeCommands is not supported on web");
      },
    },
  );
}
