'use client';
import Link from "next/link";
import { usePathname } from "next/navigation";

export default function Sidebar() {
  const pathname = usePathname();

  const menuItems = [
    { href: "/", label: "🏠 Trang chủ" },
    { href: "/dashboard", label: "📊 Bảng điều khiển" },
    { href: "/courses", label: "📚 Danh sách khóa học" },
    { href: "/my-courses", label: "🎓 Khóa học của tôi" }, // thêm cho Student
    { href: "/courses/create", label: "➕ Tạo khóa học" },
    { href: "/settings", label: "⚙️ Cài đặt" },
    { href: "/profile", label: "👤 Trang cá nhân" },
  ];

  const isActive = (href: string) => pathname === href || pathname.startsWith(href + "/");

  return (
    <aside className="bg-gray-100 border-r border-gray-300 w-64 min-h-screen p-5 hidden md:block">
      <h2 className="text-lg font-semibold mb-4">📋 Menu</h2>
      <nav className="flex flex-col gap-2">
        {menuItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={`p-2 rounded transition-colors ${
              isActive(item.href)
                ? "bg-blue-500 text-white"
                : "hover:bg-blue-100 text-gray-800"
            }`}
          >
            {item.label}
          </Link>
        ))}
      </nav>
    </aside>
  );
}
