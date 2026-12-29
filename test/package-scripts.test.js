import assert from "node:assert/strict";
import { test } from "node:test";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const packageJson = require("../package.json");

test("package has no scripts that run when it is installed as a dependency", () => {
  // npm runs these for consumers too, where devDependencies such as patch-package are missing.
  for (const name of ["preinstall", "install", "postinstall"]) {
    assert.equal(packageJson.scripts[name], undefined, `${name} would run for consumers`);
  }
});
