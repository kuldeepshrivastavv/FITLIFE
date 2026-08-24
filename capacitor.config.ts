import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.fitlife.app',
  appName: 'FitLife',
  webDir: 'dist',
  plugins: {
    GoogleAuth: {
      scopes: ['profile', 'email'],
      serverClientId: '385981522907-cik3l0ic8hrdpe7io0nfn2vokbbsgbge.apps.googleusercontent.com',
      forceCodeForRefreshToken: true
    }
  }
};

export default config;
