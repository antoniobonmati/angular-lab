import { Pipe, PipeTransform } from '@angular/core';

@Pipe({ name: 'temperature' })
export class TemperaturePipe implements PipeTransform {
  // All it needs arrives as an argument, so Angular sees every change.
  transform(celsius: number, unit: 'C' | 'F'): string {
    const degrees = unit === 'F' ? celsius * 1.8 + 32 : celsius;
    return `${Math.round(degrees)} °${unit}`;
  }
}
