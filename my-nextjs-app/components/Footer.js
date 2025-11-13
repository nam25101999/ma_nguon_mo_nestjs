export default function Footer() {
  return (
    <footer className="bg-gray-800 text-gray-300 text-center py-4 mt-10">
      <p>© {new Date().getFullYear()} My Next.js App. All rights reserved.</p>
      <p className="text-sm mt-1">Powered by <span className="text-blue-400">Tailwind CSS</span> + <span className="text-yellow-400">Next.js</span></p>
    </footer>
  );
}
