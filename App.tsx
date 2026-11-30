import React, { useState, useEffect } from 'react';
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Link,
  NavLink,
} from 'react-router-dom';
import { FilePlus } from 'lucide-react';
import Dashboard from './components/Dashboard';
import SheetEditor from './components/SheetEditor';
import CurriculumGuide from './components/CurriculumGuide';
import { PedagogicalSheet } from './types';

const App: React.FC = () => {
  const [sheets, setSheets] = useState<PedagogicalSheet[]>(() => {
    try {
      const saved = localStorage.getItem('edu_sheets');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('edu_sheets', JSON.stringify(sheets));
    } catch (err) {
      // Stockage plein ou navigation privée : l'application reste utilisable
      console.warn('Sauvegarde locale impossible :', err);
    }
  }, [sheets]);

  const addSheet = (sheet: PedagogicalSheet) => {
    setSheets(prev => [sheet, ...prev]);
  };

  const updateSheet = (updatedSheet: PedagogicalSheet) => {
    setSheets(prev =>
      prev.some(s => s.id === updatedSheet.id)
        ? prev.map(s => (s.id === updatedSheet.id ? updatedSheet : s))
        : [updatedSheet, ...prev]
    );
  };

  const deleteSheet = (id: string) => {
    setSheets(prev => prev.filter(s => s.id !== id));
  };

  const duplicateSheet = (sheet: PedagogicalSheet) => {
    const copy: PedagogicalSheet = {
      ...sheet,
      id: Math.random().toString(36).slice(2, 11),
      title: `${sheet.title} (Copie)`,
      createdAt: Date.now(),
    };
    setSheets(prev => [copy, ...prev]);
  };

  const importSheets = (imported: PedagogicalSheet[]) => {
    setSheets(prev => {
      const existingIds = new Set(prev.map(s => s.id));
      const merged = imported.map(item =>
        existingIds.has(item.id)
          ? { ...item, id: Math.random().toString(36).slice(2, 11) }
          : item
      );
      return [...merged, ...prev];
    });
  };

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `text-sm font-medium transition-colors whitespace-nowrap shrink-0 py-1 border-b-2 ${
      isActive
        ? 'text-indigo-700 border-indigo-700'
        : 'text-slate-600 border-transparent hover:text-slate-900'
    }`;

  return (
    <Router>
      <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
        {/* Strict 3-Zone Top Bar */}
        <header className="bg-white border-b border-slate-200 sticky top-0 z-40 no-print">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3 sm:gap-8">
            {/* Zone 1: Brand Wordmark (single line, no attached pills) */}
            <Link
              to="/"
              className="font-display text-lg font-extrabold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
            >
              KABO GenFiches AI 2.0
            </Link>

            {/* Zone 2: Concise single-line text navigation */}
            <nav className="hidden md:flex items-center gap-7">
              <NavLink to="/" end className={navLinkClass}>
                Cahier
              </NavLink>
              <NavLink to="/create" className={navLinkClass}>
                Éditeur
              </NavLink>
              <NavLink to="/curriculum" className={navLinkClass}>
                Référentiel CEB
              </NavLink>
            </nav>

            {/* Zone 3: 1 Primary CTA */}
            <div className="flex items-center shrink-0">
              <Link
                to="/create"
                className="bg-indigo-700 text-white px-3 sm:px-4 py-2 rounded-lg text-xs font-semibold hover:bg-indigo-800 transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0"
              >
                <FilePlus className="w-4 h-4" />
                <span className="max-[400px]:hidden">Nouvelle fiche</span>
              </Link>
            </div>
          </div>

          {/* Mobile quick nav row */}
          <nav className="md:hidden border-t border-slate-100 px-6 py-2 flex items-center gap-6 overflow-x-auto">
            <NavLink to="/" end className={navLinkClass}>
              Cahier
            </NavLink>
            <NavLink to="/create" className={navLinkClass}>
              Éditeur
            </NavLink>
            <NavLink to="/curriculum" className={navLinkClass}>
              Référentiel CEB
            </NavLink>
          </nav>
        </header>

        <main className="flex-grow">
          <Routes>
            <Route
              path="/"
              element={
                <Dashboard
                  sheets={sheets}
                  onDelete={deleteSheet}
                  onDuplicate={duplicateSheet}
                  onImport={importSheets}
                />
              }
            />
            <Route path="/create" element={<SheetEditor onSave={addSheet} />} />
            <Route
              path="/edit/:id"
              element={<SheetEditor sheets={sheets} onSave={updateSheet} />}
            />
            <Route path="/curriculum" element={<CurriculumGuide />} />
            <Route
              path="*"
              element={
                <Dashboard
                  sheets={sheets}
                  onDelete={deleteSheet}
                  onDuplicate={duplicateSheet}
                  onImport={importSheets}
                />
              }
            />
          </Routes>
        </main>

        <footer className="bg-white border-t border-slate-200 py-6 no-print">
          <div className="max-w-7xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
            <p>
              &copy; {new Date().getFullYear()} KABO GenFiches AI 2.0 · Conception
              pédagogique APC Sénégal
            </p>
            <div className="flex items-center gap-6">
              <Link to="/" className="hover:text-slate-900 transition-colors">
                Cahier
              </Link>
              <Link
                to="/curriculum"
                className="hover:text-slate-900 transition-colors"
              >
                Référentiel CEB
              </Link>
              <Link
                to="/create"
                className="hover:text-slate-900 transition-colors"
              >
                Nouvelle fiche
              </Link>
            </div>
          </div>
        </footer>
      </div>
    </Router>
  );
};

export default App;
