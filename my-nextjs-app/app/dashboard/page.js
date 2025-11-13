'use client';

import { useEffect, useState } from 'react';
import axios from 'axios';
import { useRouter } from 'next/navigation';

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [message, setMessage] = useState('Đang tải...');

  // Lấy token từ localStorage
  const accessToken =
    typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null;

  useEffect(() => {
    if (!accessToken) {
      router.push('/login');
      return;
    }

    // Gọi API lấy thông tin user
    const fetchProfile = async () => {
      try {
        const res = await axios.get('http://localhost:3000/auth/profile', {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        });

        setUser(res.data);
        setMessage('');
      } catch (error) {
        console.error('Lỗi tải thông tin user:', error);
        setMessage('Không thể tải thông tin người dùng. Vui lòng đăng nhập lại.');
        localStorage.removeItem('accessToken');
        router.push('/login');
      }
    };

    fetchProfile();
  }, []);

  const handleLogout = async () => {
    try {
      await axios.post(
        'http://localhost:3000/auth/logout',
        {},
        { headers: { Authorization: `Bearer ${accessToken}` } }
      );
    } catch (e) {
      console.error('Lỗi logout:', e);
    }

    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    router.push('/login');
  };

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col">
      {/* Header */}
      <header className="bg-white shadow-md py-4 px-6 flex justify-between items-center">
        <h1 className="text-xl font-bold text-gray-800">Bảng điều khiển</h1>
        <button
          onClick={handleLogout}
          className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg"
        >
          Đăng xuất
        </button>
      </header>

      {/* Nội dung */}
      <main className="flex-1 flex items-center justify-center">
        <div className="bg-white shadow-lg rounded-2xl p-8 w-full max-w-lg">
          {message && (
            <p className="text-center text-gray-500 mb-4">{message}</p>
          )}

          {user && (
            <div className="space-y-4 text-center">
              <h2 className="text-2xl font-semibold text-blue-600">
                Xin chào, {user.fullName} 👋
              </h2>
              <p className="text-gray-600">
                Email: <span className="font-medium">{user.email}</span>
              </p>
              <p className="text-gray-600">
                Vai trò: <span className="font-medium">{user.role}</span>
              </p>

              <div className="flex justify-center gap-4 mt-6">
                <button
                  onClick={() => router.push('/settings')}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2 rounded-lg"
                >
                  Cập nhật hồ sơ
                </button>

                {/* ✅ Nút chỉ hiển thị nếu là Admin */}
                {user.role === 'admin' && (
                  <button
                    onClick={() => router.push('/admin')}
                    className="bg-green-600 hover:bg-green-700 text-white px-5 py-2 rounded-lg"
                  >
                    Đến trang Admin
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-gray-200 text-center py-3 text-sm text-gray-600">
        © {new Date().getFullYear()} - Dashboard của bạn
      </footer>
    </div>
  );
}
