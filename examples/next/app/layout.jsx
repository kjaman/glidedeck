import 'glidedeck/css';

export const metadata = { title: 'GlideDeck in Next.js' };

export default function Layout({ children }) {
  return (
    <html lang="en">
      <head><style>{`body { margin: 0; min-height: 100vh; display: grid; align-items: center; font-family: system-ui, sans-serif; background: #e5e8d6; }`}</style></head>
      <body>{children}</body>
    </html>
  );
}
