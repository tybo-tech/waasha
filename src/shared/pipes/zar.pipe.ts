import { Pipe, PipeTransform, LOCALE_ID, inject } from '@angular/core';
import { DecimalPipe } from '@angular/common';

/**
 * Formats a number as a South-African rand amount: R510.00 / R12.50
 * Single source of truth for currency display across the whole app.
 */
@Pipe({ name: 'zar', standalone: true, pure: true })
export class ZarPipe implements PipeTransform {
  private readonly decimal = new DecimalPipe(inject(LOCALE_ID));

  transform(value: number | null | undefined): string {
    if (value == null || isNaN(+value)) return 'R0.00';
    return 'R' + (this.decimal.transform(value, '1.2-2') ?? '0.00');
  }
}
