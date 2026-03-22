import { Link, Navigate, Route, Routes, useLocation } from "react-router-dom";
import Home from "./pages/Home";
import History from "./pages/History";
import HistoryDetail from "./pages/HistoryDetail";
import Master from "./pages/Master";
import Session from "./pages/Session";
import Stats from "./pages/Stats";

const App = () => {
  const location = useLocation();

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b bg-white">
        <div className="mx-auto flex max-w-3xl items-center justify-between p-4">
          <Link to="/" className="font-bold text-primary">
            Workout Tracker
          </Link>
          <nav className="flex gap-3 text-sm">
            <Link
              className={location.pathname === "/" ? "font-bold text-primary" : ""}
              to="/"
            >
              Home
            </Link>
            <Link
              className={location.pathname === "/master" ? "font-bold text-primary" : ""}
              to="/master"
            >
              Master
            </Link>
            <Link
              className={location.pathname === "/session" ? "font-bold text-primary" : ""}
              to="/session"
            >
              Session
            </Link>
            <Link
              className={location.pathname.startsWith("/history") ? "font-bold text-primary" : ""}
              to="/history"
            >
              History
            </Link>
            <Link
              className={location.pathname === "/stats" ? "font-bold text-primary" : ""}
              to="/stats"
            >
              Stats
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
