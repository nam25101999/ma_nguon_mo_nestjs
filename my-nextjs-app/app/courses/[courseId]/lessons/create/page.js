'use client';

import { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import API from '../../../../../lib/api';

export default function CreateLessonPage() {
  const { courseId } = useParams();
  const router = useRouter();

  const [form, setForm] = useState({
    title: '',
    content: '',
    videoUrl: '',
    question: '',
    options: '',
    correctAnswer: '',
  });
  const [message, setMessage] = useState('');

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('');
    try {
      const body = {
        title: form.title,
        content: form.content,
        videoUrl: form.videoUrl,
        quiz: [
          {
            question: form.question,
            options: form.options.split(',').map((o) => o.trim()),
            correctAnswer: form.correctAnswer,
          },
        ],
      };

      const res = await API.post(`/courses/${courseId}/lessons`, body);
      setMessage('✅ Tạo bài học thành công!');
      // quay lại danh sách bài học
      router.push(`/courses/${courseId}/lessons`);
    } catch (err) {
      console.error('Lỗi tạo bài học:', err);
      setMessage(err.response?.data?.message || '❌ Tạo thất bại');
    }
  };

  return (
    <div className="min-h-screen p-6 bg-gray-50 flex items-center justify-center">
      <form
        onSubmit={handleSubmit}
        className="bg-white p-6 rounded shadow-md w-full max-w-2xl"
      >
        <h2 className="text-xl font-bold mb-4">Thêm Bài học mới</h2>

        <input
          name="title"
          placeholder="Tiêu đề bài học"
          value={form.title}
          onChange={handleChange}
          className="w-full mb-3 p-2 border rounded"
          required
        />

        <textarea
          name="content"
          placeholder="Nội dung"
          value={form.content}
          onChange={handleChange}
          rows="5"
          className="w-full mb-3 p-2 border rounded"
          required
        />

        <input
          name="videoUrl"
          placeholder="Video URL"
          value={form.videoUrl}
          onChange={handleChange}
          className="w-full mb-3 p-2 border rounded"
        />

        <h3 className="font-semibold mb-2">Câu hỏi trắc nghiệm (Quiz)</h3>
        <input
          name="question"
          placeholder="Câu hỏi"
          value={form.question}
          onChange={handleChange}
          className="w-full mb-3 p-2 border rounded"
        />

        <input
          name="options"
          placeholder="Các lựa chọn, cách nhau bằng dấu phẩy"
          value={form.options}
          onChange={handleChange}
          className="w-full mb-3 p-2 border rounded"
        />

        <input
          name="correctAnswer"
          placeholder="Đáp án đúng"
          value={form.correctAnswer}
          onChange={handleChange}
          className="w-full mb-3 p-2 border rounded"
        />

        <button
          type="submit"
          className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
        >
          ➕ Tạo bài học
        </button>

        {message && <p className="mt-4 text-sm text-gray-700">{message}</p>}
      </form>
    </div>
  );
}
