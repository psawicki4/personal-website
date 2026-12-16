import { computed, signal } from '@angular/core';
import {
  Edge,
  NgDiagramModelService,
  NgDiagramNodeService,
  NgDiagramSelectionService,
  NgDiagramViewportService,
  Node,
  Point,
} from 'ng-diagram';
import { EdgeData, NodeData } from '../diagram-element';

/** A diagram kept in memory, because the services of the library work only with one that is on the screen. */
export class FakeDiagram {
  readonly nodes = signal<Node<NodeData>[]>([]);
  readonly edges = signal<Edge<EdgeData>[]>([]);
  readonly viewport = signal({ x: 0, y: 0, scale: 1 });
  readonly scale = computed(() => this.viewport().scale);
  readonly selection = computed(() => ({
    nodes: this.nodes().filter(({ selected }) => selected),
    edges: this.edges().filter(({ selected }) => selected),
  }));

  select(ids: string[]) {
    this.nodes.update((nodes) => nodes.map((node) => ({ ...node, selected: ids.includes(node.id) })));
    this.edges.update((edges) => edges.map((edge) => ({ ...edge, selected: ids.includes(edge.id) })));
    return Promise.resolve();
  }

  addNodes(added: Node<NodeData>[]) {
    this.nodes.update((nodes) => [...nodes, ...added]);
    return Promise.resolve();
  }

  getChildrenNested(groupId: string) {
    return this.nodes().filter((node) => node.groupId === groupId);
  }

  moveNodesBy(moved: Node[], { x, y }: Point) {
    const ids = new Set(moved.map(({ id }) => id));
    this.nodes.update((nodes) =>
      nodes.map(({ position, ...node }) => ({
        ...node,
        position: ids.has(node.id) ? { x: position.x + x, y: position.y + y } : position,
      }))
    );
    return Promise.resolve();
  }

  updateNodeData(id: string, data: NodeData) {
    this.nodes.update((nodes) => nodes.map((node) => (node.id === id ? { ...node, data } : node)));
    return Promise.resolve();
  }

  updateEdgeData(id: string, data: EdgeData) {
    this.edges.update((edges) => edges.map((edge) => (edge.id === id ? { ...edge, data } : edge)));
    return Promise.resolve();
  }
}

export function provideFakeDiagram() {
  return [
    FakeDiagram,
    { provide: NgDiagramModelService, useExisting: FakeDiagram },
    { provide: NgDiagramNodeService, useExisting: FakeDiagram },
    { provide: NgDiagramSelectionService, useExisting: FakeDiagram },
    { provide: NgDiagramViewportService, useExisting: FakeDiagram },
  ];
}
