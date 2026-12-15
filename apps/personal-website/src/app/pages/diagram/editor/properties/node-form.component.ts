import { CdkTextareaAutosize } from '@angular/cdk/text-field';
import { Component, computed, inject, input, linkedSignal } from '@angular/core';
import { apply, form, FormField, FormRoot, hidden, required } from '@angular/forms/signals';
import { MatButton } from '@angular/material/button';
import { MatError, MatFormField, MatLabel } from '@angular/material/form-field';
import { MatInput } from '@angular/material/input';
import { TranslocoDirective } from '@jsverse/transloco';
import { NgDiagramModelService, NgDiagramNodeService, Node } from 'ng-diagram';
import { NodeData } from '../diagram-element';
import { elementText } from '../element-text';
import { changes, keepEdits } from './changes';
import { ColorFieldComponent, colorSchema } from './color-field.component';

interface NodeProperties {
  label: string;
  color: string;
  note: string;
  x: number | null;
  y: number | null;
}

/** Changes the texts, the colour and the position of a node. */
@Component({
  selector: 'psa-node-form',
  imports: [
    CdkTextareaAutosize,
    ColorFieldComponent,
    FormField,
    FormRoot,
    MatButton,
    MatError,
    MatFormField,
    MatInput,
    MatLabel,
    TranslocoDirective,
  ],
  templateUrl: './node-form.component.html',
})
export class NodeFormComponent {
  private readonly modelService = inject(NgDiagramModelService);
  private readonly nodeService = inject(NgDiagramNodeService);

  readonly node = input.required<Node<NodeData>>();

  private readonly label = elementText(() => this.node().data.label);
  private readonly note = elementText(() => this.node().data.note);
  private readonly position = computed(() => {
    const { x, y } = this.node().position;
    return { x: Math.round(x), y: Math.round(y) };
  });
  private readonly saved = computed<NodeProperties>(() => ({
    label: this.label(),
    color: this.node().data.color ?? '',
    note: this.note(),
    ...this.position(),
  }));
  private readonly properties = linkedSignal({ source: this.saved, computation: keepEdits<NodeProperties> });

  protected readonly axes = ['x', 'y'] as const;
  protected readonly colors = ['#27282b', '#691e6b', '#1a3d8a', '#0f6135', '#9e4d00', '#852323'];
  protected readonly nodeForm = form(
    this.properties,
    (path) => {
      required(path.label);
      hidden(path.color, { when: () => this.node().data.color === undefined });
      apply(path.color, colorSchema);
      hidden(path.note, { when: () => this.node().data.note === undefined });
      required(path.x);
      required(path.y);
    },
    {
      submission: {
        action: () => this.save(),
        onInvalid: (nodeForm) => nodeForm().errorSummary()[0]?.fieldTree().focusBoundControl(),
      },
    }
  );

  private async save() {
    const node = this.node();
    const position = this.position();
    // A default text that stays as it was still follows the language
    const { x, y, ...data } = changes(this.saved(), this.properties());

    await this.modelService.updateNodeData<NodeData>(node.id, { ...node.data, ...data });
    // A group takes along what is inside
    await this.nodeService.moveNodesBy([node, ...this.modelService.getChildrenNested(node.id)], {
      x: (x ?? position.x) - position.x,
      y: (y ?? position.y) - position.y,
    });
  }
}
