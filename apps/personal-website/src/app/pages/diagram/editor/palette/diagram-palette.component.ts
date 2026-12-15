import { NgComponentOutlet } from '@angular/common';
import { Component, DOCUMENT, inject, Type } from '@angular/core';
import { TranslocoDirective } from '@jsverse/transloco';
import {
  NgDiagramModelService,
  NgDiagramPaletteItem,
  NgDiagramPaletteItemComponent,
  NgDiagramPaletteItemPreviewComponent,
  NgDiagramSelectionService,
  NgDiagramViewportService,
  Node,
} from 'ng-diagram';
import { NODE_TEMPLATES } from '../elements/element-templates';
import { PALETTE_ITEMS } from './palette-items';

/** Where added elements appear, in pixels from the top left corner of the visible part of the diagram. */
const MARGIN = { x: 48, y: 64 };

interface PaletteEntry {
  type: string;
  item: NgDiagramPaletteItem;
  /** What is shown next to the pointer while the element is dragged. */
  preview: { component: Type<unknown> | null; inputs: { node: Node } };
}

/** Elements that can be dragged to the diagram, or added to it with a click, a tap or a key. */
@Component({
  selector: 'psa-diagram-palette',
  imports: [NgComponentOutlet, NgDiagramPaletteItemComponent, NgDiagramPaletteItemPreviewComponent, TranslocoDirective],
  templateUrl: './diagram-palette.component.html',
  styleUrl: './diagram-palette.component.scss',
})
export class DiagramPaletteComponent {
  private readonly document = inject(DOCUMENT);
  private readonly modelService = inject(NgDiagramModelService);
  private readonly selectionService = inject(NgDiagramSelectionService);
  private readonly viewportService = inject(NgDiagramViewportService);

  protected readonly entries = PALETTE_ITEMS.map<PaletteEntry>((item) => ({
    type: item.type,
    // The library only passes the data on, so labels don't have to be strings
    item: item as NgDiagramPaletteItem,
    preview: {
      component: NODE_TEMPLATES.get(item.type) ?? null,
      inputs: { node: { ...item, id: item.type, position: { x: 0, y: 0 } } },
    },
  }));

  protected async add(item: NgDiagramPaletteItem) {
    const id = crypto.randomUUID();
    await this.modelService.addNodes([{ ...item, id, position: this.freePosition() }]);
    await this.selectionService.select([id]);
  }

  /** The library cancels `touchstart` to let people drag an element, so a tap doesn't end with a click. */
  protected async onTouchEnd({ changedTouches, currentTarget }: TouchEvent, item: NgDiagramPaletteItem) {
    const [touch] = changedTouches;
    const target = touch && this.document.elementFromPoint(touch.clientX, touch.clientY);
    if (target && (currentTarget as HTMLElement).contains(target)) {
      await this.add(item);
    }
  }

  /** Each element lands a bit lower than the previous one, so it doesn't hide it. */
  private freePosition() {
    const { x, y, scale } = this.viewportService.viewport();
    const position = { x: Math.round((MARGIN.x - x) / scale), y: Math.round((MARGIN.y - y) / scale) };
    const nodes = this.modelService.nodes();
    while (nodes.some((node) => node.position.x === position.x && node.position.y === position.y)) {
      position.x += 30;
      position.y += 30;
    }
    return position;
  }
}
