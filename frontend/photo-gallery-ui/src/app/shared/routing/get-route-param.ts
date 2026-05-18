import { ActivatedRoute } from '@angular/router';
import { map, filter } from 'rxjs/operators';

export function getRouteParam(route: ActivatedRoute, key: string) {
  return route.paramMap.pipe(
    map((params) => params.get(key)),
    filter((value): value is string => value !== null && value !== ''),
  );
}
