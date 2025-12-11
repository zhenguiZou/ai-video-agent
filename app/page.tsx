export default function Home() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-slate-900 to-slate-800">
      <main className="text-center">
        <h1 className="text-4xl font-bold text-emerald-400 mb-4">
          ✅ 系统初始化成功
        </h1>
        <p className="text-slate-400 text-lg mb-8">
          Next.js + TypeScript + Tailwind CSS + Prisma + SQLite
        </p>
        <div className="flex flex-col sm:flex-row flex-wrap gap-4 justify-center">
          <a
            href="/ip"
            className="inline-block px-6 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-medium rounded-lg transition-colors"
          >
            📋 IP 画像管理
          </a>
          <a
            href="/content"
            className="inline-block px-6 py-3 bg-purple-600 hover:bg-purple-700 text-white font-medium rounded-lg transition-colors"
          >
            ✨ 内容生成
          </a>
          <a
            href="/assistant"
            className="inline-block px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors"
          >
            🤖 AI 小助手
          </a>
        </div>
      </main>
    </div>
  );
}
