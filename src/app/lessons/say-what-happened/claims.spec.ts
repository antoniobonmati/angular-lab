// What the lesson says about events in the page, checked against the installed version.
import { Component, inject, output, Service, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { TestBed } from '@angular/core/testing';
import { Subject } from 'rxjs';

describe('Say what happened: in depth', () => {
  it('a Subject delivers an event to every listener, and keeps nothing for one that arrives late', () => {
    const paid = new Subject<number>();
    const early: number[] = [];
    paid.subscribe((order) => early.push(order));

    paid.next(1);

    const late: number[] = [];
    paid.subscribe((order) => late.push(order));
    paid.next(2);

    expect([early, late]).toEqual([[1, 2], [2]]);
  });

  it('an output reports one child event to one parent', async () => {
    @Component({
      selector: 'app-paid-child',
      template: '<button type="button" (click)="pay.emit(1)">Pay</button>',
    })
    class PaidChild {
      readonly pay = output<number>();
    }

    @Component({
      selector: 'app-paid-parent',
      imports: [PaidChild],
      template: '<app-paid-child (pay)="heard.set($event)" />',
    })
    class PaidParent {
      readonly heard = signal(0);
    }

    const fixture = TestBed.createComponent(PaidParent);
    fixture.nativeElement.querySelector('button').click();

    expect(fixture.componentInstance.heard()).toBe(1);
  });

  it('a signal inside a late part misses the event; the signal in the service has it', () => {
    @Service()
    class Payments {
      readonly paid = new Subject<number>();
      readonly last = signal(0);

      pay(order: number): void {
        this.last.set(order);
        this.paid.next(order);
      }
    }

    @Component({ selector: 'app-late', template: '' })
    class Late {
      readonly payments = inject(Payments);
      readonly own = signal(0);

      constructor() {
        this.payments.paid.pipe(takeUntilDestroyed()).subscribe((order) => this.own.set(order));
      }
    }

    TestBed.inject(Payments).pay(3);
    const late = TestBed.createComponent(Late).componentInstance;

    expect([late.own(), late.payments.last()]).toEqual([0, 3]);
  });
});
