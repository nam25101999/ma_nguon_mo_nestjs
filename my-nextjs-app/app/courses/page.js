"use client";

import { useEffect, useState } from "react";
import API from "../../lib/api";
import Link from "next/link";

export default function CoursesListPage() {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [studentsByCourse, setStudentsByCourse] = useState({});
  const [message, setMessage] = useState("");

  const token =
    typeof window !== "undefined" ? localStorage.getItem("token") || "" : "";

  useEffect(() => {
    const fetchCourses = async () => {
      try {
        const res = await API.get("/courses");
        setCourses(res.data || []);
      } catch (err) {
        console.error("Lỗi lấy courses:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchCourses();
  }, []);

  const enroll = async (courseId) => {
    try {
      await API.post(
        `/courses/${courseId}/enroll`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setMessage(`✅ Đăng ký thành công khóa học: ${courseId}`);
    } catch (err) {
      console.error("Lỗi đăng ký:", err);
      setMessage(err.response?.data?.message || "❌ Lỗi đăng ký");
    }
  };

  const fetchStudents = async (courseId) => {
    try {
      const res = await API.get(`/courses/${courseId}/students`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setStudentsByCourse((prev) => ({ ...prev, [courseId]: res.data }));
    } catch (err) {
      console.error("Lỗi lấy học viên:", err);
      alert(err.response?.data?.message || "❌ Lỗi lấy danh sách học viên");
    }
  };

  return (
    <div className="min-h-screen p-6 bg-gray-50">
      <div className="max-w-5xl mx-auto">
        <div className="flex flex-col md:flex-row items-center justify-between mb-6 gap-4">
          <h1 className="text-2xl font-bold">Danh sách Khóa học</h1>
          <Link
            href="/courses/create"
            className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
          >
            ➕ Tạo khóa học
          </Link>
        </div>

        {message && <p className="my-2 text-sm text-red-600">{message}</p>}

        {loading ? (
          <p>Loading...</p>
        ) : courses.length === 0 ? (
          <p>Chưa có khóa học nào.</p>
        ) : (
          <div className="grid gap-4">
            {courses.map((c) => (
              <div
                key={c._id || c.id}
                className="bg-white p-4 rounded shadow flex flex-col gap-4"
              >
                <div className="flex flex-col md:flex-row gap-4">
                  <img
                    src={c.imageUrl || "/placeholder.png"}
                    alt={c.title}
                    className="w-24 h-24 object-cover rounded"
                  />
                  <div className="flex-1">
                    <h2 className="text-lg font-semibold text-blue-600 hover:underline">
                      {c.title}
                    </h2>
                    <p className="text-sm text-gray-600">{c.description}</p>
                    <p className="text-xs text-gray-500 mt-2">
                      Category: {c.category}
                    </p>
                    <p className="text-xs text-gray-500">
                      Instructor: {c.instructor?.fullName || "—"}
                    </p>
                    {/* ✅ Thêm hiển thị giá khóa học */}
                    <p className="text-sm text-green-600 font-medium mt-1">
                      💰 Giá khóa học:{" "}
                      {c.price
                        ? `${c.price.toLocaleString("vi-VN")} VNĐ`
                        : "Miễn phí"}
                    </p>

                    <div className="flex gap-3 mt-3 flex-wrap">
                      <Link
                        href={`/courses/${c._id || c.id}`}
                        className="bg-yellow-500 text-white px-3 py-1 rounded hover:bg-yellow-600 text-sm"
                      >
                        📖 Xem chi tiết
                      </Link>
                      <button
                        onClick={() => enroll(c._id)}
                        className="bg-green-600 text-white px-3 py-1 rounded hover:bg-green-700 text-sm"
                      >
                        📝 Đăng ký khóa học
                      </button>

                      <button
                        onClick={() => fetchStudents(c._id)}
                        className="bg-indigo-600 text-white px-3 py-1 rounded hover:bg-indigo-700 text-sm"
                      >
                        👥 Xem học viên
                      </button>

                      


                      <Link
                        href={`/courses/${c._id || c.id}/lessons`}
                        className="bg-blue-600 text-white px-3 py-1 rounded hover:bg-blue-700 text-sm"
                      >
                        📚 Xem bài học
                      </Link>

                      <Link
                        href={`/courses/${c._id || c.id}/lessons/create`}
                        className="bg-green-600 text-white px-3 py-1 rounded hover:bg-green-700 text-sm"
                      >
                        ➕ Thêm bài học
                      </Link>
                    </div>
                  </div>
                </div>

                {studentsByCourse[c._id] && (
                  <div className="mt-2 p-2 border-t border-gray-300">
                    <h3 className="font-semibold mb-1">Danh sách học viên:</h3>
                    <ul className="list-disc pl-5">
                      {studentsByCourse[c._id].map((s) => (
                        <li key={s.enrollmentId}>
                          {s.student?.fullName || "Unknown"} -{" "}
                          {s.student?.email || "Unknown"}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
