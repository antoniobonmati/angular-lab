import { Service, signal } from '@angular/core';

@Service()
export class Logger {
  readonly lines = signal<readonly string[]>([]);

  log(line: string): void {
    this.lines.update((lines) => [...lines, line]);
  }
}

@Service()
export class FileLogger extends Logger {}
