export default function ParentPage() {
  return (
    <div className="min-h-screen bg-[#FAF7F0] p-6 flex flex-col items-center justify-center">
      <div className="text-7xl">👨‍👩‍👦</div>
      <h1 className="text-2xl font-bold text-[#2D4A22] mt-4">Parent Dashboard</h1>
      <p className="text-[#5A7D4A] mt-2">Insights for grown-ups...</p>
      <a href="/" className="mt-6 text-sm bg-[#2D4A22] text-white px-4 py-2 rounded-full">Go Home</a>
    </div>
  );
}