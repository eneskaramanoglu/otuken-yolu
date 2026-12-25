import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.eneskaramanoglu.otukenyolu',
  appName: 'Ötüken Yolu',
  webDir: 'www',
  backgroundColor: '#092833',
  // Yerel dosyaları oyunun kendi HTTPS kökeninde sun. Yalnız API isteği ağa çıkar.
  server: { hostname: 'otuken-yolu.vercel.app', androidScheme: 'https', cleartext: false },
  plugins: { SystemBars: { style: 'DARK' } },
  android: { allowMixedContent: false, backgroundColor: '#092833' }
};
export default config;
