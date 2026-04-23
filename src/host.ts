import ts from "typescript";

/**
 * Creates a `ts.CompilerHost` that serves `src` for `filename`
 * in-memory, while delegating all other file reads (lib files,
 * type roots, etc.) to the real file system via a default host.
 *
 * This allows semantic diagnostics to reference standard globals
 * (`Array`, `Promise`, `Record`, …) without the caller needing
 * a tsconfig or physical files on disk.
 */
export function createVirtualHost(
  filename: string,
  src: string,
  compilerOptions: ts.CompilerOptions
): ts.CompilerHost {
  const defaultHost = ts.createCompilerHost(compilerOptions);

  return {
    ...defaultHost,

    getSourceFile(
      name: string,
      languageVersionOrOptions: ts.ScriptTarget | ts.CreateSourceFileOptions
    ): ts.SourceFile | undefined {
      if (name === filename) {
        const langVersion =
          typeof languageVersionOrOptions === "object"
            ? languageVersionOrOptions.languageVersion
            : languageVersionOrOptions;

        return ts.createSourceFile(name, src, langVersion, true);
      }

      return defaultHost.getSourceFile(name, languageVersionOrOptions);
    },

    fileExists(name: string): boolean {
      return name === filename || defaultHost.fileExists(name);
    },

    readFile(name: string): string | undefined {
      return name === filename ? src : defaultHost.readFile(name);
    },

    getDefaultLibFileName(options: ts.CompilerOptions): string {
      return defaultHost.getDefaultLibFileName(options);
    },

    getDefaultLibLocation(): string {
      return defaultHost.getDefaultLibLocation?.() ?? "";
    },
  };
}