'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import API from '../../../lib/api';
import { fetchProfile } from '../../../lib/auth';

export default function CourseDetailPage() {
  const router = useRouter();
  const params = useParams();
  const courseId = params.courseId; // ✅ đổi từ id -> courseId

  const [course, setCourse] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editTitle, setEditTitle] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      try {
        const [resCourse, prof] = await Promise.all([
          API.get(`/courses/${courseId}`),
          fetchProfile(),
        ]);
        setCourse(resCourse.data);
        setProfile(prof);
        setEditTitle(resCourse.data.title || '');
      } catch (err) {
        console.error('❌ Lỗi load course:', err);
        setMessage('Không thể tải khóa học.');
      } finally {
        setLoading(false);
      }
    };

    if (courseId) loadData();
  }, [courseId]);

  if (loading) return <div className="p-6">Đang tải...</div>;
  if (!course) return <div className="p-6">Không tìm thấy khóa học.</div>;

  const isOwner =
    profile &&
    (profile._id === course.instructorId || profile.id === course.instructorId);
  const isAdmin =
    profile && profile.role && profile.role.toLowerCase() === 'admin';
  const canEditOrDelete = isOwner || isAdmin;

  const handlePatch = async () => {
    setMessage('');
    try {
      const res = await API.patch(`/courses/${courseId}`, { title: editTitle });
      setCourse(res.data);
      setMessage('✅ Cập nhật thành công!');
    } catch (err) {
      console.error('Lỗi cập nhật:', err);
      setMessage(err.response?.data?.message || '❌ Cập nhật thất bại.');
    }
  };

  const handleDelete = async () => {
    if (!confirm('Bạn có chắc chắn muốn xóa khóa học này?')) return;
    try {
      await API.delete(`/courses/${courseId}`);
      setMessage('🗑️ Xóa thành công.');
      router.push('/courses');
    } catch (err) {
      console.error('Lỗi xóa:', err);
      setMessage(err.response?.data?.message || '❌ Xóa thất bại.');
    }
  };

  return (
    <div className="min-h-screen p-6 bg-gray-50">
      <div className="max-w-4xl mx-auto bg-white p-6 rounded shadow">
        <h1 className="text-2xl font-bold mb-2">{course.title}</h1>
        <p className="text-sm text-gray-500 mb-2">Thể loại: {course.category}</p>
        <p className="text-gray-700 mb-4">{course.description}</p>
        <img
          src={course.imageUrl || '/placeholder.png'}
          alt={course.title}
          className="w-full max-h-64 object-cover mb-4 rounded"
        />
        <p className="text-xs text-gray-500">
          Instructor: {course.instructor?.fullName || "—"}
        </p>

        {profile ? (
          <p className="text-sm text-gray-600 mt-2">
            Bạn: <b>{profile.fullName}</b> • Vai trò: {profile.role}
          </p>
        ) : (
          <p className="text-sm text-gray-600 mt-2">
            Không có profile (chưa đăng nhập)
          </p>
        )}

        {canEditOrDelete ? (
          <div className="mt-6 border-t pt-4">
            <h3 className="font-semibold mb-2">✏️ Cập nhật khóa học</h3>
            <input
              value={editTitle}
              onChange={(e) => setEditTitle(e.target.value)}
              className="w-full p-2 border rounded mb-3"
            />
            <div className="flex gap-3">
              <button
                onClick={handlePatch}
                className="bg-blue-600 text-white px-4 py-2 rounded"
              >
                Cập nhật
              </button>
              <button
                onClick={handleDelete}
                className="bg-red-600 text-white px-4 py-2 rounded"
              >
                Xóa
              </button>
            </div>
          </div>
        ) : (
          <div className="mt-6 text-sm text-gray-500">
            * Bạn không có quyền chỉnh sửa hoặc xóa khóa học này.
          </div>
        )}

        {message && (
          <p className="mt-4 text-sm text-gray-700 text-center">{message}</p>
        )}
      </div>
    </div>
  );
}
