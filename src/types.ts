/**
 * TypeScript compilation target version.
 * Maps to `ts.ScriptTarget` enum values.
 */
export type ScriptTarget =
  | "ES3"
  | "ES5"
  | "ES2015"
  | "ES2016"
  | "ES2017"
  | "ES2018"
  | "ES2019"
  | "ES2020"
  | "ES2021"
  | "ES2022"
  | "ES2023"
  | "ESNext"
  | "Latest";

/**
 * JavaScript module system to target.
 * Maps to `ts.ModuleKind` enum values.
 */
export type ModuleKind =
  | "None"
  | "CommonJS"
  | "AMD"
  | "UMD"
  | "System"
  | "ES2015"
  | "ES2020"
  | "ES2022"
  | "ESNext"
  | "Node16"
  | "NodeNext"
  | "Preserve";

/**
 * How JSX expressions are emitted.
 * Maps to `ts.JsxEmit` enum values.
 */
export type JsxMode =
  | "None"
  | "Preserve"
  | "React"
  | "ReactNative"
  | "ReactJSX"
  | "ReactJSXDev";

/**
 * Options passed to the `check` function.
 */
export interface CheckOptions {
  /**
   * TypeScript compilation target.
   * @default "ES2020"
   */
  target?: ScriptTarget;

  /**
   * Module system to use.
   * @default "CommonJS"
   */
  module?: ModuleKind;

  /**
   * JSX handling mode.
   * @default "None"
   */
  jsx?: JsxMode;

  /**
   * Enable strict mode compiler flags
   * (`strictNullChecks`, `strictFunctionTypes`, etc.).
   * Only effective when `checkTypes` is `true`.
   * @default false
   */
  strict?: boolean;

  /**
   * In addition to syntactic errors, also report semantic
   * (type-level) errors found in the given source file.
   * When enabled, the TypeScript compiler resolves types using
   * the real `lib.d.ts` files from your installed `typescript`
   * package, so standard global types are available.
   * @default false
   */
  checkTypes?: boolean;

  /**
   * Allow JavaScript files to be checked alongside TypeScript.
   * @default false
   */
  allowJs?: boolean;

  /**
   * Treat missing `return` statements, unused variables, and
   * similar code-quality issues as errors.
   * Only effective when `checkTypes` is `true`.
   * @default false
   */
  pedantic?: boolean;
}

/**
 * A syntax or type error found in the TypeScript source.
 * Extends the built-in `Error` with location and annotation data.
 */
export interface TSSyntaxError extends Error {
  /** 1-based line number where the error occurred. */
  line: number;

  /** 0-based column number where the error occurred. */
  column: number;

  /** Filename passed to `check()`. Falls back to `"<anonymous>"`. */
  filename: string;

  /** Original source string that was checked. */
  source: string;

  /**
   * Human-readable multi-line string containing the file location,
   * the error message, the source line, and a caret (`^`) pointing
   * at the exact column.
   */
  annotated: string;

  /** TypeScript diagnostic error code (e.g. `1005` for "';' expected"). */
  code: number;

  /**
   * `true` when the error originated from semantic/type analysis
   * (i.e. `checkTypes` was enabled), `false` for pure syntax errors.
   */
  isTypeError: boolean;
}