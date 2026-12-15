import { Component, computed, inject } from '@angular/core';
import { MatIcon } from '@angular/material/icon';
import { TranslocoDirective } from '@jsverse/transloco';
import { Edge, NgDiagramSelectionService, Node } from 'ng-diagram';
import { CardComponent } from 'personal-website-components';
import { EdgeData, NodeData } from '../diagram-element';
import { EdgeFormComponent } from './edge-form.component';
import { NodeFormComponent } from './node-form.component';

/** Shows the properties of the selected element, or a hint that something has to be selected. */
@Component({
  selector: 'psa-diagram-properties',
  imports: [CardComponent, EdgeFormComponent, MatIcon, NodeFormComponent, TranslocoDirective],
  templateUrl: './diagram-properties.component.html',
  styleUrl: './diagram-properties.component.scss',
})
export class DiagramPropertiesComponent {
  private readonly selection = inject(NgDiagramSelectionService).selection;

  // Elements come only from the sample and the palette, so it's known what data they have
  protected readonly nodes = computed(() => this.selection().nodes as Node<NodeData>[]);
  protected readonly edges = computed(() => this.selection().edges as Edge<EdgeData>[]);
}
