/** A text typed by the user, or the key of a default one, which follows the language of the page. */
export type ElementText = string | { key: string };

export interface NodeData {
  label: ElementText;
  /** Notes don't have it, they are always yellow. */
  color?: string;
  /** Only notes have it. */
  note?: ElementText;
}

export interface EdgeData {
  label: ElementText;
  color: string;
  width: number;
  /** Lengths of dashes and gaps as in SVG, empty for a solid line. */
  dashArray: string;
}

/** What every new edge starts with. */
export const DEFAULT_EDGE = {
  type: 'custom',
  targetArrowhead: 'ng-diagram-arrow',
  data: { label: '', color: '#3498db', width: 2, dashArray: '' } satisfies EdgeData,
};
