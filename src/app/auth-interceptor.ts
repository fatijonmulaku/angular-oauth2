import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Auth } from './auth';
import { apiUrl } from './auth.config';

/** Adds the access token to calls to our API, and to no other server. */
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(Auth);
  if (!req.url.startsWith(apiUrl) || !auth.isLoggedIn()) {
    return next(req);
  }
  return next(req.clone({ setHeaders: { Authorization: `Bearer ${auth.accessToken()}` } }));
};
