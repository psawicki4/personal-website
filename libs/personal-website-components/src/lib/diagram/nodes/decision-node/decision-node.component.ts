import { Component, input } from '@angular/core';
import {
  NgDiagramNodeTemplate,
  Node,
  NgDiagramNodeRotateAdornmentComponent,
  NgDiagramNodeResizeAdornmentComponent,
  NgDiagramPortComponent,
} from 'ng-diagram';

@Component({
  selector: 'lib-decision-node',
  imports: [NgDiagramNodeRotateAdornmentComponent, NgDiagramNodeResizeAdornmentComponent, NgDiagramPortComponent],
  templateUrl: './decision-node.component.html',
  styleUrl: './decision-node.component.scss',
})
export class DecisionNodeComponent implements NgDiagramNodeTemplate {
  readonly node = input.required<Node<{ label?: string; color?: string }>>();

  get color(): string {
    return this.node().data.color || 'inherit';
  }

  get label(): string {
    return this.node().data.label || '';
  }
}
