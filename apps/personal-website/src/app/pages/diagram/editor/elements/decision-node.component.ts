import { Component, input } from '@angular/core';
import {
  NgDiagramNodeResizeAdornmentComponent,
  NgDiagramNodeRotateAdornmentComponent,
  NgDiagramNodeTemplate,
  NgDiagramPortComponent,
  SimpleNode,
} from 'ng-diagram';
import { NodeData } from '../diagram-element';
import { elementText } from '../element-text';

@Component({
  selector: 'psa-decision-node',
  imports: [NgDiagramNodeResizeAdornmentComponent, NgDiagramNodeRotateAdornmentComponent, NgDiagramPortComponent],
  templateUrl: './decision-node.component.html',
  styleUrl: './decision-node.component.scss',
})
export class DecisionNodeComponent implements NgDiagramNodeTemplate<NodeData> {
  readonly node = input.required<SimpleNode<NodeData>>();

  protected readonly label = elementText(() => this.node().data.label);
}
