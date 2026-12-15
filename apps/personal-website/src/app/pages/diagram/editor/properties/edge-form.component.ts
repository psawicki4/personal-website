import { Component, computed, inject, input, linkedSignal } from '@angular/core';
import { apply, form, FormField, FormRoot, min, required } from '@angular/forms/signals';
import { MatButton } from '@angular/material/button';
import { MatError, MatFormField, MatLabel } from '@angular/material/form-field';
import { MatInput } from '@angular/material/input';
import { MatOption, MatSelect } from '@angular/material/select';
import { TranslocoDirective } from '@jsverse/transloco';
import { Edge, NgDiagramModelService } from 'ng-diagram';
import { EdgeData } from '../diagram-element';
import { elementText } from '../element-text';
import { changes, keepEdits } from './changes';
import { ColorFieldComponent, colorSchema } from './color-field.component';

interface EdgeProperties {
  label: string;
  color: string;
  width: number | null;
  dashArray: string;
}

/** Changes the text and the look of a connection. */
@Component({
  selector: 'psa-edge-form',
  imports: [
    ColorFieldComponent,
    FormField,
    FormRoot,
    MatButton,
    MatError,
    MatFormField,
    MatInput,
    MatLabel,
    MatOption,
    MatSelect,
    TranslocoDirective,
  ],
  templateUrl: './edge-form.component.html',
})
export class EdgeFormComponent {
  private readonly modelService = inject(NgDiagramModelService);

  readonly edge = input.required<Edge<EdgeData>>();

  private readonly label = elementText(() => this.edge().data.label);
  private readonly saved = computed<EdgeProperties>(() => ({ ...this.edge().data, label: this.label() }));
  private readonly properties = linkedSignal({ source: this.saved, computation: keepEdits<EdgeProperties> });

  protected readonly colors = ['#6f7480', '#3498db', '#2ecc71', '#9b59b6', '#e74c3c', '#f39c12'];
  protected readonly lineStyles = [
    { dashArray: '', name: 'solid' },
    { dashArray: '5 5', name: 'dashed' },
    { dashArray: '2 5', name: 'dotted' },
  ];
  protected readonly edgeForm = form(
    this.properties,
    (path) => {
      apply(path.color, colorSchema);
      required(path.width);
      min(path.width, 1);
    },
    {
      submission: {
        action: () => this.save(),
        onInvalid: (edgeForm) => edgeForm().errorSummary()[0]?.fieldTree().focusBoundControl(),
      },
    }
  );

  private save() {
    const { id, data } = this.edge();
    // A default text that stays as it was still follows the language
    const { width, ...rest } = changes(this.saved(), this.properties());
    return this.modelService.updateEdgeData<EdgeData>(id, { ...data, ...rest, width: width ?? data.width });
  }
}
