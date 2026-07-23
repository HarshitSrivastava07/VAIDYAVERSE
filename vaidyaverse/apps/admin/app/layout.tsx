import type { Metadata } from 'next';
import './globals.css';
import { Toaster } from 'react-hot-toast';

export const metadata: Metadata = {
  title: 'VaidyaVerse Admin - Super Admin Dashboard',
  description: 'Secure admin dashboard for VaidyaVerse platform management',
  robots: 'noindex, nofollow', // Admin dashboard must not be indexed
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="bg-[#050D1A] text-white antialiased">
        <Toaster
          position="top-right"
          toastOptions={{
            style: {
              background: '#0A1628',
              color: '#fff',
              border: '1px solid rgba(255,255,255,0.1)',
              borderRadius: '12px',
            },
            success: { iconTheme: { primary: '#0FFCBE', secondary: '#050D1A' } },
            error: { iconTheme: { primary: '#FF5252', secondary: '#050D1A' } },
          }}
        />
        {children}
      </body>
    </html>
  );
}
