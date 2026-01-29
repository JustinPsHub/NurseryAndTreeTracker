import { NavLink, Route, Routes } from 'react-router-dom';
import { DashboardPage } from './pages/DashboardPage';
import { TreesPage } from './pages/TreesPage';
import { HarvestPage } from './pages/HarvestPage';
import { TagsPage } from './pages/TagsPage';
import { Leaf, Sprout } from 'lucide-react';

const navLinkClass = ({ isActive }: { isActive: boolean }) =>
  `rounded-full px-4 py-2 text-sm transition ${
    isActive
      ? 'bg-forest-900 text-cream shadow-soft'
      : 'text-forest-700 hover:bg-forest-700/10'
  }`;

export default function App() {
  return (
    <div className="app-background">
      <div className="app-content">
        <header className="px-6 py-6 print-hidden">
          <div className="mx-auto flex max-w-6xl flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-forest-900 text-cream shadow-soft">
                <Leaf size={22} />
              </div>
              <div>
                <p className="text-xs uppercase tracking-[0.28em] text-forest-700">HomesteadManager</p>
                <h1 className="display-font text-2xl text-forest-900">Nursery & Harvest Dashboard</h1>
              </div>
            </div>
            <nav className="flex flex-wrap gap-2 rounded-full bg-white/70 p-2 shadow-soft">
              <NavLink to="/" end className={navLinkClass}>
                Dashboard
              </NavLink>
              <NavLink to="/trees" className={navLinkClass}>
                Trees
              </NavLink>
              <NavLink to="/harvest" className={navLinkClass}>
                Harvest
              </NavLink>
              <NavLink to="/tags" className={navLinkClass}>
                Tags
              </NavLink>
            </nav>
          </div>
        </header>

        <main className="px-6 pb-16">
          <div className="mx-auto max-w-6xl">
            <div className="mb-8 flex flex-wrap items-center gap-3 text-sm text-forest-700 print-hidden">
              <span className="badge bg-forest-700/20 text-forest-900">Local-first</span>
              <span className="badge bg-clay-500/20 text-clay-700">SQLite + ASP.NET</span>
              <span className="badge bg-sun-400/60 text-forest-900">React + TypeScript</span>
              <span className="ml-auto flex items-center gap-2 text-xs uppercase tracking-[0.28em]">
                <Sprout size={14} />
                Built for real farm data
              </span>
            </div>
            <Routes>
              <Route path="/" element={<DashboardPage />} />
              <Route path="/trees" element={<TreesPage />} />
              <Route path="/harvest" element={<HarvestPage />} />
              <Route path="/tags" element={<TagsPage />} />
            </Routes>
          </div>
        </main>

        <footer className="px-6 pb-10 print-hidden">
          <div className="mx-auto max-w-6xl border-t border-ink/10 pt-6 text-sm text-forest-700">
            <p>
              HomesteadManager runs locally with a SQLite database. Swap the connection string to scale to
              cloud storage whenever you are ready.
            </p>
          </div>
        </footer>
      </div>
    </div>
  );
}
