import { Component, input } from '@angular/core';
import {
  GroupNode,
  NgDiagramGroupHighlightedDirective,
  NgDiagramGroupNodeTemplate,
  NgDiagramNodeResizeAdornmentComponent,
  NgDiagramNodeSelectedDirective,
} from 'ng-diagram';
import { NodeData } from '../diagram-element';
import { elementText } from '../element-text';

@Component({
  selector: 'psa-group-node',
  imports: [NgDiagramGroupHighlightedDirective, NgDiagramNodeResizeAdornmentComponent, NgDiagramNodeSelectedDirective],
  templateUrl: './group-node.component.html',
  styleUrl: './group-node.component.scss',
})
export class GroupNodeComponent implements NgDiagramGroupNodeTemplate<NodeData> {
  readonly node = input.required<GroupNode<NodeData>>();

  protected readonly label = elementText(() => this.node().data.label);
}
