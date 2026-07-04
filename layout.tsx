import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'نظام المقارنة المعيارية المؤسسي',
  description: 'منصة شاملة لإنشاء تقارير المقارنة المعيارية المؤسسية',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ar" dir="rtl">
      <body className="min-h-screen bg-gray-50">{children}</body>
    </html>
  );
}
