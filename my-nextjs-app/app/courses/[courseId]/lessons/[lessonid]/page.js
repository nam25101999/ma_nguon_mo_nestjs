'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import API from '../../../../../lib/api';

export default function LessonDetailPage() {
  const { courseId, lessonId } = useParams(); // ✅ đúng tên slug trong thư mục
  const [lesson, setLesson] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchLesson = async () => {
      try {
        const res = await API.get(`/courses/${courseId}/lessons/${lessonId}`);
        setLesson(res.data);
      } catch (err) {
        console.error('Lỗi khi tải bài học:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchLesson();
  }, [courseId, lessonId]);

  if (loading) return <div className="p-6">Đang tải...</div>;
  if (!lesson) return <div className="p-6">Không tìm thấy bài học.</div>;

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">{lesson.title}</h1>
      <p className="text-gray-700">{lesson.content}</p>
    </div>
  );
}
