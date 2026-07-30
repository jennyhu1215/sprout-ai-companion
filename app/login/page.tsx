// app/login/page.tsx
import Link from 'next/link';

export default function LoginPage() {
  return (
    <div className="min-h-screen bg-[#FAF7F0] flex flex-col items-center justify-center px-6 py-12">
      <div className="w-full max-w-sm space-y-6">
        {/* Logo */}
        <div className="text-center">
          <div className="text-6xl mb-2">🌱</div>
          <h1 className="text-3xl font-bold text-[#2D4A22]">Sprout</h1>
          <p className="text-sm text-[#5A7D4A] mt-1">
            Your AI companion for growing independence.
          </p>
        </div>

        {/* Divider */}
        <div className="w-12 h-1 bg-[#2D4A22]/20 rounded-full mx-auto" />

        {/* Login Buttons */}
        <div className="space-y-3">
          <Link
            href="/"
            className="block w-full bg-[#2D4A22] text-white text-center rounded-full py-3.5 font-medium hover:opacity-90 transition shadow-sm"
          >
            Enter as Child 🌱
          </Link>
          <Link
            href="/parent"
            className="block w-full bg-white border border-[#E8E0D5] text-[#2D4A22] text-center rounded-full py-3.5 font-medium hover:bg-[#F0F7ED] transition"
          >
            Enter as Parent 👨‍👩‍👦
          </Link>
        </div>

        {/* Footer */}
        <p className="text-xs text-gray-400 text-center mt-6">
          🌱 Sprout · Growing Together
        </p>
      </div>
    </div>
  );
}
