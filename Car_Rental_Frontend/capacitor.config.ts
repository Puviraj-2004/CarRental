import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.speedy.carrental',
  appName: process.env.NEXT_PUBLIC_COMPANY_NAME || 'Speedy',
  webDir: 'public',
};

export default config;
