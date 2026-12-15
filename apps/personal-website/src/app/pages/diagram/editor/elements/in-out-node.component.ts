import { Component, input } from '@angular/core';
import { NgDiagramNodeSelectedDirective, NgDiagramNodeTemplate, NgDiagramPortComponent, SimpleNode } from 'ng-diagram';
import { NodeData } from '../diagram-element';
import { elementText } from '../element-text';

@Component({
  selector: 'psa-in-out-node',
  imports: [NgDiagramNodeSelectedDirective, NgDiagramPortComponent],
  templateUrl: './in-out-node.component.html',
  styleUrl: './in-out-node.component.scss',
})
export class InOutNodeComponent implements NgDiagramNodeTemplate<NodeData> {
  readonly node = input.required<SimpleNode<NodeData>>();

  protected readonly label = elementText(() => this.node().data.label);
}
