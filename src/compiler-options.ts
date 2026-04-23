import ts from "typescript";
import type { CheckOptions, JsxMode, ModuleKind, ScriptTarget } from "./types.js";

const TARGET_MAP: Record<ScriptTarget, ts.ScriptTarget> = {
  ES3: ts.ScriptTarget.ES3,
  ES5: ts.ScriptTarget.ES5,
  ES2015: ts.ScriptTarget.ES2015,
  ES2016: ts.ScriptTarget.ES2016,
  ES2017: ts.ScriptTarget.ES2017,
  ES2018: ts.ScriptTarget.ES2018,
  ES2019: ts.ScriptTarget.ES2019,
  ES2020: ts.ScriptTarget.ES2020,
  ES2021: ts.ScriptTarget.ES2021,
  ES2022: ts.ScriptTarget.ES2022,
  ES2023: ts.ScriptTarget.ES2022,
  ESNext: ts.ScriptTarget.ESNext,
  Latest: ts.ScriptTarget.Latest,
};

const MODULE_MAP: Record<ModuleKind, ts.ModuleKind> = {
  None: ts.ModuleKind.None,
  CommonJS: ts.ModuleKind.CommonJS,
  AMD: ts.ModuleKind.AMD,
  UMD: ts.ModuleKind.UMD,
  System: ts.ModuleKind.System,
  ES2015: ts.ModuleKind.ES2015,
  ES2020: ts.ModuleKind.ES2020,
  ES2022: ts.ModuleKind.ES2022,
  ESNext: ts.ModuleKind.ESNext,
  Node16: ts.ModuleKind.Node16,
  NodeNext: ts.ModuleKind.NodeNext,
  Preserve: ts.ModuleKind.Preserve,
};

const JSX_MAP: Record<JsxMode, ts.JsxEmit> = {
  None: ts.JsxEmit.None,
  Preserve: ts.JsxEmit.Preserve,
  React: ts.JsxEmit.React,
  ReactNative: ts.JsxEmit.ReactNative,
  ReactJSX: ts.JsxEmit.ReactJSX,
  ReactJSXDev: ts.JsxEmit.ReactJSXDev,
};

/**
 * Converts `CheckOptions` into a `ts.CompilerOptions` object.
 */
export function buildCompilerOptions(opts: CheckOptions): ts.CompilerOptions {
  const target = TARGET_MAP[opts.target ?? "ES2020"] ?? ts.ScriptTarget.ES2020;
  const module = MODULE_MAP[opts.module ?? "CommonJS"] ?? ts.ModuleKind.CommonJS;
  const jsx = JSX_MAP[opts.jsx ?? "None"] ?? ts.JsxEmit.None;

  return {
    target,
    module,
    jsx,
    allowJs: opts.allowJs ?? false,
    strict: opts.strict ?? false,
    noImplicitAny: opts.strict ?? false,
    strictNullChecks: opts.strict ?? false,
    noUnusedLocals: opts.pedantic ?? false,
    noUnusedParameters: opts.pedantic ?? false,
    noImplicitReturns: opts.pedantic ?? false,
    skipLibCheck: false,
  };
}