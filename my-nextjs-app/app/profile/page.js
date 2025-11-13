'use client'
import { useEffect, useState } from 'react'
import API from '../../lib/api'

export default function ProfilePage() {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [showChangePassword, setShowChangePassword] = useState(false)
  const [oldPassword, setOldPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const token = localStorage.getItem('accessToken')
        if (!token) {
          alert('Vui lòng đăng nhập!')
          window.location.href = '/login'
          return
        }

        const res = await API.get('/auth/profile')
        const userData = res.data

        // Chặn truy cập nếu không phải admin hoặc instructor
        if (userData.role !== 'admin' && userData.role !== 'instructor') {
          alert('Bạn không có quyền truy cập trang này!')
          window.location.href = '/'
          return
        }

        setUser(userData)
      } catch (err) {
        console.error('Lỗi khi lấy thông tin người dùng:', err)
        alert('Không thể lấy thông tin người dùng!')
        window.location.href = '/login'
      } finally {
        setLoading(false)
      }
    }

    fetchProfile()
  }, [])

  const handleLogout = async () => {
    try {
      await API.post('/auth/logout')
    } catch (err) {
      console.error(err)
    } finally {
      localStorage.removeItem('accessToken')
      localStorage.removeItem('refreshToken')
      alert('Đăng xuất thành công!')
      window.location.href = '/login'
    }
  }

  const handleChangePassword = async (e) => {
    e.preventDefault()
    if (!oldPassword || !newPassword) {
      alert('Vui lòng nhập đầy đủ thông tin!')
      return
    }

    try {
      const res = await API.post('/auth/change-password', {
        oldPassword,
        newPassword
      })
      alert('Đổi mật khẩu thành công!')
      setShowChangePassword(false)
      setOldPassword('')
      setNewPassword('')
    } catch (err) {
      console.error(err)
      alert(err.response?.data?.message || 'Đổi mật khẩu thất bại!')
    }
  }

  if (loading) return <div className="p-8">Đang tải...</div>

  if (!user) return <div className="p-8">Không tìm thấy người dùng</div>

  return (
    <div className="max-w-2xl mx-auto mt-10 p-8 bg-white shadow-lg rounded-lg">
      <h2 className="text-2xl font-bold mb-4 text-blue-600">Thông tin người dùng</h2>

      <div className="space-y-2">
        <p><strong>ID:</strong> {user._id?.toString()}</p>
        <p><strong>Họ và tên:</strong> {user.fullName}</p>
        <p><strong>Email:</strong> {user.email}</p>
        <p><strong>Role:</strong> {user.role}</p>
      </div>

      <div className="flex gap-4 mt-6">
        <button
          onClick={() => setShowChangePassword(!showChangePassword)}
          className="bg-yellow-500 text-white px-4 py-2 rounded hover:bg-yellow-600"
        >
          {showChangePassword ? 'Hủy' : 'Đổi mật khẩu'}
        </button>

        <button
          onClick={handleLogout}
          className="bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600"
        >
          Đăng xuất
        </button>
      </div>

      {showChangePassword && (
        <form onSubmit={handleChangePassword} className="mt-6 bg-gray-50 p-4 rounded-lg shadow-inner">
          <h3 className="text-lg font-semibold mb-3">Đổi mật khẩu</h3>
          <div className="flex flex-col gap-3">
            <input
              type="password"
              placeholder="Mật khẩu cũ"
              value={oldPassword}
              onChange={(e) => setOldPassword(e.target.value)}
              className="border p-2 rounded"
            />
            <input
              type="password"
              placeholder="Mật khẩu mới"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="border p-2 rounded"
            />
            <button
              type="submit"
              className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
            >
              Xác nhận đổi mật khẩu
            </button>
          </div>
        </form>
      )}
    </div>
  )
}
