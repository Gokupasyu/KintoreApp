import { Link, Navigate, Route, Routes, useLocation, useNavigate } from "react-router-dom";
import Home from "./pages/Home";
import History from "./pages/History";
import HistoryDetail from "./pages/HistoryDetail";
import Master from "./pages/Master";
import Session from "./pages/Session";
import Stats from "./pages/Stats";

const App = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const isHome = location.pathname === "/";

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b bg-white">
        <div className="mx-auto max-w-3xl p-3">
          <div className="flex items-center justify-between">
            <button
              className={`rounded bg-slate-200 px-2 py-1 text-xs ${isHome ? "opacity-0" : ""}`}
              onClick={() => !isHome && navigate(-1)}
              aria-label="戻る"
            >
              ← 戻る
            </button>
            <Link to="/" className="inline-flex items-center gap-2 text-primary">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-sm font-bold text-white">
                KT
              </span>
              <span className="text-base font-bold">筋トレApp</span>
            </Link>
            <span className="w-14" />
          </div>
          <nav className="mt-2 grid grid-cols-5 gap-1 text-center text-xs sm:flex sm:justify-center sm:gap-3 sm:text-sm">
            <Link
              className={`rounded px-1 py-1 ${location.pathname === "/" ? "font-bold text-primary" : ""}`}
              to="/"
            >
              Home
            </Link>
            <Link
              className={`rounded px-1 py-1 ${location.pathname === "/master" ? "font-bold text-primary" : ""}`}
              to="/master"
            >
              マスタ
            </Link>
            <Link
              className={`rounded px-1 py-1 ${location.pathname === "/session" ? "font-bold text-primary" : ""}`}
              to="/session"
            >
              記録
            </Link>
            <Link
              className={`rounded px-1 py-1 ${location.pathname.startsWith("/history") ? "font-bold text-primary" : ""}`}
              to="/history"
            >
              履歴
            </Link>
            <Link
              className={`rounded px-1 py-1 ${location.pathname === "/stats" ? "font-bold text-primary" : ""}`}
              to="/stats"
            >
              分析
            </Link>
          </nav>
        </div>
      </header>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/master" element={<Master />} />
        <Route path="/session" element={<Session />} />
        <Route path="/history" element={<History />} />
        <Route path="/history/:date" element={<HistoryDetail />} />
        <Route path="/stats" element={<Stats />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </div>
  );
};

export default App;
