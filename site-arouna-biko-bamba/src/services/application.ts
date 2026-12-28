import { initializeApp } from 'firebase/app';
import { initializeAppCheck, ReCaptchaEnterpriseProvider } from 'firebase/app-check';
import { cleRecaptcha, configFirebase } from './config';

export const application = initializeApp(configFirebase);
if (cleRecaptcha) {
  initializeAppCheck(application, { provider: new ReCaptchaEnterpriseProvider(cleRecaptcha), isTokenAutoRefreshEnabled: true });
}
