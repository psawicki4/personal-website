import { NgDiagramEdgeTemplateMap, NgDiagramNodeTemplateMap } from 'ng-diagram';
import { CustomEdgeComponent } from './custom-edge.component';
import { DecisionNodeComponent } from './decision-node.component';
import { GroupNodeComponent } from './group-node.component';
import { InOutNodeComponent } from './in-out-node.component';
import { NoteNodeComponent } from './note-node.component';
import { ProcessNodeComponent } from './process-node.component';

export const NODE_TEMPLATES = new NgDiagramNodeTemplateMap([
  ['process', ProcessNodeComponent],
  ['decision', DecisionNodeComponent],
  ['in-out', InOutNodeComponent],
  ['group', GroupNodeComponent],
  ['note', NoteNodeComponent],
]);

export const EDGE_TEMPLATES = new NgDiagramEdgeTemplateMap([['custom', CustomEdgeComponent]]);
