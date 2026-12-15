import { Component, input } from '@angular/core';
import { NgDiagramNodeTemplate, NgDiagramPortComponent, Node } from 'ng-diagram';

@Component({
  selector: 'lib-in-out-node',
  imports: [NgDiagramPortComponent],
  templateUrl: './in-out-node.component.html',
  styleUrl: './in-out-node.component.scss',
})
export class InOutNodeComponent implements NgDiagramNodeTemplate {
  readonly node = input.required<Node<{ label?: string; color?: string }>>();

  get color(): string {
    return this.node().data.color || 'inherit';
  }

  get label(): string {
    return this.node().data.label || '';
  }
}
