import { Component, inject, ViewEncapsulation } from '@angular/core';
import { TranslocoDirective } from '@jsverse/transloco';
import {
  Edge,
  initializeModel,
  NgDiagramBackgroundComponent,
  NgDiagramComponent,
  NgDiagramConfig,
  NgDiagramViewportService,
  provideNgDiagram,
  SelectionGestureEndedEvent,
} from 'ng-diagram';
import { DEFAULT_EDGE } from './diagram-element';
import { EDGE_TEMPLATES, NODE_TEMPLATES } from './elements/element-templates';
import { DiagramPaletteComponent } from './palette/diagram-palette.component';
import { DiagramPropertiesComponent } from './properties/diagram-properties.component';
import { SAMPLE_EDGES, SAMPLE_NODES } from './sample-diagram';

const MARGIN = 16;
/** The width of the panel with properties and its margins, in pixels. */
const PANEL_WIDTH = 288 + 2 * MARGIN;

/** It brings ngDiagram and its styles along, so use it only in `@defer` blocks. */
@Component({
  selector: 'psa-diagram-editor',
  imports: [
    DiagramPaletteComponent,
    DiagramPropertiesComponent,
    NgDiagramBackgroundComponent,
    NgDiagramComponent,
    TranslocoDirective,
  ],
  providers: [provideNgDiagram()],
  templateUrl: './diagram-editor.component.html',
  styleUrl: './diagram-editor.component.scss',
  // Styles of the library have to reach the elements that it creates
  encapsulation: ViewEncapsulation.None,
  host: { class: 'flex flex-col gap-4' },
})
export class DiagramEditorComponent {
  private readonly viewportService = inject(NgDiagramViewportService);

  protected readonly nodeTemplates = NODE_TEMPLATES;
  protected readonly edgeTemplates = EDGE_TEMPLATES;
  protected readonly model = initializeModel({ nodes: SAMPLE_NODES, edges: SAMPLE_EDGES });
  protected readonly config: NgDiagramConfig = {
    hideWatermark: true,
    linking: { finalEdgeDataBuilder: (edge: Edge) => ({ ...edge, ...DEFAULT_EDGE }) },
    // Labels of the first and the last element stick out of them, and the hint needs some space above
    zoom: { step: 0.1, zoomToFit: { onInit: true, padding: [48, 48, 24] } },
  };

  /** The panel opens over the right side of the diagram, so the selected element could end up under it. */
  protected async uncoverSelection({ nodes, edges }: SelectionGestureEndedEvent) {
    const points = [
      ...nodes.flatMap(({ position, size }) => [position.x, position.x + (size?.width ?? 0)]),
      ...edges.flatMap((edge) => edge.points?.map((point) => point.x) ?? []),
    ];
    const { x, scale, width = 0 } = this.viewportService.viewport();
    const left = x + Math.min(...points) * scale;
    const right = x + Math.max(...points) * scale;
    const distance = Math.min(right - (width - PANEL_WIDTH), left - MARGIN);

    if (nodes.length + edges.length === 1 && distance > 0) {
      await this.viewportService.moveViewportBy(-distance, 0);
    }
  }
}
