'use client';
import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import API from '../../../../lib/api';

export default function LessonsListPage() {
  const { id: courseId } = useParams();
  const [lessons, setLessons] = useState([]);

  useEffect(() => {
    const fetchLessons = async () => {
      try {
        const res = await API.get(`/courses/${courseId}/lessons`);
        setLessons(res.data);
      } catch (err) {
        console.error('Lỗi lấy danh sách bài học:', err);
      }
    };
    fetchLessons();
  }, [courseId]);

  return (
    <div className="p-6">
      <h2 className="text-2xl font-bold mb-4">Danh sách bài học</h2>
      <ul className="space-y-3">
        {lessons.map((lesson) => (
          <li key={lesson._id} className="border p-3 rounded bg-white">
            <a href={`/lessons/${lesson._id}`} className="text-blue-600 font-medium">
              {lesson.title}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
