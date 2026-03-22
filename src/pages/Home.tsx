import { Link } from "react-router-dom";

const Home = () => (
  <main className="mx-auto max-w-3xl p-4">
    <h1 className="text-2xl font-bold">Workout Tracker</h1>
    <p className="mt-2 text-slate-600">今日の記録を始めるか、種目マスタを管理できます。</p>
    <div className="mt-6 grid gap-3 sm:grid-cols-2">
      <Link
        to="/session"
        className="rounded-lg bg-primary px-4 py-6 text-center text-lg font-semibold text-white"
      >
        今日のトレーニング開始
      </Link>
      <Link
        to="/master"
        className="rounded-lg border border-slate-300 bg-white px-4 py-6 text-center text-lg font-semibold"
      >
        メニューマスタ管理
      </Link>
      <Link
        to="/history"
        className="rounded-lg border border-slate-300 bg-white px-4 py-6 text-center text-lg font-semibold"
      >
        履歴カレンダー
      </Link>
      <Link
        to="/stats"
        className="rounded-lg border border-slate-300 bg-white px-4 py-6 text-center text-lg font-semibold"
      >
        統計
      </Link>
    </div>
  </main>
);

export default Home;
