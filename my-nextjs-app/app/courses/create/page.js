'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import API from '../../../lib/api';

export default function CreateCoursePage() {
  const router = useRouter();
  const [form, setForm] = useState({
    title: '',
    description: '',
    category: '',
    imageUrl: '',
    price: 0,
  });
  const [message, setMessage] = useState('');

  // 🧩 Cập nhật state khi người dùng nhập dữ liệu
  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm({
      ...form,
      [name]: name === 'price' ? parseFloat(value) || 0 : value,
    });
  };

  // 🧩 Gửi request tạo khóa học
  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('');
    try {
      const res = await API.post('/courses', form);
      const course = res.data;
      setMessage('✅ Tạo khóa học thành công!');
      // lưu tạm ID khóa học vừa tạo để test
      localStorage.setItem('lastCourseId', course._id || course.id);
      // điều hướng tới trang chi tiết
      router.push(`/courses/${course._id || course.id}`);
    } catch (err) {
      console.error('❌ Lỗi tạo course', err);
      setMessage(err.response?.data?.message || 'Tạo khóa học thất bại!');
    }
  };

  return (
    <div className="min-h-screen p-6 bg-gray-50 flex items-center justify-center">
      <form
        className="bg-white p-6 rounded-2xl shadow-md w-full max-w-lg"
        onSubmit={handleSubmit}
      >
        <h2 className="text-2xl font-bold mb-4 text-gray-800">
          🎓 Tạo Khóa học mới
        </h2>

        <label className="block mb-2 text-gray-700 font-medium">Tiêu đề</label>
        <input
          name="title"
          placeholder="Nhập tiêu đề khóa học"
          value={form.title}
          onChange={handleChange}
          className="w-full mb-3 p-2 border rounded"
          required
        />

        <label className="block mb-2 text-gray-700 font-medium">Danh mục</label>
        <input
          name="category"
          placeholder="Nhập danh mục"
          value={form.category}
          onChange={handleChange}
          className="w-full mb-3 p-2 border rounded"
          required
        />

        <label className="block mb-2 text-gray-700 font-medium">Giá (VNĐ)</label>
        <input
          type="number"
          name="price"
          placeholder="Nhập giá khóa học"
          value={form.price}
          onChange={handleChange}
          className="w-full mb-3 p-2 border rounded"
          min="0"
          required
        />

        <label className="block mb-2 text-gray-700 font-medium">Ảnh bìa</label>
        <input
          name="imageUrl"
          placeholder="Nhập URL ảnh"
          value={form.imageUrl}
          onChange={handleChange}
          className="w-full mb-3 p-2 border rounded"
        />

        <label className="block mb-2 text-gray-700 font-medium">Mô tả</label>
        <textarea
          name="description"
          placeholder="Nhập mô tả chi tiết khóa học"
          value={form.description}
          onChange={handleChange}
          className="w-full mb-4 p-2 border rounded"
          rows="5"
          required
        />

        <button
          type="submit"
          className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition"
        >
          ➕ Tạo khóa học
        </button>

        {message && (
          <p className="mt-3 text-sm text-gray-700 text-center">{message}</p>
        )}
      </form>
    </div>
  );
}
