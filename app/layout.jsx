import './globals.css';

export const metadata = {
  title: 'StyleFit | The Rail',
  description: 'Explore the StyleFit evening and tailoring collection.',
};

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className="is-loading">
      <head>
        <link rel="preconnect" href="https://images.higgs.ai" crossOrigin="anonymous" />
      </head>
      <body>{children}</body>
    </html>
  );
}
