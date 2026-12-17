import './global.css';
import { Metadata } from 'next';
import { Auth0Provider } from '@auth0/nextjs-auth0';
import localFont from 'next/font/local';
import { auth0 } from '@/lib/auth0';

const title = 'Awards Night – Social prediction for the Academy Awards';
export const metadata: Metadata = {
  title: process.env.NODE_ENV !== 'production' ? `DEV: ${title}` : title
};

const inter = localFont({
  src: [
    { path: './fonts/Inter.woff2', weight: '300', style: 'normal' },
    { path: './fonts/Inter.woff2', weight: '500', style: 'normal' },
    { path: './fonts/Inter.woff2', weight: '700', style: 'normal' }
  ],
  variable: '--next-font-inter'
});
const nomineeSerif = localFont({
  src: './fonts/NomineeSerif-Italic.woff2',
  weight: '400',
  style: 'italic',
  variable: '--next-font-nominee-serif',
  adjustFontFallback: 'Times New Roman'
});
const bebasNeue = localFont({
  src: './fonts/BebasNeue-Regular.woff2',
  weight: '400',
  style: 'normal',
  variable: '--next-font-bebas-neue'
});
const cormorantGaramond = localFont({
  src: './fonts/CormorantGaramond-Italic.woff2',
  weight: '400',
  style: 'italic',
  variable: '--next-font-cormorant-garamond',
  adjustFontFallback: 'Times New Roman'
});

export default async function RootLayout({
  children
}: {
  children: React.ReactNode;
}) {
  const session = await auth0.getSession();

  return (
    <html
      lang="en"
      className={`dark ${inter.variable} ${nomineeSerif.variable} ${bebasNeue.variable} ${cormorantGaramond.variable}`}
    >
      <head>
        <meta
          name="viewport"
          content="minimum-scale=1, initial-scale=1, width=device-width, shrink-to-fit=no"
        />
        <meta charSet="utf-8" />
        <link
          rel="apple-touch-icon"
          sizes="180x180"
          href="/apple-touch-icon.png"
        />
        <link
          rel="icon"
          type="image/png"
          sizes="32x32"
          href="/favicon-32x32.png"
        />
        <link
          rel="icon"
          type="image/png"
          sizes="16x16"
          href="/favicon-16x16.png"
        />
        <link rel="manifest" href="/site.webmanifest" />
        <link rel="mask-icon" href="/safari-pinned-tab.svg" color="#bba267" />
        <meta name="msapplication-TileColor" content="#bba267" />
        <meta name="theme-color" content="#bba267" />
      </head>
      <body className="dark">
        <Auth0Provider user={session?.user}>{children}</Auth0Provider>
      </body>
    </html>
  );
}
