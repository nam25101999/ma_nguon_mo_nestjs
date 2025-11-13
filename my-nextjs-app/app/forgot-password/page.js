'use client';

import { useState } from 'react';
import axios from 'axios';
import { useRouter } from 'next/navigation';

export default function ForgotPasswordPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('');

    try {
      // Gửi yêu cầu tới backend NestJS
      await axios.post('http://localhost:3000/auth/forgot-password', { email });

      // Hiển thị thông báo cho người dùng
      setMessage('✅ Yêu cầu đặt lại mật khẩu đã được gửi. Kiểm tra console của server 🔍');

      // Sau 2 giây, chuyển hướng đến trang đặt lại mật khẩu
      setTimeout(() => {
        router.push('/reset-password');
      }, 2000);
    } catch (err) {
      console.error('Lỗi yêu cầu đặt lại mật khẩu:', err);
      setMessage('❌ Không thể gửi yêu cầu đặt lại mật khẩu');
    }
  };

  return (
    <div className="flex justify-center items-center min-h-screen bg-gray-100">
      <form
        onSubmit={handleSubmit}
        className="bg-white p-8 rounded-xl shadow-lg w-96"
      >
        <h1 className="text-2xl font-bold mb-4 text-center text-gray-800">
          Quên Mật khẩu
        </h1>
        <input
          type="email"
          placeholder="Nhập email của bạn"
          className="w-full border border-gray-300 p-3 rounded-lg mb-4 focus:ring-2 focus:ring-blue-500"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <button
          type="submit"
          className="w-full bg-blue-600 text-white p-3 rounded-lg hover:bg-blue-700 transition duration-200"
        >
          Gửi yêu cầu
        </button>
        {message && (
          <p className="text-center mt-4 text-gray-700 text-sm">{message}</p>
        )}
      </form>
    </div>
  );
}
