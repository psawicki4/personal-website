import { Component, input } from '@angular/core';
import { FieldTree, FormField, pattern, required, schema } from '@angular/forms/signals';
import { MatError, MatFormField, MatLabel } from '@angular/material/form-field';
import { MatInput } from '@angular/material/input';
import { TranslocoDirective } from '@jsverse/transloco';
import { ColorPickerDirective } from 'ngx-color-picker';

export const colorSchema = schema<string>((path) => {
  required(path);
  pattern(path, /^#([\da-f]{3}|[\da-f]{6})$/i);
});

/** A colour that can be typed or chosen in a picker. */
@Component({
  selector: 'psa-color-field',
  imports: [ColorPickerDirective, FormField, MatError, MatFormField, MatInput, MatLabel, TranslocoDirective],
  templateUrl: './color-field.component.html',
})
export class ColorFieldComponent {
  readonly field = input.required<FieldTree<string>>();
  readonly presets = input.required<string[]>();
}
