import { Component } from '@angular/core';
import { TranslocoDirective } from '@jsverse/transloco';
import { CardComponent, LandscapeOnlyComponent, SpinnerComponent } from 'personal-website-components';
import { DiagramEditorComponent } from './editor/diagram-editor.component';

@Component({
  selector: 'psa-diagram',
  imports: [CardComponent, DiagramEditorComponent, LandscapeOnlyComponent, SpinnerComponent, TranslocoDirective],
  templateUrl: './diagram.component.html',
})
export class DiagramComponent {}
