import { Service } from '@angular/core';
import { mediaQuery } from './media-query';

@Service()
export class PortraitService {
  readonly portrait = mediaQuery('(orientation: portrait)');
}
