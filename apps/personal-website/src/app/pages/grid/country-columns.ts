import type { ColDef } from 'ag-grid-community';
import { Country } from './country';

/** Columns of the table with names and numbers in the given language. */
export function createColumns(lang: string, translate: (key: keyof Country) => string): ColDef<Country>[] {
  const missing = '–';
  const number = new Intl.NumberFormat(lang);

  // The smallest widths still show whole names of columns in every language
  const columns: (ColDef<Country> & { field: keyof Country })[] = [
    { field: 'name', minWidth: 93, flex: 2 },
    { field: 'capital', minWidth: 95, valueFormatter: ({ data }) => data?.capital ?? missing },
    { field: 'region', minWidth: 94 },
    {
      field: 'population',
      minWidth: 121,
      valueFormatter: ({ data }) => (data ? number.format(data.population) : missing),
    },
    {
      field: 'area',
      minWidth: 137,
      valueFormatter: ({ data }) => (data?.area ? `${number.format(data.area)} km²` : missing),
    },
    {
      field: 'languages',
      minWidth: 119,
      flex: 2,
      valueGetter: ({ data }) => data?.languages.map(({ name }) => name).join(', '),
    },
    { field: 'independent', minWidth: 134 },
  ];

  return columns.map((column) => ({ ...column, headerName: translate(column.field) }));
}
