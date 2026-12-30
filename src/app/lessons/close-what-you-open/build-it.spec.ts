/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { DemoEventServer } from '../../demo-api/demo-event-source';
import { CloseOnLeave } from './close-on-leave';
import { CloseWhatYouOpen } from './close-what-you-open';

const tick = () => new Promise((resolve) => setTimeout(resolve, 0));

describe('Close what you open: the build-it solution', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    document.body.innerHTML = '';
    localStorage.clear();
  });

  it('shows the source of the solution exactly as it is tested', async () => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(CloseWhatYouOpen);
    fixture.componentRef.setInput('slug', 'close-what-you-open');
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement;

    const shown = [...host.querySelectorAll('app-build-it app-code-sample code')].map((code) =>
      code.textContent?.trim(),
    );
    // The lesson shows each file without its import lines.
    const text = readFileSync('src/app/lessons/close-what-you-open/close-on-leave.ts', 'utf8');
    expect(shown).toEqual([text.slice(text.indexOf('@Component(')).trim()]);
    expect(host.querySelector('app-build-it mark')?.textContent).toContain('onDestroy');
  });

  it('opens one connection while the page is shown', async () => {
    const server = new DemoEventServer();
    vi.stubGlobal(
      'EventSource',
      class {
        constructor(url: string) {
          return server.connect(url) as unknown as EventSource;
        }
      },
    );
    const fixture = TestBed.createComponent(CloseOnLeave);
    await tick();

    expect(server.open()).toBe(1);
    expect(fixture.nativeElement.textContent).toContain('open while this page is shown');

    fixture.destroy();
    await tick();
    expect(server.open()).toBe(0);
    server.close();
  });
});
