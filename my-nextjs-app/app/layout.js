import Header from '../components/Header';
import Footer from '../components/Footer';
import Sidebar from '../components/Sidebar';

export const metadata = {
  title: 'My Next.js App',
  description: 'Demo Next.js + Tailwind CDN',
};

export default function RootLayout({ children }) {
  return (
    <html lang="vi">
      <head>
        {/* Gắn Tailwind CDN */}
        <script src="https://cdn.tailwindcss.com"></script>
      </head>
      <body className="bg-gray-50 text-gray-800">
        <Header />
        <div className="flex">
          <Sidebar />
          <main className="flex-1 p-6">{children}</main>
        </div>
        <Footer />
      </body>
    </html>
  );
}
