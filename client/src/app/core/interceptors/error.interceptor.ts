import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { BehaviorSubject, catchError, filter, switchMap, take, throwError } from 'rxjs';
import { AuthService } from '../services/auth.service';

let isRefreshing = false;
const refreshSubject$ = new BehaviorSubject<string | null>(null);

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const authService = inject(AuthService);

  return next(req).pipe(
    catchError(err => {
      const is401 = err instanceof HttpErrorResponse && err.status === 401;
      const isAuthRoute = req.url.includes('/auth/refresh') || req.url.includes('/auth/login');

      if (!is401 || isAuthRoute) return throwError(() => err);

      if (!isRefreshing) {
        isRefreshing = true;
        refreshSubject$.next(null);

        return authService.refresh().pipe(
          switchMap(res => {
            isRefreshing = false;
            refreshSubject$.next(res.accessToken);
            return next(req.clone({
              setHeaders: { Authorization: `Bearer ${res.accessToken}` }
            }));
          }),
          catchError(e => {
            isRefreshing = false;
            authService.logout();
            return throwError(() => e);
          })
        );
      }

      return refreshSubject$.pipe(
        filter(token => token !== null),
        take(1),
        switchMap(token => next(req.clone({
          setHeaders: { Authorization: `Bearer ${token}` }
        })))
      );
    })
  );
};
