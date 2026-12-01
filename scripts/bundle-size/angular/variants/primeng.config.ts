import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { providePrimeNG } from 'primeng/config';
import Aura from '@primeuix/themes/aura';
export const appConfig: ApplicationConfig = {
  providers: [provideBrowserGlobalErrorListeners(), providePrimeNG({ theme: { preset: Aura } })]
};
