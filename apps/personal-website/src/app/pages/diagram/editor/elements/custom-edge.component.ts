import { Component, input } from '@angular/core';
import { Edge, NgDiagramBaseEdgeComponent, NgDiagramBaseEdgeLabelComponent, NgDiagramEdgeTemplate } from 'ng-diagram';
import { EdgeData } from '../diagram-element';
import { elementText } from '../element-text';

@Component({
  selector: 'psa-custom-edge',
  imports: [NgDiagramBaseEdgeComponent, NgDiagramBaseEdgeLabelComponent],
  templateUrl: './custom-edge.component.html',
  styleUrl: './custom-edge.component.scss',
})
export class CustomEdgeComponent implements NgDiagramEdgeTemplate<EdgeData> {
  readonly edge = input.required<Edge<EdgeData>>();

  protected readonly label = elementText(() => this.edge().data.label);
}
