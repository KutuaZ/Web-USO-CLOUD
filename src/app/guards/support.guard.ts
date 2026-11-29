import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

export const supportGuard: CanActivateFn = () => {
  const router = inject(Router);
  const username = localStorage.getItem('usoCloudUsername');
  const role = localStorage.getItem('usoCloudRole');

  if (!username) {
    return router.createUrlTree(['/login']);
  }

  return role === 'soporte' ? true : router.createUrlTree(['/']);
};
