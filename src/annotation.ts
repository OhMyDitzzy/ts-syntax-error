const CONTEXT_LINES = 2;
const MAX_LINE_LENGTH = 120;
const ELLIPSIS = "…";

/**
 * Builds the annotated portion of an error message:
 * the relevant source line(s) with a `^` caret placed under
 * the column where the error starts.
 *
 * Long lines are truncated around the error column so the caret
 * stays visible in narrow terminals.
 */
export function buildAnnotation(
  source: string,
  line: number,
  column: number
): string {
  const lines = source.split("\n");
  const zeroLine = line - 1;

  const contextStart = Math.max(0, zeroLine - CONTEXT_LINES);
  const contextEnd = Math.min(lines.length - 1, zeroLine + CONTEXT_LINES);

  const parts: string[] = [];

  for (let i = contextStart; i <= contextEnd; i++) {
    const raw = lines[i] ?? "";
    const isErrorLine = i === zeroLine;

    if (!isErrorLine) {
      parts.push(`  ${raw}`);
      continue;
    }

    const { display, caretOffset } = truncateLine(raw, column);
    parts.push(`> ${display}`);
    parts.push(`  ${" ".repeat(caretOffset)}^`);
  }

  return parts.join("\n");
}

/**
 * Truncates `line` to `MAX_LINE_LENGTH` characters, keeping `column`
 * visible and returning the adjusted caret offset for the display string.
 */
function truncateLine(
  line: string,
  column: number
): { display: string; caretOffset: number } {
  if (line.length <= MAX_LINE_LENGTH) {
    return { display: line, caretOffset: column };
  }

  const half = Math.floor(MAX_LINE_LENGTH / 2);
  const start = Math.max(0, column - half);
  const end = Math.min(line.length, start + MAX_LINE_LENGTH);

  let display = line.slice(start, end);
  let caretOffset = column - start;

  if (start > 0) {
    display = ELLIPSIS + display.slice(1);
    caretOffset = Math.max(1, caretOffset);
  }

  if (end < line.length) {
    display = display.slice(0, -1) + ELLIPSIS;
  }

  return { display, caretOffset };
}