// Used by the specs of the TypeScript lessons: what the lessons quote comes from the compiler.
import ts from 'typescript';

const options: ts.CompilerOptions = {
  strict: true,
  noEmit: true,
  experimentalDecorators: true,
  target: ts.ScriptTarget.ES2022,
  module: ts.ModuleKind.Preserve,
  skipLibCheck: true,
};

/** The errors TypeScript reports for a piece of code, worded as the build words them. */
export function diagnose(code: string): string[] {
  // A file that is only in memory, placed here so that its imports are found.
  const file = `${ts.sys.getCurrentDirectory()}/src/app/lessons/checked-code.ts`;
  const host = ts.createCompilerHost(options);
  const { fileExists, getSourceFile } = host;
  host.fileExists = (name) => name === file || fileExists.call(host, name);
  host.getSourceFile = (name, version, ...rest) =>
    name === file
      ? ts.createSourceFile(name, code, version)
      : getSourceFile.call(host, name, version, ...rest);

  return ts
    .getPreEmitDiagnostics(ts.createProgram([file], options, host))
    .map((d) => `TS${d.code}: ${ts.flattenDiagnosticMessageText(d.messageText, '\n')}`);
}
