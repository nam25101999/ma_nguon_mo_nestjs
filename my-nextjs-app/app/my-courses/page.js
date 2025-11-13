"use client";

import { useEffect, useState } from "react";
import API from "../../lib/api";
import Link from "next/link";

export default function MyCoursesPage() {
  const [enrollments, setEnrollments] = useState([]);
  const [loading, setLoading] = useState(true);

  const token = typeof window !== "undefined" ? localStorage.getItem("token") || "" : "";

  useEffect(() => {
    const fetchMyCourses = async () => {
      try {
        const res = await API.get("/enrollments/my-courses", {
          headers: { Authorization: `Bearer ${token}` },
        });
        setEnrollments(res.data || []);
      } catch (err) {
        console.error("Lỗi lấy khóa học của tôi:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchMyCourses();
  }, []);

  return (
    <div className="min-h-screen p-6 bg-gray-50">
      <div className="max-w-5xl mx-auto">
        <h1 className="text-2xl font-bold mb-4">Khóa học của tôi</h1>

        {loading ? (
          <p>Loading...</p>
        ) : enrollments.length === 0 ? (
          <p>Bạn chưa đăng ký khóa học nào.</p>
        ) : (
          <ul className="list-disc pl-5">
            {enrollments.map((e) => (
              <li key={e.enrollmentId} className="mb-2">
                <Link
                  href={`/courses/${e.course._id || e.course.id}/lessons`}
                  className="text-blue-600 hover:underline"
                >
                  {e.course?.title || "Unknown"} - Đăng ký ngày:{" "}
                  {new Date(e.enrolledAt).toLocaleString()}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
