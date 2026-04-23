import ts from "typescript";
import { buildAnnotation } from "./annotation.ts";
import type { TSSyntaxError } from "./types.ts";

/**
 * Converts a `ts.Diagnostic` (with a definite `file` and `start`)
 * into a `TSSyntaxError` object.
 */
export function buildSyntaxError(
  diagnostic: ts.Diagnostic & {
    file: ts.SourceFile;
    start: number;
  },
  source: string,
  filename: string,
  isTypeError: boolean
): TSSyntaxError {
  const { line, character } = diagnostic.file.getLineAndCharacterOfPosition(
    diagnostic.start
  );

  const humanLine = line + 1;
  const humanColumn = character;

  const rawMessage = ts.flattenDiagnosticMessageText(
    diagnostic.messageText,
    "\n"
  );

  const location = `${filename}:${humanLine}:${humanColumn + 1}`;
  const annotation = buildAnnotation(source, humanLine, humanColumn);
  const annotated = `${location}\n${rawMessage}\n\n${annotation}`;

  const err = new Error(rawMessage) as TSSyntaxError;
  err.name = "TSSyntaxError";
  err.line = humanLine;
  err.column = humanColumn;
  err.filename = filename;
  err.source = source;
  err.annotated = annotated;
  err.code = diagnostic.code;
  err.isTypeError = isTypeError;

  return err;
}

/**
 * Type guard: ensures a `ts.Diagnostic` has both `file` and
 * `start` defined so it can be converted to a `TSSyntaxError`.
 */
export function isLocatableDiagnostic(
  d: ts.Diagnostic
): d is ts.Diagnostic & { file: ts.SourceFile; start: number } {
  return d.file !== undefined && d.start !== undefined;
}