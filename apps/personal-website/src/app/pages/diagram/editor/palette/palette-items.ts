import { NgDiagramPaletteItem } from 'ng-diagram';
import { NodeData } from '../diagram-element';

/** Elements to put on the diagram, named in the translations under `DIAGRAM.palette`. */
export const PALETTE_ITEMS: (NgDiagramPaletteItem<NodeData> & { type: string })[] = [
  {
    type: 'process',
    data: { label: { key: 'DIAGRAM.palette.process' }, color: '#27282b' },
    size: { width: 150, height: 55 },
    autoSize: false,
  },
  {
    type: 'decision',
    data: { label: { key: 'DIAGRAM.palette.decision' }, color: '#27282b' },
    size: { width: 100, height: 100 },
    autoSize: false,
    rotatable: false,
  },
  {
    type: 'in-out',
    data: { label: { key: 'DIAGRAM.palette.in-out' }, color: '#852323' },
    size: { width: 32, height: 32 },
    autoSize: false,
    resizable: false,
    rotatable: false,
  },
  {
    type: 'group',
    isGroup: true,
    data: { label: { key: 'DIAGRAM.palette.group' }, color: '#27282b' },
    size: { width: 150, height: 150 },
    autoSize: false,
    rotatable: false,
  },
  {
    type: 'note',
    data: { label: { key: 'DIAGRAM.palette.note' }, note: { key: 'DIAGRAM.palette.note-text' } },
    size: { width: 150, height: 93 },
    autoSize: false,
  },
];
