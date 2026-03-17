import type { Metadata, Viewport } from 'next';
import { DM_Serif_Display, DM_Sans } from 'next/font/google';
import './globals.css';

const dmSerifDisplay = DM_Serif_Display({
  weight: '400',
  subsets: ['latin'],
  variable: '--font-serif',
  display: 'swap',
});

const dmSans = DM_Sans({
  subsets: ['latin'],
  variable: '--font-sans',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Contracciones',
  description: 'Contador de contracciones para el trabajo de parto',
  manifest: '/manifest.json',
  applicationName: 'Contracciones',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'Contracciones',
  },
  icons: {
    apple: '/apple-touch-icon.png',
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  themeColor: '#FDF6F0',
};

// iOS splash screen definitions: [image width, image height, device-width CSS px, device-height CSS px, pixel ratio]
const iosSplashScreens: [number, number, number, number, number][] = [
  [750, 1334, 375, 667, 2],       // iPhone SE 2nd/3rd gen
  [828, 1792, 414, 896, 2],       // iPhone XR/11
  [1080, 2340, 360, 780, 3],      // iPhone 12 mini/13 mini
  [1125, 2436, 375, 812, 3],      // iPhone X/XS/11 Pro
  [1170, 2532, 390, 844, 3],      // iPhone 12/13/14
  [1179, 2556, 393, 852, 3],      // iPhone 14 Pro/15/16
  [1242, 2208, 414, 736, 3],      // iPhone 8 Plus
  [1242, 2688, 414, 896, 3],      // iPhone XS Max/11 Pro Max
  [1284, 2778, 428, 926, 3],      // iPhone 12-14 Pro Max
  [1290, 2796, 430, 932, 3],      // iPhone 15-16 Pro Max
  [1320, 2868, 440, 956, 3],      // iPhone 16 Pro Max
];

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es-AR">
      <head>
        {iosSplashScreens.map(([imgW, imgH, devW, devH, ratio]) => (
          <link
            key={`${imgW}x${imgH}`}
            rel="apple-touch-startup-image"
            href={`/splash-${imgW}x${imgH}.png`}
            media={`(device-width: ${devW}px) and (device-height: ${devH}px) and (-webkit-device-pixel-ratio: ${ratio}) and (orientation: portrait)`}
          />
        ))}
      </head>
      <body className={`${dmSerifDisplay.variable} ${dmSans.variable} antialiased`}>
        {children}
      </body>
    </html>
  );
}
