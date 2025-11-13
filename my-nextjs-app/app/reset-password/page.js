'use client';

import { useState } from 'react';
import axios from 'axios';

export default function ResetPasswordPage() {
  const [token, setToken] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const res = await axios.post('http://localhost:3000/auth/reset-password', {
        token,
        password,
      });

      setMessage('Đặt lại mật khẩu thành công ✅. Hãy đăng nhập lại.');
    } catch (err) {
      console.error(err);
      setMessage('Token không hợp lệ hoặc đã hết hạn ❌');
    }
  };

  return (
    <div className="flex justify-center items-center min-h-screen bg-gray-100">
      <form onSubmit={handleSubmit} className="bg-white p-8 rounded-xl shadow-lg w-96">
        <h1 className="text-2xl font-bold mb-4 text-center">Đặt lại mật khẩu</h1>

        <input
          type="text"
          placeholder="Nhập token từ console server"
          className="w-full border border-gray-300 p-3 rounded-lg mb-4"
          value={token}
          onChange={(e) => setToken(e.target.value)}
          required
        />

        <input
          type="password"
          placeholder="Nhập mật khẩu mới"
          className="w-full border border-gray-300 p-3 rounded-lg mb-4"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />

        <button
          type="submit"
          className="w-full bg-green-600 text-white p-3 rounded-lg hover:bg-green-700"
        >
          Cập nhật mật khẩu
        </button>

        {message && <p className="text-center mt-4 text-gray-600">{message}</p>}
      </form>
    </div>
  );
}
