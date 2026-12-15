import { Edge, Node } from 'ng-diagram';
import { DEFAULT_EDGE, EdgeData, ElementText, NodeData } from './diagram-element';

const text = (name: string): ElementText => ({ key: `DIAGRAM.sample.${name}` });

/** A complaint on its way from the submission to the final decision. */
export const SAMPLE_NODES: Node<NodeData>[] = [
  {
    id: 'start',
    type: 'in-out',
    position: { x: 200, y: 430 },
    data: { label: text('start'), color: '#1a3d8a' },
  },
  {
    id: 'verification',
    type: 'process',
    position: { x: 300, y: 530 },
    data: { label: text('verification'), color: '#27282b' },
  },
  {
    id: 'is-valid',
    type: 'decision',
    position: { x: 600, y: 375 },
    data: { label: text('is-valid'), color: '#a65100' },
  },
  {
    id: 'rejection',
    type: 'process',
    position: { x: 870, y: 550 },
    data: { label: text('rejection'), color: '#852323' },
  },
  {
    id: 'analysis',
    type: 'group',
    isGroup: true,
    position: { x: 850, y: 300 },
    size: { width: 250, height: 180 },
    autoSize: false,
    data: { label: text('analysis'), color: '#27282b' },
  },
  {
    id: 'expert-opinion',
    type: 'process',
    position: { x: 870, y: 360 },
    groupId: 'analysis',
    data: { label: text('expert-opinion'), color: '#691e6b' },
  },
  {
    id: 'note',
    type: 'note',
    position: { x: 450, y: 220 },
    size: { width: 275, height: 115 },
    autoSize: false,
    data: { label: text('note'), note: text('note-text') },
  },
  {
    id: 'final-decision',
    type: 'in-out',
    position: { x: 1300, y: 450 },
    data: { label: text('final-decision'), color: '#0f6135' },
  },
];

export const SAMPLE_EDGES: Edge<EdgeData>[] = [
  createEdge('start', 'verification', { label: text('submitted') }),
  createEdge('verification', 'is-valid', { label: text('checked') }),
  createEdge('is-valid', 'expert-opinion', { label: text('yes'), color: '#2ecc71' }),
  createEdge('is-valid', 'rejection', { label: text('no'), color: '#e74c3c', dashArray: '5 5' }, 'port-bottom'),
  createEdge('expert-opinion', 'final-decision', { label: text('completed'), color: '#2ecc71', width: 3 }),
  createEdge('rejection', 'final-decision', { label: text('closed') }),
];

function createEdge(
  source: string,
  target: string,
  data: Partial<EdgeData>,
  sourcePort = 'port-right'
): Edge<EdgeData> {
  return {
    ...DEFAULT_EDGE,
    id: `${source}-${target}`,
    source,
    sourcePort,
    target,
    targetPort: 'port-left',
    data: { ...DEFAULT_EDGE.data, ...data },
  };
}
