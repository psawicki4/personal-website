import { Component, input } from '@angular/core';
import {
  NgDiagramNodeResizeAdornmentComponent,
  NgDiagramNodeRotateAdornmentComponent,
  NgDiagramNodeSelectedDirective,
  NgDiagramNodeTemplate,
  NgDiagramPortComponent,
  SimpleNode,
} from 'ng-diagram';
import { NodeData } from '../diagram-element';
import { elementText } from '../element-text';

@Component({
  selector: 'psa-process-node',
  imports: [NgDiagramNodeResizeAdornmentComponent, NgDiagramNodeRotateAdornmentComponent, NgDiagramPortComponent],
  hostDirectives: [{ directive: NgDiagramNodeSelectedDirective, inputs: ['node'] }],
  templateUrl: './process-node.component.html',
  styleUrl: './process-node.component.scss',
})
export class ProcessNodeComponent implements NgDiagramNodeTemplate<NodeData> {
  readonly node = input.required<SimpleNode<NodeData>>();

  protected readonly label = elementText(() => this.node().data.label);
}
