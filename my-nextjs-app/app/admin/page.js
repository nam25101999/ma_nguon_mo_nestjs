'use client';

import { useState, useEffect } from "react";
import API from "../../lib/api";

export default function AdminDashboard() {
  const [token, setToken] = useState("");
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [users, setUsers] = useState([]);

  // form state
  const [form, setForm] = useState({ fullName: "", email: "", username: "", password: "", role: "student" });
  const [editingUser, setEditingUser] = useState(null);

  // Lấy token
  useEffect(() => {
    if (typeof window !== "undefined") {
      const storedToken = localStorage.getItem("accessToken");
      if (storedToken) setToken(storedToken);
      else setMessage("⚠️ Vui lòng đăng nhập Admin để xem Dashboard");
    }
  }, []);

  useEffect(() => {
    if (token) {
      fetchDashboard(token);
      fetchUsers(token);
    }
  }, [token]);

  // --- Fetch Dashboard ---
  const fetchDashboard = async (accessToken) => {
    setLoading(true);
    try {
      const res = await API.get("/admin/dashboard", {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      setDashboard(res.data);
    } catch (err) {
      console.error("❌ Lỗi dashboard:", err);
      setMessage("Không thể tải dashboard");
    } finally {
      setLoading(false);
    }
  };

  // --- Fetch Users ---
  const fetchUsers = async (accessToken) => {
    try {
      const res = await API.get("/users", {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      const normalized = res.data.map(u => ({
        ...u,
        _id: u._id?.$oid || u._id?.toString?.() || Math.random().toString()
      }));
      setUsers(normalized);
    } catch (err) {
      console.error("❌ Lỗi users:", err);
      setMessage("Không thể tải danh sách người dùng");
    }
  };

  // --- Tạo người dùng mới ---
  const handleCreate = async (e) => {
    e.preventDefault();
    if (!form.username || !form.password) return setMessage("⚠️ Nhập đủ username và password");
    try {
      const res = await API.post("/users", form, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setMessage(`✅ Tạo người dùng ${res.data.fullName || res.data.username} thành công`);
      setForm({ fullName: "", email: "", username: "", password: "", role: "student" });
      fetchUsers(token);
    } catch (err) {
      console.error("❌ Lỗi tạo:", err);
      setMessage(err?.response?.data?.message || "Không thể tạo người dùng");
    }
  };

  // --- Cập nhật người dùng ---
  const handleUpdate = async (e) => {
    e.preventDefault();
    if (!editingUser) return;
    try {
      await API.patch(`/users/${editingUser._id}`, form, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setMessage("✅ Cập nhật người dùng thành công");
      setEditingUser(null);
      setForm({ fullName: "", email: "", username: "", password: "", role: "student" });
      fetchUsers(token);
    } catch (err) {
      console.error("❌ Lỗi update:", err);
      setMessage(err?.response?.data?.message || "Không thể cập nhật người dùng");
    }
  };

  // --- Xóa người dùng ---
  const handleDelete = async (userId) => {
    if (!confirm("Bạn có chắc muốn xóa người dùng này?")) return;
    try {
      await API.delete(`/users/${userId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setMessage("🗑️ Xóa người dùng thành công");
      fetchUsers(token);
    } catch (err) {
      console.error("❌ Lỗi xóa:", err);
      setMessage(err?.response?.data?.message || "Không thể xóa người dùng");
    }
  };

  // --- Thăng cấp Instructor ---
  const upgradeRole = async (userId) => {
    try {
      await API.patch(
        `/admin/users/${userId}/role`,
        { role: "instructor" },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setMessage("✅ Thăng cấp thành Instructor thành công");
      fetchUsers(token);
    } catch (err) {
      console.error("❌ Lỗi thăng cấp:", err);
      setMessage("Không thể thăng cấp");
    }
  };

  // --- Chọn user để chỉnh sửa ---
  const startEdit = (user) => {
    setEditingUser(user);
    setForm({
      fullName: user.fullName || "",
      email: user.email || "",
      username: user.username || "",
      password: "",
      role: user.role || "student",
    });
  };

  return (
    <div className="min-h-screen p-6 bg-gray-50">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-3xl font-bold mb-6 text-gray-800">🛠️ Admin Dashboard</h1>

        {message && (
          <div className="mb-4 p-3 rounded bg-yellow-100 border border-yellow-400 text-yellow-800">
            {message}
          </div>
        )}

        {/* Dashboard thống kê */}
        {dashboard && (
          <div className="mb-6 p-5 bg-white rounded-2xl shadow">
            <h2 className="text-xl font-semibold mb-3">📊 Thống kê hệ thống</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
              <div className="p-4 bg-gray-100 rounded">
                <p className="text-gray-600">👥 Users</p>
                <p className="text-lg font-bold">{dashboard.users.total}</p>
              </div>
              <div className="p-4 bg-gray-100 rounded">
                <p className="text-gray-600">🎓 Students</p>
                <p className="text-lg font-bold">{dashboard.users.students}</p>
              </div>
              <div className="p-4 bg-gray-100 rounded">
                <p className="text-gray-600">📚 Courses</p>
                <p className="text-lg font-bold">{dashboard.courses.total}</p>
              </div>
              <div className="p-4 bg-gray-100 rounded">
                <p className="text-gray-600">💰 Revenue</p>
                <p className="text-lg font-bold">${dashboard.revenue.total}</p>
              </div>
            </div>
          </div>
        )}

        {/* Form Thêm / Sửa */}
        <div className="p-5 mb-8 bg-white rounded-2xl shadow">
          <h2 className="text-xl font-semibold mb-4">
            {editingUser ? "✏️ Cập nhật người dùng" : "➕ Thêm người dùng mới"}
          </h2>
          <form onSubmit={editingUser ? handleUpdate : handleCreate} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input
              className="border p-2 rounded"
              placeholder="Họ tên"
              value={form.fullName}
              onChange={(e) => setForm({ ...form, fullName: e.target.value })}
            />
            <input
              className="border p-2 rounded"
              placeholder="Email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
            <input
              className="border p-2 rounded"
              placeholder="Tên đăng nhập"
              value={form.username}
              onChange={(e) => setForm({ ...form, username: e.target.value })}
            />
            <input
              className="border p-2 rounded"
              placeholder="Mật khẩu"
              type="password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
            />
            <select
              className="border p-2 rounded"
              value={form.role}
              onChange={(e) => setForm({ ...form, role: e.target.value })}
            >
              <option value="student">Student</option>
              <option value="instructor">Instructor</option>
              <option value="admin">Admin</option>
            </select>

            <div className="flex items-center gap-3 mt-2">
              <button
                type="submit"
                className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
              >
                {editingUser ? "Cập nhật" : "Thêm mới"}
              </button>
              {editingUser && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingUser(null);
                    setForm({ fullName: "", email: "", username: "", password: "", role: "student" });
                  }}
                  className="px-4 py-2 bg-gray-500 text-white rounded hover:bg-gray-600"
                >
                  Hủy
                </button>
              )}
            </div>
          </form>
        </div>

        {/* Bảng người dùng */}
        <div className="p-5 bg-white rounded-2xl shadow">
          <h2 className="text-xl font-semibold mb-4">👤 Danh sách người dùng</h2>
          {users.length === 0 ? (
            <p className="text-gray-500">Chưa có người dùng nào.</p>
          ) : (
            <table className="min-w-full bg-white border rounded">
              <thead className="bg-gray-200">
                <tr>
                  <th className="py-2 px-4 border">ID</th>
                  <th className="py-2 px-4 border">Họ tên</th>
                  <th className="py-2 px-4 border">Email</th>
                  <th className="py-2 px-4 border">Role</th>
                  <th className="py-2 px-4 border">Hành động</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u._id} className="border-t hover:bg-gray-50">
                    <td className="py-2 px-4">{u._id}</td>
                    <td className="py-2 px-4">{u.fullName || u.username}</td>
                    <td className="py-2 px-4">{u.email}</td>
                    <td className="py-2 px-4">{u.role}</td>
                    <td className="py-2 px-4 flex gap-2">
                      <button
                        onClick={() => startEdit(u)}
                        className="px-2 py-1 bg-blue-600 text-white rounded hover:bg-blue-700 text-sm"
                      >
                        Sửa
                      </button>
                      <button
                        onClick={() => handleDelete(u._id)}
                        className="px-2 py-1 bg-red-600 text-white rounded hover:bg-red-700 text-sm"
                      >
                        Xóa
                      </button>
                      {u.role !== "instructor" && u.role !== "admin" && (
                        <button
                          onClick={() => upgradeRole(u._id)}
                          className="px-2 py-1 bg-green-600 text-white rounded hover:bg-green-700 text-sm"
                        >
                          Thăng cấp
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
