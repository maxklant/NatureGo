/**
 * postinstall script — patches react-native-web to add missing Fabric
 * codegen helpers (codegenNativeComponent, codegenNativeCommands).
 *
 * Libraries like react-native-maps, react-native-screens, and
 * react-native-safe-area-context import these from 'react-native',
 * which on web resolves to react-native-web. Version 0.21.x of
 * react-native-web doesn't export them, so we append stubs.
 */

const fs = require("fs");
const path = require("path");

const ESM_INDEX = path.join(
  __dirname,
  "..",
  "node_modules",
  "react-native-web",
  "dist",
  "index.js",
);

const CJS_INDEX = path.join(
  __dirname,
  "..",
  "node_modules",
  "react-native-web",
  "dist",
  "cjs",
  "index.js",
);

const ESM_PATCH = `
// --- NatureGo patch: Fabric codegen polyfills ---
import View from './exports/View';
export function codegenNativeComponent(name, _options) {
  return View;
}
export function codegenNativeCommands(_options) {
  return new Proxy({}, { get: () => () => {} });
}
`;

const CJS_PATCH = `
// --- NatureGo patch: Fabric codegen polyfills ---
var _ViewPatch = _interopRequireDefault(require("./exports/View"));
exports.codegenNativeComponent = function codegenNativeComponent(name, _options) {
  return _ViewPatch.default;
};
exports.codegenNativeCommands = function codegenNativeCommands(_options) {
  return new Proxy({}, { get: function() { return function() {}; } });
};
`;

function patchFile(filePath, marker, patch) {
  if (!fs.existsSync(filePath)) {
    console.warn(`[patch-rnweb] File not found: ${filePath}`);
    return;
  }
  const content = fs.readFileSync(filePath, "utf8");
  if (content.includes(marker)) {
    console.log(`[patch-rnweb] Already patched: ${filePath}`);
    return;
  }
  fs.writeFileSync(filePath, content + patch, "utf8");
  console.log(`[patch-rnweb] Patched: ${filePath}`);
}

const MARKER = "NatureGo patch: Fabric codegen polyfills";

patchFile(ESM_INDEX, MARKER, ESM_PATCH);
patchFile(CJS_INDEX, MARKER, CJS_PATCH);
