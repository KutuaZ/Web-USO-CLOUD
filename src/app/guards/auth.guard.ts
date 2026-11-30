import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

export const authGuard: CanActivateFn = () => {
  const router = inject(Router);
  const username = localStorage.getItem('usoCloudUsername');

  if (!username) {
    return router.createUrlTree(['/login']);
  }

  return true;
};