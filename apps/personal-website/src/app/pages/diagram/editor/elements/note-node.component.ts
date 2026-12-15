import { Component, input } from '@angular/core';
import {
  NgDiagramNodeResizeAdornmentComponent,
  NgDiagramNodeSelectedDirective,
  NgDiagramNodeTemplate,
  SimpleNode,
} from 'ng-diagram';
import { NodeData } from '../diagram-element';
import { elementText } from '../element-text';

@Component({
  selector: 'psa-note-node',
  imports: [NgDiagramNodeResizeAdornmentComponent],
  hostDirectives: [{ directive: NgDiagramNodeSelectedDirective, inputs: ['node'] }],
  templateUrl: './note-node.component.html',
  styleUrl: './note-node.component.scss',
})
export class NoteNodeComponent implements NgDiagramNodeTemplate<NodeData> {
  readonly node = input.required<SimpleNode<NodeData>>();

  protected readonly label = elementText(() => this.node().data.label);
  protected readonly note = elementText(() => this.node().data.note);
}
