import ts from "typescript";
import { buildCompilerOptions } from "./compiler-options.ts";
import { buildSyntaxError, isLocatableDiagnostic } from "./diagnostic.ts";
import { createVirtualHost } from "./host.ts";
import type { CheckOptions, TSSyntaxError } from "./types.ts";

const DEFAULT_FILENAME = "<anonymous>.ts";

/**
 * Checks TypeScript `source` for errors and returns the **first**
 * error found, or `null` if the source is valid.
 *
 * By default only syntactic errors are reported. Pass `checkTypes: true` to also
 * surface semantic / type errors.
 *
 * @param source    TypeScript source code to check.
 * @param filename  Optional filename used in error messages and to
 *                  determine the file extension (`.ts`, `.tsx`, …).
 *                  Defaults to `"<anonymous>.ts"`.
 * @param opts      Compiler and behaviour options.
 *
 * @returns A `TSSyntaxError` for the first error, or `null`.
 *
 * @example
 * ```ts
 * import { check } from "ts-syntax-error";
 *
 * const err = check("const x: string = 123");
 * if (err) console.error(err.annotated);
 * ```
 */
export function check(
  source: string,
  filename: string = DEFAULT_FILENAME,
  opts: CheckOptions = {}
): TSSyntaxError | null {
  const compilerOptions = buildCompilerOptions(opts);
  const host = createVirtualHost(filename, source, compilerOptions);
  const program = ts.createProgram([filename], compilerOptions, host);
  const sourceFile = program.getSourceFile(filename);

  if (!sourceFile) {
    const err = new Error(
      `ts-syntax-error: failed to create source file for "${filename}"`
    ) as TSSyntaxError;
    err.name = "TSSyntaxError";
    err.line = 0;
    err.column = 0;
    err.filename = filename;
    err.source = source;
    err.annotated = err.message;
    err.code = -1;
    err.isTypeError = false;
    return err;
  }

  const syntacticDiagnostics = program.getSyntacticDiagnostics(sourceFile);

  for (const diag of syntacticDiagnostics) {
    if (isLocatableDiagnostic(diag)) {
      return buildSyntaxError(diag, source, filename, false);
    }
  }

  if (!opts.checkTypes) {
    return null;
  }

  const semanticDiagnostics = program
    .getSemanticDiagnostics(sourceFile)
    .filter((d) => d.file?.fileName === filename);

  for (const diag of semanticDiagnostics) {
    if (isLocatableDiagnostic(diag)) {
      return buildSyntaxError(diag, source, filename, true);
    }
  }

  return null;
}

/**
 * Same as `check`, but collects **all** errors instead of stopping
 * at the first one.
 *
 * @returns An array of `TSSyntaxError` objects (empty if no errors).
 *
 * @example
 * ```ts
 * import { checkAll } from "ts-syntax-error";
 *
 * const errors = checkAll(source, "index.ts", { checkTypes: true });
 * errors.forEach(e => console.error(e.annotated));
 * ```
 */
export function checkAll(
  source: string,
  filename: string = DEFAULT_FILENAME,
  opts: CheckOptions = {}
): TSSyntaxError[] {
  const compilerOptions = buildCompilerOptions(opts);
  const host = createVirtualHost(filename, source, compilerOptions);
  const program = ts.createProgram([filename], compilerOptions, host);
  const sourceFile = program.getSourceFile(filename);

  if (!sourceFile) {
    return [];
  }

  const errors: TSSyntaxError[] = [];

  const syntacticDiagnostics = program.getSyntacticDiagnostics(sourceFile);

  for (const diag of syntacticDiagnostics) {
    if (isLocatableDiagnostic(diag)) {
      errors.push(buildSyntaxError(diag, source, filename, false));
    }
  }

  if (!opts.checkTypes) {
    return errors;
  }

  const semanticDiagnostics = program
    .getSemanticDiagnostics(sourceFile)
    .filter((d) => d.file?.fileName === filename);

  for (const diag of semanticDiagnostics) {
    if (isLocatableDiagnostic(diag)) {
      errors.push(buildSyntaxError(diag, source, filename, true));
    }
  }

  return errors;
}