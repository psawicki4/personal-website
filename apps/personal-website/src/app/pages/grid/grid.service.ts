import { inject, Service } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Country } from './country.type';

@Service()
export class GridService {
  httpClient = inject(HttpClient);

  getCountries(): Observable<Country[]> {
    return this.httpClient.get<Country[]>(
      'https://countries.dev/countries?fields=name,capital,population,region,area,independent,languages'
    );
  }
}
