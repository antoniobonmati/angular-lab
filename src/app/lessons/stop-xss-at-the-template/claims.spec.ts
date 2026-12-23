// What the lesson says about sanitizing, checked against the installed version.
import {
  Component,
  ElementRef,
  inject,
  Renderer2,
  SecurityContext,
  signal,
  WritableSignal,
} from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { DomSanitizer } from '@angular/platform-browser';

const EVIL = 'javascript:alert(1)';
const HTML = '<b>ok</b><img src="data:," onerror="x()"><script>y()</script>';

interface Holder {
  readonly value: WritableSignal<unknown>;
}

async function render(type: new () => Holder, value: unknown) {
  const fixture = TestBed.createComponent(type);
  fixture.componentInstance.value.set(value);
  await fixture.whenStable();
  return fixture.nativeElement as HTMLElement;
}

@Component({ template: '<div [innerHTML]="value()"></div>' })
class Html {
  readonly value = signal<unknown>('');
}

@Component({ template: '<iframe title="t" [srcdoc]="value()"></iframe>' })
class Srcdoc {
  readonly value = signal<unknown>('');
}

@Component({ template: '<a [href]="value()">x</a><form [action]="value()"></form>' })
class Links {
  readonly value = signal<unknown>('');
}

@Component({ template: '<img alt="" [src]="value()" />' })
class Picture {
  readonly value = signal<unknown>('');
}

@Component({ template: '<iframe title="t" [src]="value()"></iframe>' })
class Frame {
  readonly value = signal<unknown>('');
}

@Component({ template: '<p>{{ value() }}</p>' })
class Text {
  readonly value = signal<unknown>('');
}

describe('Stop XSS at the template: in depth', () => {
  let warn: ReturnType<typeof vi.spyOn>;
  beforeEach(() => (warn = vi.spyOn(console, 'warn').mockImplementation(() => void 0)));
  afterEach(() => warn.mockRestore());

  it('cleans HTML bound to innerHTML and srcdoc', async () => {
    const host = await render(Html, HTML);

    expect(host.querySelector('b')?.textContent).toBe('ok');
    expect(host.querySelector('[onerror], script')).toBeNull();

    const framed = await render(Srcdoc, HTML);
    expect(framed.querySelector('iframe')?.getAttribute('srcdoc')).not.toContain('onerror');
  });

  it('puts unsafe: before a javascript: URL of a link or a form', async () => {
    const host = await render(Links, EVIL);

    expect(host.querySelector('a')?.getAttribute('href')).toBe(`unsafe:${EVIL}`);
    expect(host.querySelector('form')?.getAttribute('action')).toBe(`unsafe:${EVIL}`);
  });

  it('leaves the src of an image alone', async () => {
    const host = await render(Picture, EVIL);

    expect(host.querySelector('img')?.getAttribute('src')).toBe(EVIL);
  });

  it('refuses a plain string where it would load code', async () => {
    await expect(render(Frame, '/page')).rejects.toThrow(/NG0904/);
  });

  it('shows interpolated text as text', async () => {
    const host = await render(Text, HTML);

    expect(host.querySelector('p')?.textContent).toBe(HTML);
    expect(host.querySelector('p *')).toBeNull();
  });

  it('refuses a value that was trusted for another kind of binding', async () => {
    const trusted = TestBed.inject(DomSanitizer).bypassSecurityTrustHtml(EVIL);

    await expect(render(Links, trusted)).rejects.toThrow(/Required a safe URL, got a HTML/);
  });

  it('does not clean what you write into the page yourself', () => {
    @Component({ template: '' })
    class Writer {
      readonly element: HTMLElement = inject(ElementRef).nativeElement;
      readonly renderer = inject(Renderer2);
    }
    const writer = TestBed.createComponent(Writer).componentInstance;

    writer.renderer.setProperty(writer.element, 'innerHTML', HTML);

    expect(writer.element.querySelector('[onerror]')).not.toBeNull();
  });

  it('cleans a string for you with sanitize()', () => {
    const clean = TestBed.inject(DomSanitizer).sanitize(SecurityContext.HTML, HTML);

    expect(clean).toContain('<b>ok</b>');
    expect(clean).not.toContain('onerror');
    expect(clean).not.toContain('script');
  });
});
