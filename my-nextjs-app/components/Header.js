"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import axios from "axios";

export default function Header() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  useEffect(() => {
    // Kiểm tra token trong localStorage
    const token = localStorage.getItem("accessToken");
    setIsLoggedIn(!!token);
  }, []);

  // Hàm đăng xuất
  const handleLogout = async () => {
    const token = localStorage.getItem("accessToken");
    if (!token) return;

    try {
      await axios.post(
        "http://localhost:3000/auth/logout",
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      // Xóa token
      localStorage.removeItem("accessToken");
      localStorage.removeItem("refreshToken");
      setIsLoggedIn(false);

      // Chuyển hướng về login
      window.location.href = "/login";
    } catch (error) {
      console.error("Lỗi khi đăng xuất:", error);
      alert("Không thể đăng xuất. Vui lòng thử lại.");
    }
  };

  return (
    <header className="bg-blue-600 text-white shadow-md sticky top-0 z-50">
      <div className="max-w-6xl mx-auto flex items-center justify-between p-4">
        <h1 className="text-2xl font-bold">
          <Link href="/">🌐 My Next.js App</Link>
        </h1>

        <nav className="flex gap-6 items-center">
          <Link href="/" className="hover:text-gray-200 transition-colors">
            Trang chủ
          </Link>

          {isLoggedIn ? (
            <>
              <Link
                href="/profile"
                className="hover:text-gray-200 transition-colors"
              >
                Cá nhân
              </Link>
              <button
                onClick={handleLogout}
                className="bg-red-500 px-3 py-1 rounded hover:bg-red-600 transition"
              >
                Đăng xuất
              </button>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="hover:text-gray-200 transition-colors"
              >
                Đăng nhập
              </Link>
              <Link
                href="/register"
                className="hover:text-gray-200 transition-colors"
              >
                Đăng ký
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
