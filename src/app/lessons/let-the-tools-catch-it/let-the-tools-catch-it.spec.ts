/// <reference types="node" />
import { execFile, spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { TestBed } from '@angular/core/testing';
import { Progress } from '../../progress';
import { LetTheToolsCatchIt } from './let-the-tools-catch-it';

const slug = 'let-the-tools-catch-it';

async function render() {
  const fixture = TestBed.createComponent(LetTheToolsCatchIt);
  fixture.componentRef.setInput('slug', slug);
  await fixture.whenStable();
  const host: HTMLElement = fixture.nativeElement;
  const click = async (selector: string) => {
    host.querySelector<HTMLElement>(selector)?.click();
    await fixture.whenStable();
  };
  const texts = (selector: string) =>
    [...host.querySelectorAll(selector)].map((element) => element.textContent?.trim());
  return {
    texts,
    /** The code of one sample, by the title above it. */
    sample: (title: string) =>
      [...host.querySelectorAll('h3')]
        .find((heading) => heading.textContent?.trim() === title)!
        .parentElement!.querySelector('code')!.textContent!,
    predict: (guess: number) => click(`input[type="radio"][value="${guess}"]`),
    toggle: () => click('[setup] input[type="checkbox"]'),
    run: () => click('.run'),
    outcomes: () => texts('.checks li b'),
    runDisabled: () => host.querySelector<HTMLButtonElement>('.run')?.disabled,
    checked: () => host.querySelectorAll('input[type="radio"]:checked').length,
    verdict: () =>
      host.querySelector('.why[aria-live="polite"]')?.textContent?.replace(/\s+/g, ' ').trim() ??
      '',
  };
}

/** The error codes a build printed. */
const codes = (output: string) => [...output.matchAll(/TS\d{4}/g)].map((match) => match[0]).sort();

describe('Let the tools catch it', () => {
  afterEach(() => localStorage.clear());

  it('shows three mistakes and asks for a prediction', async () => {
    const lesson = await render();

    expect(lesson.texts('.mistakes li').length).toBe(3);
    expect([lesson.outcomes(), lesson.runDisabled(), lesson.verdict()]).toEqual([[], true, '']);
  });

  it('stops one mistake with the strict checks off', async () => {
    const lesson = await render();
    await lesson.predict(3);

    await lesson.run();

    expect(lesson.verdict()).toContain('You said 3. It is 1.');
    expect(lesson.outcomes()).toEqual(['stopped', 'gets through', 'gets through']);
  });

  it('stops all three with the strict checks on', async () => {
    const lesson = await render();
    await lesson.toggle();
    await lesson.predict(3);

    await lesson.run();

    expect(lesson.verdict()).toContain('Right: 3.');
    expect(lesson.outcomes()).toEqual(['stopped', 'stopped', 'stopped']);
  });

  it('asks for a new prediction when the switch changes', async () => {
    const lesson = await render();
    await lesson.predict(1);
    await lesson.run();

    await lesson.toggle();

    expect([lesson.verdict(), lesson.checked(), lesson.outcomes()]).toEqual(['', 0, []]);
  });

  it('counts the lesson as done after a run, not before', async () => {
    const lesson = await render();
    await lesson.predict(0);
    expect(TestBed.inject(Progress).isDone(slug)).toBe(false);

    await lesson.run();

    expect(TestBed.inject(Progress).isDone(slug)).toBe(true);
  });
});

// The installed tools, run on the code the lesson shows.
describe('Let the tools catch it: the claims', () => {
  let scratch: string;
  beforeAll(() => {
    scratch = mkdtempSync(join(tmpdir(), 'tools-'));
  });
  afterAll(() => rmSync(scratch, { recursive: true, force: true }));

  /** Compiles the two shown files as their own small project. */
  function compile(appCode: string, starsCode: string, strict: boolean): string[] {
    const project = join(scratch, strict ? 'strict' : 'loose');
    mkdirSync(join(project, 'src'), { recursive: true });
    symlinkSync(resolve('node_modules'), join(project, 'node_modules'));
    writeFileSync(join(project, 'src/app.ts'), appCode);
    writeFileSync(join(project, 'src/stars.ts'), starsCode);
    writeFileSync(
      join(project, 'tsconfig.json'),
      JSON.stringify({
        compilerOptions: {
          target: 'ES2022',
          module: 'preserve',
          experimentalDecorators: true,
          skipLibCheck: true,
          rootDir: 'src',
          outDir: 'out',
          ...(strict ? {} : { strict: false }),
        },
        angularCompilerOptions: strict ? {} : { strictTemplates: false },
        files: ['src/app.ts'],
      }),
    );
    const { stdout, stderr } = spawnSync(
      'node',
      [resolve('node_modules/@angular/compiler-cli/bundles/src/bin/ngc.js'), '-p', project],
      { encoding: 'utf8' },
    );
    return codes(stdout + stderr);
  }

  it('gets the errors the shown builds printed, with and without the strict checks', async () => {
    const lesson = await render();
    const app = lesson.sample('The component with three mistakes');
    const stars = lesson.sample('The component it uses');
    const off = codes(lesson.sample('The problem: the strict checks are off'));
    const on = codes(lesson.sample('The fix: the strict checks are on'));

    expect([off.length, on.length]).toEqual([1, 3]);
    expect(compile(app, stars, false)).toEqual(off);
    expect(compile(app, stars, true)).toEqual(on);
  }, 90_000);

  const pipe = (args: string[], input: string) =>
    new Promise<string>((done) => {
      const child = execFile('node', args, (_error, stdout) => done(stdout));
      child.stdin!.end(input);
    });

  it('gets the lint errors the lesson shows, on code that the build accepts', async () => {
    const lesson = await render();
    const shown = lesson.sample('A linter reads for mistakes that still compile');
    const [code, output] = shown.split('\n\n$ eslint src/app/app.ts\n');

    const found = await pipe(
      [
        'node_modules/eslint/bin/eslint.js',
        '--stdin',
        '--stdin-filename',
        'src/app/app.ts',
        '--format',
        'json',
      ],
      `${code}\n`,
    );

    const [result] = JSON.parse(found) as [{ messages: { ruleId: string }[] }];
    const rules = result.messages.map((message) => message.ruleId).sort();
    expect(rules.length).toBe(3);
    const named = [...output!.matchAll(/error {2}(\S+)$/gm)].map((match) => match[1]).sort();
    expect(named).toEqual(rules);
  }, 60_000);

  it('formats the shown line the way the lesson says', async () => {
    const lesson = await render();
    const [before, after] = lesson
      .sample('A formatter ends the arguments about style')
      .split('\n\n// after: prettier --write\n');

    const formatted = await pipe(
      ['node_modules/prettier/bin/prettier.cjs', '--stdin-filepath', 'price.ts'],
      before!.replace('// before\n', ''),
    );

    expect(formatted.trim()).toBe(after);
  }, 60_000);
});
