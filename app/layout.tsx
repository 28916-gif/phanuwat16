import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'ร้าน Phanuwat ขายน้ำ | ระบบ POS หน้าร้าน (Vercel + Supabase)',
  description: 'ระบบ Point of Sale (POS) สำหรับร้าน Phanuwat ขายน้ำ ชา กาแฟ นมสด โซดา ครบวงจร พร้อมเชื่อมต่อ Supabase',
  keywords: ['POS', 'ร้าน Phanuwat', 'ขายน้ำ', 'ชาไทย', 'ชาเขียว', 'กาแฟ', 'Supabase', 'Next.js', 'Vercel'],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="th" className="dark">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Prompt:wght@300;400;500;600;700;800&display=swap" rel="stylesheet" />
      </head>
      <body className="bg-slate-950 text-slate-100 min-h-screen font-sans antialiased selection:bg-orange-500 selection:text-slate-950">
        {children}
      </body>
    </html>
  );
}
