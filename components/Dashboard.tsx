import React, { useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  Copy,
  Download,
  FilePlus,
  FolderOpen,
  Pencil,
  Search,
  Trash2,
  Upload,
} from 'lucide-react';
import { PedagogicalSheet, SheetType } from '../types';

interface DashboardProps {
  sheets: PedagogicalSheet[];
  onDelete: (id: string) => void;
  onDuplicate: (sheet: PedagogicalSheet) => void;
  onImport: (imported: PedagogicalSheet[]) => void;
}

const getTypeLabel = (type: SheetType) => {
  switch (type) {
    case SheetType.LESSON:
      return 'Leçon';
    case SheetType.EXERCISE:
      return 'Exercices';
    case SheetType.EVALUATION:
      return 'Évaluation';
    default:
      return 'Fiche';
  }
};

const getTypeTextColor = (type: SheetType) => {
  switch (type) {
    case SheetType.LESSON:
      return 'text-indigo-700';
    case SheetType.EXERCISE:
      return 'text-emerald-700';
    case SheetType.EVALUATION:
      return 'text-rose-700';
    default:
      return 'text-slate-700';
  }
};

const Dashboard: React.FC<DashboardProps> = ({
  sheets,
  onDelete,
  onDuplicate,
  onImport,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState<'ALL' | SheetType>('ALL');
  const [gradeFilter, setGradeFilter] = useState<string>('ALL');
  const [sortBy, setSortBy] = useState<'recent' | 'title'>('recent');
  const [deleteConfirm, setDeleteConfirm] = useState<{
    id: string;
    title: string;
  } | null>(null);
  const [notice, setNotice] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const stats = useMemo(() => {
    return {
      total: sheets.length,
      lessons: sheets.filter(s => s.type === SheetType.LESSON).length,
      exercises: sheets.filter(s => s.type === SheetType.EXERCISE).length,
      evaluations: sheets.filter(s => s.type === SheetType.EVALUATION).length,
    };
  }, [sheets]);

  const filteredSheets = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return sheets
      .filter(s => {
        const matchesSearch =
          !q ||
          s.title.toLowerCase().includes(q) ||
          s.subject.toLowerCase().includes(q) ||
          (s.domain && s.domain.toLowerCase().includes(q)) ||
          (s.oa && s.oa.toLowerCase().includes(q));
        const matchesType = typeFilter === 'ALL' || s.type === typeFilter;
        const matchesGrade =
          gradeFilter === 'ALL' || s.gradeLevel === gradeFilter;
        return matchesSearch && matchesType && matchesGrade;
      })
      .sort((a, b) => {
        if (sortBy === 'title') {
          return a.title.localeCompare(b.title, 'fr');
        }
        return b.createdAt - a.createdAt;
      });
  }, [sheets, searchTerm, typeFilter, gradeFilter, sortBy]);

  const confirmDelete = () => {
    if (deleteConfirm) {
      onDelete(deleteConfirm.id);
      setDeleteConfirm(null);
    }
  };

  const handleExportAll = () => {
    if (sheets.length === 0) {
      setNotice({
        type: 'error',
        text: 'Aucune fiche à exporter pour le moment.',
      });
      return;
    }
    const payload = JSON.stringify(sheets, null, 2);
    const blob = new Blob([payload], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `kabo-genfiches-sauvegarde-${new Date()
      .toISOString()
      .slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
    setNotice({
      type: 'success',
      text: `${sheets.length} fiche(s) exportée(s) au format JSON.`,
    });
    setTimeout(() => setNotice(null), 3500);
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = event => {
      try {
        const parsed = JSON.parse(String(event.target?.result || '[]'));
        if (!Array.isArray(parsed)) {
          throw new Error('Format JSON invalide.');
        }
        const valid = parsed.filter(
          (item): item is PedagogicalSheet =>
            Boolean(item && item.id && item.title && Array.isArray(item.steps))
        );
        if (valid.length === 0) {
          throw new Error('Aucune fiche valide détectée dans le fichier.');
        }
        onImport(valid);
        setNotice({
          type: 'success',
          text: `${valid.length} fiche(s) importée(s) avec succès.`,
        });
        setTimeout(() => setNotice(null), 3500);
      } catch (err) {
        setNotice({
          type: 'error',
          text:
            err instanceof Error
              ? err.message
              : "Impossible de lire ce fichier d'archive.",
        });
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="max-w-7xl mx-auto px-6 py-10">
      {/* Confirmation Modal */}
      {deleteConfirm && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white border border-slate-200 rounded-2xl p-7 max-w-md w-full shadow-xl">
            <div className="w-11 h-11 bg-rose-50 text-rose-700 rounded-xl flex items-center justify-center mb-4">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <h3 className="text-xl font-bold text-slate-900 mb-2">
              Supprimer cette fiche ?
            </h3>
            <p className="text-sm text-slate-600 mb-6 leading-relaxed">
              Voulez-vous supprimer définitivement{' '}
              <span className="font-semibold text-slate-900">
                « {deleteConfirm.title} »
              </span>{' '}
              de votre cahier de préparation ?
            </p>
            <div className="flex items-center justify-end gap-3">
              <button
                onClick={() => setDeleteConfirm(null)}
                className="px-4 py-2.5 bg-white border border-slate-200 text-slate-700 rounded-lg text-sm font-medium hover:bg-slate-50 transition-colors"
              >
                Annuler
              </button>
              <button
                onClick={confirmDelete}
                className="px-4 py-2.5 bg-rose-600 text-white rounded-lg text-sm font-semibold hover:bg-rose-700 transition-colors"
              >
                Supprimer
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Header & Portability Actions */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-slate-200">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight text-balance">
            Cahier de Préparation
          </h1>
          <p className="text-slate-600 mt-1.5 text-base">
            Organisez, modifiez et imprimez vos fiches pédagogiques conformes au
            programme CEB du Sénégal.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            className="hidden"
            onChange={handleImportFile}
          />
          <button
            onClick={() => fileInputRef.current?.click()}
            className="px-4 py-2.5 bg-white border border-slate-200 text-slate-700 rounded-lg text-xs font-semibold hover:bg-slate-50 transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0"
          >
            <Upload className="w-4 h-4 text-slate-500" />
            Importer JSON
          </button>
          <button
            onClick={handleExportAll}
            className="px-4 py-2.5 bg-white border border-slate-200 text-slate-700 rounded-lg text-xs font-semibold hover:bg-slate-50 transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0"
          >
            <Download className="w-4 h-4 text-slate-500" />
            Sauvegarde JSON
          </button>
          <Link
            to="/create"
            className="px-5 py-2.5 bg-indigo-700 text-white rounded-lg text-xs font-semibold hover:bg-indigo-800 transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0"
          >
            <FilePlus className="w-4 h-4" />
            Nouvelle fiche
          </Link>
        </div>
      </div>

      {notice && (
        <div
          className={`mt-6 px-4 py-3 rounded-xl border text-sm font-medium flex items-center justify-between ${
            notice.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-rose-50 border-rose-200 text-rose-800'
          }`}
        >
          <span>{notice.text}</span>
          <button
            onClick={() => setNotice(null)}
            className="text-xs underline ml-4 shrink-0"
          >
            Fermer
          </button>
        </div>
      )}

      {/* KPI Strip (Tabular Numerals, Flat Single-Elevation Row) */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 my-8">
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Total des fiches</p>
          <p className="text-2xl font-bold text-slate-900 mt-1 tabular-nums">
            {stats.total}
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Fiches de leçon</p>
          <p className="text-2xl font-bold text-indigo-700 mt-1 tabular-nums">
            {stats.lessons}
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Travaux dirigés</p>
          <p className="text-2xl font-bold text-emerald-700 mt-1 tabular-nums">
            {stats.exercises}
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Évaluations</p>
          <p className="text-2xl font-bold text-rose-700 mt-1 tabular-nums">
            {stats.evaluations}
          </p>
        </div>
      </div>

      {/* Filter & Search Toolbar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-8">
        <div className="flex flex-wrap items-center gap-3">
          {/* Segmented Type Filter */}
          <div className="inline-flex flex-wrap items-center p-1 bg-slate-200/70 rounded-lg max-w-full">
            {[
              { id: 'ALL', label: 'Toutes' },
              { id: SheetType.LESSON, label: 'Leçons' },
              { id: SheetType.EXERCISE, label: 'Exercices' },
              { id: SheetType.EVALUATION, label: 'Évaluations' },
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setTypeFilter(tab.id as 'ALL' | SheetType)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  typeFilter === tab.id
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <select
            aria-label="Filtrer par classe"
            value={gradeFilter}
            onChange={e => setGradeFilter(e.target.value)}
            className="bg-white border border-slate-200 rounded-lg px-3 py-2 text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-600/20 focus:border-indigo-600"
          >
            <option value="ALL">Toutes les classes</option>
            {['CI', 'CP', 'CE1', 'CE2', 'CM1', 'CM2'].map(lvl => (
              <option key={lvl} value={lvl}>
                Classe : {lvl}
              </option>
            ))}
          </select>

          <select
            aria-label="Trier les fiches"
            value={sortBy}
            onChange={e => setSortBy(e.target.value as 'recent' | 'title')}
            className="bg-white border border-slate-200 rounded-lg px-3 py-2 text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-600/20 focus:border-indigo-600"
          >
            <option value="recent">Plus récentes</option>
            <option value="title">Ordre alphabétique</option>
          </select>
        </div>

        <div className="relative w-full lg:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            placeholder="Rechercher titre, discipline, OA..."
            className="w-full bg-white border border-slate-200 rounded-lg py-2.5 pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-600/20 focus:border-indigo-600 transition-colors"
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {/* Content Grid / Empty State */}
      {filteredSheets.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-14 text-center">
          <div className="w-14 h-14 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-center mx-auto mb-4 text-slate-400">
            <FolderOpen className="w-6 h-6" />
          </div>
          <h2 className="text-lg font-bold text-slate-900 mb-1.5">
            {sheets.length === 0
              ? 'Votre cahier de préparation est vide'
              : 'Aucune fiche ne correspond aux filtres'}
          </h2>
          <p className="text-sm text-slate-500 mb-6 max-w-md mx-auto">
            {sheets.length === 0
              ? 'Créez votre première fiche pédagogique assistée par IA ou explorez le référentiel CEB pour démarrer.'
              : 'Modifiez votre recherche ou réinitialisez les filtres de type et de classe.'}
          </p>
          {sheets.length === 0 ? (
            <div className="flex flex-wrap items-center justify-center gap-3">
              <Link
                to="/create"
                className="inline-flex items-center gap-2 bg-indigo-700 text-white px-5 py-2.5 rounded-lg text-sm font-semibold hover:bg-indigo-800 transition-colors"
              >
                <FilePlus className="w-4 h-4" />
                Créer ma première fiche
              </Link>
              <Link
                to="/curriculum"
                className="inline-flex items-center gap-2 bg-white border border-slate-200 text-slate-700 px-5 py-2.5 rounded-lg text-sm font-semibold hover:bg-slate-50 transition-colors"
              >
                <BookOpen className="w-4 h-4" />
                Consulter le Référentiel CEB
              </Link>
            </div>
          ) : (
            <button
              onClick={() => {
                setSearchTerm('');
                setTypeFilter('ALL');
                setGradeFilter('ALL');
              }}
              className="px-4 py-2 bg-slate-900 text-white rounded-lg text-xs font-semibold hover:bg-slate-800 transition-colors"
            >
              Réinitialiser les filtres
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredSheets.map(sheet => (
            <article
              key={sheet.id}
              className="bg-white border border-slate-200 rounded-xl p-6 hover:border-slate-300 transition-colors flex flex-col justify-between"
            >
              <div>
                {/* Clean unboxed metadata header */}
                <div className="flex items-center justify-between gap-2 mb-3">
                  <div className="flex items-center gap-2 text-xs text-slate-500 min-w-0">
                    <span
                      className={`font-semibold ${getTypeTextColor(sheet.type)}`}
                    >
                      {getTypeLabel(sheet.type)}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-semibold text-slate-700 tabular-nums">
                      {sheet.gradeLevel}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums truncate">
                      {new Date(sheet.createdAt).toLocaleDateString('fr-FR')}
                    </span>
                  </div>
                </div>

                <h3 className="text-lg font-bold text-slate-900 mb-2 leading-snug line-clamp-2">
                  {sheet.title}
                </h3>

                <p className="text-xs text-slate-500 mb-4 line-clamp-1">
                  {sheet.domain ? `${sheet.domain} · ` : ''}
                  {sheet.subject}
                </p>

                {sheet.specificObjective && (
                  <p className="text-sm text-slate-600 line-clamp-2 leading-relaxed mb-5">
                    {sheet.specificObjective}
                  </p>
                )}
              </div>

              <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-2">
                <div className="flex items-center gap-1">
                  <Link
                    to={`/edit/${sheet.id}`}
                    title="Modifier"
                    aria-label={`Modifier ${sheet.title}`}
                    className="p-2 text-slate-500 hover:text-indigo-700 hover:bg-slate-100 rounded-lg transition-colors"
                  >
                    <Pencil className="w-4 h-4" />
                  </Link>
                  <button
                    onClick={() => onDuplicate(sheet)}
                    title="Dupliquer"
                    aria-label={`Dupliquer ${sheet.title}`}
                    className="p-2 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors"
                  >
                    <Copy className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() =>
                      setDeleteConfirm({ id: sheet.id, title: sheet.title })
                    }
                    title="Supprimer"
                    aria-label={`Supprimer ${sheet.title}`}
                    className="p-2 text-slate-500 hover:text-rose-700 hover:bg-rose-50 rounded-lg transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <Link
                  to={`/edit/${sheet.id}`}
                  className="text-indigo-700 hover:text-indigo-900 text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
                >
                  Ouvrir
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
};

export default Dashboard;
