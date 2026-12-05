import './globals.css';

export const metadata = {
  title: 'My Village — A little world of rural Bangladesh',
  description: 'A living digital landscape inspired by ordinary rural Bangladesh.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
