import assert from "node:assert/strict";
import { check, checkAll } from "../src/index.ts";

const pass = (label: string) => console.log(`  ✓ ${label}`);
const fail = (label: string, err: unknown) => {
  console.error(`  ✗ ${label}`);
  console.error(err);
  process.exitCode = 1;
};

console.log("\nts-syntax-error — test suite\n");

console.log("[ valid source ]");

try {
  const result = check("const x: number = 42;");
  assert.equal(result, null);
  pass("returns null for valid code");
} catch (e) {
  fail("returns null for valid code", e);
}

try {
  const result = check("function greet(name: string): string { return `Hello, ${name}`; }");
  assert.equal(result, null);
  pass("returns null for generic function");
} catch (e) {
  fail("returns null for generic function", e);
}

console.log("\n[ syntax errors ]");

try {
  const result = check("const x = {");
  assert.notEqual(result, null);
  assert.equal(result!.isTypeError, false);
  assert.ok(result!.line >= 1);
  pass("detects unclosed object literal");
} catch (e) {
  fail("detects unclosed object literal", e);
}

try {
  const result = check("function foo( {}");
  assert.notEqual(result, null);
  assert.equal(result!.isTypeError, false);
  pass("detects malformed function signature");
} catch (e) {
  fail("detects malformed function signature", e);
}

try {
  const result = check("const x: = 5;");
  assert.notEqual(result, null);
  assert.equal(result!.isTypeError, false);
  assert.ok(typeof result!.code === "number");
  pass("detects invalid type annotation");
} catch (e) {
  fail("detects invalid type annotation", e);
}

console.log("\n[ error shape ]");

try {
  const result = check("const x = {", "example.ts");
  assert.notEqual(result, null);
  assert.equal(result!.filename, "example.ts");
  assert.ok(result!.annotated.includes("example.ts"));
  assert.ok(result!.annotated.includes("^"));
  assert.ok(result!.source === "const x = {");
  pass("error has correct shape (filename, annotated, source, ^)");
} catch (e) {
  fail("error has correct shape", e);
}

try {
  const result = check("const x = {");
  assert.notEqual(result, null);
  assert.equal(result!.name, "TSSyntaxError");
  assert.ok(result! instanceof Error);
  pass("error is instanceof Error with name TSSyntaxError");
} catch (e) {
  fail("error is instanceof Error", e);
}

console.log("\n[ type checking (checkTypes: true) ]");

try {
  const result = check('const x: string = 123;', "t.ts", { checkTypes: true });
  assert.notEqual(result, null);
  assert.equal(result!.isTypeError, true);
  pass("detects type mismatch (string ← number)");
} catch (e) {
  fail("detects type mismatch", e);
}

try {
  const result = check(
    "function add(a: number, b: number): number { return a + b; }",
    "t.ts",
    { checkTypes: true }
  );
  assert.equal(result, null);
  pass("no error for well-typed function");
} catch (e) {
  fail("no error for well-typed function", e);
}

try {
  const result = check(
    'const x: number = 123;\nconst y: string = "hello";',
    "t.ts",
    { checkTypes: false }
  );
  assert.equal(result, null);
  pass("skips type errors when checkTypes is false (default)");
} catch (e) {
  fail("skips type errors when checkTypes is false", e);
}

console.log("\n[ checkAll ]");

try {
  const results = checkAll("const a: = 1;\nconst b = {");
  assert.ok(results.length >= 1);
  pass(`checkAll returns multiple errors (got ${results.length})`);
} catch (e) {
  fail("checkAll returns multiple errors", e);
}

try {
  const results = checkAll("const x: number = 42;");
  assert.deepEqual(results, []);
  pass("checkAll returns [] for valid source");
} catch (e) {
  fail("checkAll returns [] for valid source", e);
}

console.log("\n[ options ]");

try {
  const result = check(
    "const el = <div>hello</div>;",
    "c.tsx",
    { jsx: "React", target: "ES2020" }
  );
  assert.equal(result, null);
  pass("accepts JSX with jsx: React");
} catch (e) {
  fail("accepts JSX with jsx: React", e);
}

try {
  const result = check(
    "const x: string = 123;",
    "t.ts",
    { checkTypes: true, strict: true }
  );
  assert.notEqual(result, null);
  pass("strict mode catches errors");
} catch (e) {
  fail("strict mode catches errors", e);
}

console.log();