import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { Auth } from './auth';

/** Improves navigation only. The real protection is the API checking the access token. */
export const authGuard: CanActivateFn = () =>
  inject(Auth).isLoggedIn() || inject(Router).createUrlTree(['/']);
