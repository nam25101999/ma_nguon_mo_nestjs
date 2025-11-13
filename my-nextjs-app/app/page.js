export default function HomePage() {
  return (
    <main className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-b from-blue-100 to-white">
      <h1 className="text-4xl font-bold text-blue-600 mb-4">
        Chào mừng bạn đến với Hệ thống HỌC ONLINE 🎉
      </h1>
      <p className="text-gray-700 mb-8 text-center max-w-xl">
        Đây là giao diện frontend viết bằng <strong>Next.js</strong>
        và backend là <strong>NestJS</strong>
      </p>
      <div className="flex gap-4">
        <a href="/login" className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600 transition">
          Đăng nhập
        </a>
        <a href="/register" className="bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600 transition">
          Đăng ký
        </a>
        <a href="/profile" className="bg-gray-500 text-white px-4 py-2 rounded hover:bg-gray-600 transition">
          Trang cá nhân
        </a>
      </div>
    </main>
  );
}
