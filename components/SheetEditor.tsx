import React, { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  BookOpen,
  Check,
  ClipboardCopy,
  Columns2,
  Eye,
  FileDown,
  FilePlus2,
  FileText,
  Loader2,
  Pencil,
  Plus,
  Printer,
  Save,
  Sparkles,
  Trash2,
} from 'lucide-react';
import html2pdf from 'html2pdf.js';
import { PedagogicalSheet, SheetType, GenerationRequest } from '../types';
import { generatePedagogicalSheet } from '../services/geminiService';
import { ALL_ACTIVITIES_SUGGESTIONS } from '../data/cebCurriculum';
import SheetPreview from './SheetPreview';

interface SheetEditorProps {
  sheets?: PedagogicalSheet[];
  onSave: (sheet: PedagogicalSheet) => void;
}

const createBlankSheet = (
  formData: GenerationRequest & { type: SheetType }
): PedagogicalSheet => ({
  id: Math.random().toString(36).slice(2, 11),
  title: formData.topic || 'Nouvelle séance pédagogique',
  domain: 'Langue et Communication',
  subDomain: 'Communication Écrite',
  discipline: formData.activity || 'Français',
  subject: formData.activity || 'Lecture',
  gradeLevel: formData.gradeLevel || 'CM2',
  competence: 'Intégrer les acquis du palier dans des situations significatives.',
  level: 'Palier 1',
  oa: "Objectif d'apprentissage issu du guide pédagogique CEB",
  contentSummary: '',
  specificObjective:
    "Au terme de la séance, l'élève devra être capable de ...",
  type: formData.type,
  duration: '45 min',
  material: {
    collective: 'Tableau, craies, texte support',
    individual: 'Ardoise, cahier, stylo',
  },
  reference: `Guide Pédagogique CEB ${formData.gradeLevel}`,
  steps: [
    {
      name: '1. Mise en train / Révision',
      objective: 'Mobiliser les prérequis',
      teacherActivity: 'Pose des questions de rappel sur la leçon précédente.',
      studentActivity: 'Répond aux questions oralement et sur ardoise.',
    },
    {
      name: '2. Mise en situation',
      objective: 'Découvrir la situation-problème',
      teacherActivity: 'Présente le corpus ou la situation de départ.',
      studentActivity: 'Observe, lit et s’approprie la situation.',
    },
    {
      name: '3. Construction des savoirs',
      objective: 'Identifier la règle ou notion',
      teacherActivity: 'Guide les échanges et fait formuler la synthèse.',
      studentActivity: 'Émet des hypothèses, vérifie et formule la règle.',
    },
    {
      name: '4. Consolidation',
      objective: 'Appliquer la notion',
      teacherActivity: 'Propose un exercice d’application guidée.',
      studentActivity: 'Exécute la consigne individuellement puis en groupe.',
    },
    {
      name: '5. Évaluation',
      objective: "Vérifier l'atteinte de l'OS",
      teacherActivity: 'Propose un item d’évaluation individuelle.',
      studentActivity: 'Traite l’exercice dans le cahier de devoirs.',
    },
  ],
  createdAt: Date.now(),
});

const SheetEditor: React.FC<SheetEditorProps> = ({ sheets = [], onSave }) => {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const previewRef = useRef<HTMLDivElement>(null);
  const pdfCaptureRef = useRef<HTMLDivElement>(null);

  const [loading, setLoading] = useState(false);
  const [pdfLoading, setPdfLoading] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [copiedSuccess, setCopiedSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'edit' | 'split' | 'preview'>('edit');

  const [formData, setFormData] = useState<GenerationRequest & { type: SheetType }>({
    activity: searchParams.get('activity') || '',
    gradeLevel: searchParams.get('gradeLevel') || 'CM2',
    topic: searchParams.get('topic') || '',
    language: searchParams.get('language') || 'Français',
    type: SheetType.LESSON,
  });

  const [sheet, setSheet] = useState<PedagogicalSheet | null>(null);
  const [lastSavedTime, setLastSavedTime] = useState<string | null>(null);

  const isArabicContent = (text: string) => /[\u0600-\u06FF]/.test(text);
  const editorDir =
    formData.language === 'Arabe' || (sheet && isArabicContent(sheet.title))
      ? 'rtl'
      : 'ltr';

  // Sync URL query params if launched from Curriculum Guide
  useEffect(() => {
    if (id) return;
    const qActivity = searchParams.get('activity');
    const qGrade = searchParams.get('gradeLevel');
    const qTopic = searchParams.get('topic');
    const qLang = searchParams.get('language');
    if (qActivity || qGrade || qTopic || qLang) {
      setFormData(prev => ({
        ...prev,
        activity: qActivity || prev.activity,
        gradeLevel: qGrade || prev.gradeLevel,
        topic: qTopic !== null ? qTopic : prev.topic,
        language: qLang || prev.language,
      }));
      return;
    }

    const savedForm = localStorage.getItem('kabo_draft_form');
    const savedSheet = localStorage.getItem('kabo_draft_sheet');

    if (savedForm) {
      try {
        setFormData(JSON.parse(savedForm));
      } catch (e) {
        console.error('Erreur chargement brouillon form', e);
      }
    }

    if (savedSheet) {
      try {
        setSheet(JSON.parse(savedSheet));
      } catch (e) {
        console.error('Erreur chargement brouillon sheet', e);
      }
    }
  }, [id, searchParams]);

  // Debounced auto-save draft to localStorage
  useEffect(() => {
    if (id) return;
    const timer = setTimeout(() => {
      try {
        localStorage.setItem('kabo_draft_form', JSON.stringify(formData));
        if (sheet) {
          localStorage.setItem('kabo_draft_sheet', JSON.stringify(sheet));
        }
      } catch {
        // Stockage indisponible : le brouillon n'est simplement pas conservé
      }
      const now = new Date();
      setLastSavedTime(
        now.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })
      );
    }, 1500);

    return () => clearTimeout(timer);
  }, [formData, sheet, id]);

  // Load existing sheet when editing
  useEffect(() => {
    if (id) {
      const existing = sheets.find(s => s.id === id);
      if (existing) {
        setSheet(existing);
        setFormData({
          activity: existing.subject,
          gradeLevel: existing.gradeLevel,
          topic: existing.title,
          language: isArabicContent(existing.title) ? 'Arabe' : 'Français',
          type: existing.type,
        });
      }
    }
  }, [id, sheets]);

  const handleGenerate = async () => {
    if (!formData.activity.trim() || !formData.topic.trim()) {
      setError("Veuillez préciser l'activité et le titre de la leçon.");
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const generated = await generatePedagogicalSheet(formData);
      setSheet({ ...generated, type: formData.type });
      setViewMode(window.innerWidth >= 1280 ? 'split' : 'preview');
    } catch (err: unknown) {
      setError(
        err instanceof Error
          ? err.message
          : 'Erreur de connexion au serveur pédagogique.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleCreateBlank = () => {
    const blank = createBlankSheet(formData);
    setSheet(blank);
    setViewMode(window.innerWidth >= 1280 ? 'split' : 'edit');
  };

  const handleSave = () => {
    if (!sheet) return;
    onSave(sheet);
    setSaveSuccess(true);
    localStorage.removeItem('kabo_draft_form');
    localStorage.removeItem('kabo_draft_sheet');
    setTimeout(() => {
      setSaveSuccess(false);
      navigate('/');
    }, 1000);
  };

  const handlePrint = () => {
    if (viewMode === 'edit') {
      setViewMode('preview');
      setTimeout(() => window.print(), 350);
    } else {
      window.print();
    }
  };

  const exportToPDF = async () => {
    if (!sheet || !pdfCaptureRef.current) return;
    setPdfLoading(true);
    try {
      const element = pdfCaptureRef.current;

      const sanitizeColor = (value: string): string => {
        if (!value || (!value.includes('oklch') && !value.includes('oklab') && !value.includes('color-mix'))) {
          return value;
        }
        try {
          const canvas = document.createElement('canvas');
          canvas.width = 1;
          canvas.height = 1;
          const ctx = canvas.getContext('2d');
          if (!ctx) return '#0f172a';
          return value.replace(/(?:oklch|oklab|color-mix)\([^)]*(?:\([^)]*\)[^)]*)*\)/g, match => {
            ctx.fillStyle = '#0f172a';
            ctx.fillStyle = match;
            return ctx.fillStyle || '#0f172a';
          });
        } catch {
          return '#0f172a';
        }
      };

      const opt = {
        margin: [10, 10, 10, 10] as [number, number, number, number],
        filename: `CEB_SENEGAL_${sheet.gradeLevel}_${sheet.title
          .trim()
          .replace(/\s+/g, '_')}.pdf`,
        image: { type: 'jpeg' as const, quality: 0.98 },
        html2canvas: {
          scale: 2,
          useCORS: true,
          backgroundColor: '#ffffff',
          logging: false,
          scrollX: 0,
          scrollY: 0,
          onclone: (clonedDoc: Document) => {
            const styleTags = clonedDoc.querySelectorAll('style');
            styleTags.forEach(tag => {
              if (
                tag.textContent &&
                (tag.textContent.includes('oklch') ||
                  tag.textContent.includes('oklab') ||
                  tag.textContent.includes('color-mix'))
              ) {
                tag.textContent = sanitizeColor(tag.textContent);
              }
            });
          },
        },
        jsPDF: { unit: 'mm', format: 'a4' as const, orientation: 'portrait' as const },
        pagebreak: { mode: ['avoid-all', 'css', 'legacy'] },
      };

      await html2pdf().set(opt).from(element).save();
    } catch (err: unknown) {
      console.error('PDF export error:', err);
      setError(
        "Échec de l'export PDF. Utilisez « Imprimer A4 » puis « Enregistrer au format PDF »."
      );
    } finally {
      // html2pdf laisse son calque de capture dans la page en cas d'échec :
      // il recouvre alors toute l'interface et bloque les clics.
      document.querySelectorAll('.html2pdf__overlay, .html2pdf__container').forEach(el => el.remove());
      setPdfLoading(false);
    }
  };

  const exportToWord = () => {
    if (!previewRef.current || !sheet) return;
    const content = previewRef.current.innerHTML;
    const header = `<html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'><head><meta charset='utf-8'><style>body{font-family:Arial,sans-serif;font-size:11pt}table{border-collapse:collapse;width:100%;border:1px solid black}th,td{border:1px solid black;padding:6px}</style></head><body>${content}</body></html>`;
    const blob = new Blob(['\ufeff', header], { type: 'application/msword' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `CEB_${sheet.gradeLevel}_${sheet.title.replace(/\s+/g, '_')}.doc`;
    link.click();
    // Libération différée : certains navigateurs annulent le téléchargement si l'URL est révoquée tout de suite
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const handleCopyText = async () => {
    if (!sheet) return;
    const formatted = [
      `FICHE DE PRÉPARATION — ${sheet.gradeLevel}`,
      `Titre : ${sheet.title}`,
      `Domaine : ${sheet.domain} | Sous-domaine : ${sheet.subDomain}`,
      `Activité : ${sheet.subject} | Durée : ${sheet.duration}`,
      `Compétence de Base (CB) : ${sheet.competence}`,
      `Palier : ${sheet.level}`,
      `OA : ${sheet.oa}`,
      `OS : ${sheet.specificObjective}`,
      '',
      'DÉROULEMENT :',
      ...sheet.steps.map(
        s =>
          `\n[${s.name}] (${s.objective})\n- Maître : ${s.teacherActivity}\n- Élèves : ${s.studentActivity}`
      ),
    ].join('\n');

    try {
      await navigator.clipboard.writeText(formatted);
      setCopiedSuccess(true);
      setTimeout(() => setCopiedSuccess(false), 2000);
    } catch {
      setError('Impossible de copier dans le presse-papiers du navigateur.');
    }
  };

  const addStep = () => {
    if (!sheet) return;
    setSheet({
      ...sheet,
      steps: [
        ...sheet.steps,
        {
          name: `${sheet.steps.length + 1}. Nouvelle étape`,
          objective: '',
          teacherActivity: '',
          studentActivity: '',
        },
      ],
    });
  };

  const removeStep = (index: number) => {
    if (!sheet || sheet.steps.length <= 1) return;
    setSheet({
      ...sheet,
      steps: sheet.steps.filter((_, i) => i !== index),
    });
  };

  const moveStep = (index: number, direction: -1 | 1) => {
    if (!sheet) return;
    const target = index + direction;
    if (target < 0 || target >= sheet.steps.length) return;
    const copy = [...sheet.steps];
    [copy[index], copy[target]] = [copy[target], copy[index]];
    setSheet({ ...sheet, steps: copy });
  };

  return (
    <div className="max-w-[1440px] mx-auto px-6 py-8">
      {/* Notification banner */}
      {saveSuccess && (
        <div className="fixed top-20 right-6 z-50 bg-emerald-700 text-white px-5 py-3 rounded-xl shadow-lg flex items-center gap-2.5 text-sm font-semibold">
          <Check className="w-4 h-4" />
          Fiche enregistrée dans le cahier
        </div>
      )}

      {sheet?.notice && (
        <div className="no-print mb-6 flex items-start gap-3 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <p className="flex-1 leading-relaxed">{sheet.notice}</p>
          <button
            onClick={() => setSheet({ ...sheet, notice: undefined })}
            className="text-xs font-semibold underline underline-offset-2 hover:text-amber-950"
          >
            J'ai compris
          </button>
        </div>
      )}

      {error && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white border border-slate-200 rounded-2xl p-7 max-w-md w-full shadow-xl">
            <div className="w-11 h-11 bg-rose-50 text-rose-700 rounded-xl flex items-center justify-center mb-4">
              <AlertCircle className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 mb-2">Attention</h3>
            <p className="text-sm text-slate-600 mb-6 leading-relaxed">{error}</p>
            <button
              onClick={() => setError(null)}
              className="w-full py-2.5 bg-slate-900 text-white rounded-lg text-sm font-semibold hover:bg-slate-800 transition-colors"
            >
              Fermer
            </button>
          </div>
        </div>
      )}

      {pdfLoading && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 px-10 py-8 rounded-2xl shadow-xl flex flex-col items-center gap-4">
            <Loader2 className="w-8 h-8 text-indigo-700 animate-spin" />
            <div className="text-center">
              <p className="font-bold text-slate-900 text-sm">
                Génération du fichier PDF (A4)
              </p>
              <p className="text-xs text-slate-500 mt-1">
                Mise en page officielle en cours...
              </p>
            </div>
          </div>
        </div>
      )}

      <div className="flex flex-col lg:flex-row gap-8 items-start">
        {/* Left Sidebar Configuration */}
        <aside className="w-full lg:w-[360px] shrink-0 no-print">
          <div className="bg-white border border-slate-200 rounded-2xl p-6 lg:sticky lg:top-24 space-y-6">
            <div className="flex items-start justify-between gap-3 pb-4 border-b border-slate-100">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  Configuration de la fiche
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  {lastSavedTime && !id
                    ? `Brouillon enregistré à ${lastSavedTime}`
                    : 'Paramètres CEB Sénégal'}
                </p>
              </div>
              <BookOpen className="w-5 h-5 text-indigo-700 shrink-0 mt-0.5" />
            </div>

            {/* Document Type Segmented Tabs */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-2">
                Type de document
              </label>
              <div className="grid grid-cols-3 gap-1 p-1 bg-slate-100 rounded-lg">
                {[
                  { id: SheetType.LESSON, label: 'Leçon' },
                  { id: SheetType.EXERCISE, label: 'Exercices' },
                  { id: SheetType.EVALUATION, label: 'Évaluation' },
                ].map(t => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() =>
                      setFormData({ ...formData, type: t.id as SheetType })
                    }
                    className={`py-2 px-2 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                      formData.type === t.id
                        ? 'bg-white text-indigo-700 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <label
                  htmlFor="activity-input"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  Discipline / Activité
                </label>
                <input
                  id="activity-input"
                  list="ceb-activities-list"
                  type="text"
                  placeholder="ex: Grammaire, Fiqh, Activités de Mesure..."
                  className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600/20 focus:border-indigo-600 text-sm text-slate-900"
                  value={formData.activity}
                  onChange={e =>
                    setFormData({ ...formData, activity: e.target.value })
                  }
                  dir={formData.language === 'Arabe' ? 'rtl' : 'ltr'}
                />
                <datalist id="ceb-activities-list">
                  {ALL_ACTIVITIES_SUGGESTIONS.map(item => (
                    <option key={item} value={item} />
                  ))}
                </datalist>
              </div>

              <div>
                <label
                  htmlFor="topic-input"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  Titre de la leçon
                </label>
                <input
                  id="topic-input"
                  type="text"
                  placeholder="ex: Le pluriel des noms en al..."
                  className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600/20 focus:border-indigo-600 text-sm text-slate-900"
                  value={formData.topic}
                  onChange={e =>
                    setFormData({ ...formData, topic: e.target.value })
                  }
                  dir={formData.language === 'Arabe' ? 'rtl' : 'ltr'}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="grade-select"
                    className="block text-xs font-semibold text-slate-700 mb-1.5"
                  >
                    Classe
                  </label>
                  <select
                    id="grade-select"
                    className="w-full px-3 py-2.5 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600/20 focus:border-indigo-600 text-sm font-medium text-slate-900"
                    value={formData.gradeLevel}
                    onChange={e =>
                      setFormData({ ...formData, gradeLevel: e.target.value })
                    }
                  >
                    {['CI', 'CP', 'CE1', 'CE2', 'CM1', 'CM2'].map(lvl => (
                      <option key={lvl} value={lvl}>
                        {lvl}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="lang-select"
                    className="block text-xs font-semibold text-slate-700 mb-1.5"
                  >
                    Langue
                  </label>
                  <select
                    id="lang-select"
                    className="w-full px-3 py-2.5 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600/20 focus:border-indigo-600 text-sm font-medium text-slate-900"
                    value={formData.language}
                    onChange={e =>
                      setFormData({ ...formData, language: e.target.value })
                    }
                  >
                    <option value="Français">Français</option>
                    <option value="Arabe">Arabe (العربية)</option>
                    <option value="Anglais">Anglais</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="space-y-2.5 pt-1">
              <button
                type="button"
                onClick={handleGenerate}
                disabled={loading}
                className="w-full py-3 px-4 bg-indigo-700 text-white rounded-lg text-sm font-semibold hover:bg-indigo-800 transition-colors disabled:opacity-60 inline-flex items-center justify-center gap-2 whitespace-nowrap"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Génération en cours...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    <span>Générer avec le Guide IA</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleCreateBlank}
                className="w-full py-2.5 px-4 bg-white border border-slate-200 text-slate-700 rounded-lg text-xs font-semibold hover:bg-slate-50 transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap"
              >
                <FilePlus2 className="w-4 h-4 text-slate-500" />
                Partir d'une fiche vierge
              </button>
            </div>

            {sheet && (
              <div className="pt-5 border-t border-slate-200 space-y-3">
                <button
                  type="button"
                  onClick={handleSave}
                  className="w-full py-2.5 px-4 bg-emerald-700 text-white rounded-lg text-sm font-semibold hover:bg-emerald-800 transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap"
                >
                  <Save className="w-4 h-4" />
                  Enregistrer la fiche
                </button>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={handlePrint}
                    className="py-2 px-3 bg-slate-50 border border-slate-200 text-slate-700 rounded-lg text-xs font-semibold hover:bg-slate-100 transition-colors inline-flex items-center justify-center gap-1.5"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    Imprimer A4
                  </button>
                  <button
                    type="button"
                    onClick={exportToPDF}
                    disabled={pdfLoading}
                    className="py-2 px-3 bg-slate-50 border border-slate-200 text-slate-700 rounded-lg text-xs font-semibold hover:bg-slate-100 transition-colors disabled:opacity-60 inline-flex items-center justify-center gap-1.5 whitespace-nowrap"
                  >
                    <FileDown className="w-3.5 h-3.5" />
                    Exporter en PDF
                  </button>
                  <button
                    type="button"
                    onClick={exportToWord}
                    className="py-2 px-3 bg-slate-50 border border-slate-200 text-slate-700 rounded-lg text-xs font-semibold hover:bg-slate-100 transition-colors inline-flex items-center justify-center gap-1.5"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    Exporter Word
                  </button>
                  <button
                    type="button"
                    onClick={handleCopyText}
                    className="py-2 px-3 bg-slate-50 border border-slate-200 text-slate-700 rounded-lg text-xs font-semibold hover:bg-slate-100 transition-colors inline-flex items-center justify-center gap-1.5"
                  >
                    {copiedSuccess ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-700" />
                        <span>Copié</span>
                      </>
                    ) : (
                      <>
                        <ClipboardCopy className="w-3.5 h-3.5" />
                        <span>Copier texte</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}
          </div>
        </aside>

        {/* Main Workspace */}
        <div className="flex-grow min-w-0 w-full">
          {!sheet ? (
            <div className="bg-white border border-slate-200 rounded-2xl p-12 md:p-16 text-center flex flex-col items-center justify-center min-h-[600px]">
              <div className="w-16 h-16 bg-indigo-50 border border-indigo-100 rounded-2xl flex items-center justify-center text-indigo-700 mb-6">
                <BookOpen className="w-8 h-8" />
              </div>
              <h3 className="text-2xl font-bold text-slate-900 mb-3 text-balance">
                Atelier Web de Conception Pédagogique
              </h3>
              <p className="text-slate-600 max-w-lg leading-relaxed text-sm mb-8">
                Renseignez la discipline et le titre de votre séance à gauche pour
                générer automatiquement la fiche complète (CB, Palier, OA, OS et
                déroulement en 5 étapes APC), ou démarrez avec une fiche vierge.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs text-slate-500">
                <span>Public Sénégal (CI–CM2)</span>
                <span aria-hidden="true">·</span>
                <span>Enseignement Franco-Arabe</span>
                <span aria-hidden="true">·</span>
                <span>Anglais Élémentaire</span>
                <span aria-hidden="true">·</span>
                <span>Export A4 / PDF / Word</span>
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              {/* View Mode Switcher */}
              <div className="flex flex-wrap items-center justify-between gap-4 no-print">
                <div className="inline-flex flex-wrap items-center p-1 bg-slate-200/70 rounded-lg max-w-full">
                  <button
                    onClick={() => setViewMode('edit')}
                    className={`px-4 py-2 rounded-md text-xs font-semibold transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0 ${
                      viewMode === 'edit'
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <Pencil className="w-3.5 h-3.5" />
                    Édition
                  </button>
                  <button
                    onClick={() => setViewMode('split')}
                    className={`hidden xl:inline-flex px-4 py-2 rounded-md text-xs font-semibold transition-colors items-center gap-2 whitespace-nowrap shrink-0 ${
                      viewMode === 'split'
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <Columns2 className="w-3.5 h-3.5" />
                    Côte-à-côte
                  </button>
                  <button
                    onClick={() => setViewMode('preview')}
                    className={`px-4 py-2 rounded-md text-xs font-semibold transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0 ${
                      viewMode === 'preview'
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <Eye className="w-3.5 h-3.5" />
                    Aperçu A4
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <p className="text-xs text-slate-500 hidden sm:block">
                    Conforme CEB Sénégal · {sheet.steps.length} étapes
                  </p>
                  <button
                    type="button"
                    onClick={exportToPDF}
                    disabled={pdfLoading}
                    className="px-4 py-2 bg-indigo-700 text-white rounded-lg text-xs font-semibold hover:bg-indigo-800 transition-colors disabled:opacity-60 inline-flex items-center gap-2 whitespace-nowrap shrink-0"
                  >
                    {pdfLoading ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        <span>Export PDF...</span>
                      </>
                    ) : (
                      <>
                        <FileDown className="w-3.5 h-3.5" />
                        <span>Exporter en PDF</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              <div
                className={
                  viewMode === 'split'
                    ? 'grid grid-cols-1 xl:grid-cols-2 gap-6 items-start'
                    : ''
                }
              >
                {/* Editable Form View */}
                {(viewMode === 'edit' || viewMode === 'split') && (
                  <div
                    className="bg-white border border-slate-200 rounded-2xl p-6 md:p-8 space-y-8 no-print"
                    dir={editorDir}
                  >
                    {/* Title & Curricular Metadata */}
                    <div className="space-y-5">
                      <div>
                        <label className="block text-xs font-semibold text-slate-500 mb-1.5">
                          Titre de la séance
                        </label>
                        <input
                          className="text-2xl font-bold text-slate-900 w-full pb-2 border-b border-slate-200 focus:border-indigo-600 outline-none bg-transparent transition-colors"
                          value={sheet.title}
                          onChange={e =>
                            setSheet({ ...sheet, title: e.target.value })
                          }
                        />
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-semibold text-slate-600 mb-1">
                            Domaine
                          </label>
                          <input
                            className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-900 focus:bg-white focus:border-indigo-600 outline-none"
                            value={sheet.domain}
                            onChange={e =>
                              setSheet({ ...sheet, domain: e.target.value })
                            }
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-slate-600 mb-1">
                            Sous-domaine
                          </label>
                          <input
                            className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-900 focus:bg-white focus:border-indigo-600 outline-none"
                            value={sheet.subDomain}
                            onChange={e =>
                              setSheet({ ...sheet, subDomain: e.target.value })
                            }
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-slate-600 mb-1">
                            Discipline
                          </label>
                          <input
                            className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-900 focus:bg-white focus:border-indigo-600 outline-none"
                            value={sheet.discipline || ''}
                            onChange={e =>
                              setSheet({ ...sheet, discipline: e.target.value })
                            }
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-slate-600 mb-1">
                            Activité
                          </label>
                          <input
                            className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-900 focus:bg-white focus:border-indigo-600 outline-none"
                            value={sheet.subject}
                            onChange={e =>
                              setSheet({ ...sheet, subject: e.target.value })
                            }
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-semibold text-slate-600 mb-1">
                            Palier
                          </label>
                          <input
                            className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-900 focus:bg-white focus:border-indigo-600 outline-none"
                            value={sheet.level}
                            onChange={e =>
                              setSheet({ ...sheet, level: e.target.value })
                            }
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-slate-600 mb-1">
                            Durée
                          </label>
                          <input
                            className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-900 focus:bg-white focus:border-indigo-600 outline-none"
                            value={sheet.duration}
                            onChange={e =>
                              setSheet({ ...sheet, duration: e.target.value })
                            }
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-600 mb-1">
                          Compétence de Base (CB)
                        </label>
                        <textarea
                          rows={2}
                          className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-800 focus:bg-white focus:border-indigo-600 outline-none leading-relaxed"
                          value={sheet.competence}
                          onChange={e =>
                            setSheet({ ...sheet, competence: e.target.value })
                          }
                        />
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-semibold text-slate-600 mb-1">
                            Objectif d'Apprentissage (OA)
                          </label>
                          <textarea
                            rows={2}
                            className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-800 focus:bg-white focus:border-indigo-600 outline-none leading-relaxed"
                            value={sheet.oa}
                            onChange={e =>
                              setSheet({ ...sheet, oa: e.target.value })
                            }
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-indigo-700 mb-1">
                            Objectif Spécifique (OS)
                          </label>
                          <textarea
                            rows={2}
                            className="w-full px-3.5 py-2.5 bg-indigo-50/40 border border-indigo-200 rounded-lg text-sm font-medium text-slate-900 focus:bg-white focus:border-indigo-600 outline-none leading-relaxed"
                            value={sheet.specificObjective}
                            onChange={e =>
                              setSheet({
                                ...sheet,
                                specificObjective: e.target.value,
                              })
                            }
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div>
                          <label className="block text-xs font-semibold text-slate-600 mb-1">
                            Matériel collectif
                          </label>
                          <input
                            className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-800 focus:bg-white focus:border-indigo-600 outline-none"
                            value={sheet.material?.collective || ''}
                            onChange={e =>
                              setSheet({
                                ...sheet,
                                material: {
                                  ...sheet.material,
                                  collective: e.target.value,
                                },
                              })
                            }
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-slate-600 mb-1">
                            Matériel individuel
                          </label>
                          <input
                            className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-800 focus:bg-white focus:border-indigo-600 outline-none"
                            value={sheet.material?.individual || ''}
                            onChange={e =>
                              setSheet({
                                ...sheet,
                                material: {
                                  ...sheet.material,
                                  individual: e.target.value,
                                },
                              })
                            }
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-slate-600 mb-1">
                            Référence
                          </label>
                          <input
                            className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-800 focus:bg-white focus:border-indigo-600 outline-none"
                            value={sheet.reference || ''}
                            onChange={e =>
                              setSheet({ ...sheet, reference: e.target.value })
                            }
                          />
                        </div>
                      </div>
                    </div>

                    {/* Steps Section */}
                    <section className="pt-6 border-t border-slate-200 space-y-5">
                      <div className="flex items-center justify-between gap-4">
                        <div>
                          <h4 className="text-base font-bold text-slate-900">
                            Déroulement de la séquence
                          </h4>
                          <p className="text-xs text-slate-500">
                            Étapes pédagogiques, activités du maître et des élèves
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={addStep}
                          className="px-3 py-2 bg-slate-900 text-white rounded-lg text-xs font-semibold hover:bg-slate-800 transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          Ajouter une étape
                        </button>
                      </div>

                      <div className="space-y-4">
                        {sheet.steps.map((step, idx) => (
                          <div
                            key={idx}
                            className="border border-slate-200 rounded-xl p-5 space-y-4 bg-slate-50/50"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-3">
                              <div className="flex items-center gap-3 flex-grow min-w-0">
                                <span className="w-7 h-7 bg-slate-900 text-white rounded-md flex items-center justify-center text-xs font-bold tabular-nums shrink-0">
                                  {idx + 1}
                                </span>
                                <input
                                  className="font-bold text-slate-900 bg-transparent border-b border-transparent focus:border-indigo-600 outline-none w-full text-sm"
                                  value={step.name}
                                  onChange={e => {
                                    const newSteps = [...sheet.steps];
                                    newSteps[idx] = {
                                      ...newSteps[idx],
                                      name: e.target.value,
                                    };
                                    setSheet({ ...sheet, steps: newSteps });
                                  }}
                                />
                              </div>

                              <div className="flex items-center gap-1 shrink-0">
                                <button
                                  type="button"
                                  onClick={() => moveStep(idx, -1)}
                                  disabled={idx === 0}
                                  aria-label="Monter l'étape"
                                  className="p-1.5 text-slate-500 hover:text-slate-900 disabled:opacity-30 rounded-md hover:bg-slate-200/60"
                                >
                                  <ArrowUp className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => moveStep(idx, 1)}
                                  disabled={idx === sheet.steps.length - 1}
                                  aria-label="Descendre l'étape"
                                  className="p-1.5 text-slate-500 hover:text-slate-900 disabled:opacity-30 rounded-md hover:bg-slate-200/60"
                                >
                                  <ArrowDown className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => removeStep(idx)}
                                  disabled={sheet.steps.length <= 1}
                                  aria-label="Supprimer l'étape"
                                  className="p-1.5 text-slate-500 hover:text-rose-700 disabled:opacity-30 rounded-md hover:bg-rose-50"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>

                            <div>
                              <label className="block text-xs font-medium text-slate-500 mb-1">
                                Objectif intermédiaire (O.P.I)
                              </label>
                              <input
                                className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs text-slate-700 focus:border-indigo-600 outline-none"
                                value={step.objective}
                                onChange={e => {
                                  const newSteps = [...sheet.steps];
                                  newSteps[idx] = {
                                    ...newSteps[idx],
                                    objective: e.target.value,
                                  };
                                  setSheet({ ...sheet, steps: newSteps });
                                }}
                              />
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              <div>
                                <label className="block text-xs font-semibold text-slate-700 mb-1">
                                  Activités du Maître
                                </label>
                                <textarea
                                  rows={4}
                                  className="w-full bg-white border border-slate-200 rounded-lg p-3 text-sm leading-relaxed text-slate-800 focus:border-indigo-600 outline-none"
                                  value={step.teacherActivity}
                                  onChange={e => {
                                    const newSteps = [...sheet.steps];
                                    newSteps[idx] = {
                                      ...newSteps[idx],
                                      teacherActivity: e.target.value,
                                    };
                                    setSheet({ ...sheet, steps: newSteps });
                                  }}
                                />
                              </div>
                              <div>
                                <label className="block text-xs font-semibold text-slate-700 mb-1">
                                  Activités des Élèves
                                </label>
                                <textarea
                                  rows={4}
                                  className="w-full bg-white border border-slate-200 rounded-lg p-3 text-sm leading-relaxed text-slate-800 focus:border-indigo-600 outline-none"
                                  value={step.studentActivity}
                                  onChange={e => {
                                    const newSteps = [...sheet.steps];
                                    newSteps[idx] = {
                                      ...newSteps[idx],
                                      studentActivity: e.target.value,
                                    };
                                    setSheet({ ...sheet, steps: newSteps });
                                  }}
                                />
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </section>
                  </div>
                )}

                {/* Live A4 Preview Pane */}
                {(viewMode === 'preview' || viewMode === 'split') && (
                  <div
                    className={`bg-slate-200/80 border border-slate-200 rounded-2xl p-4 md:p-6 overflow-x-auto print:bg-white print:border-none print:p-0 ${
                      viewMode === 'split' ? 'xl:sticky xl:top-24 xl:max-h-[calc(100vh-7rem)] xl:overflow-y-auto' : ''
                    }`}
                  >
                    <div
                      ref={previewRef}
                      className="mx-auto shadow-lg bg-white print:shadow-none"
                    >
                      <SheetPreview sheet={sheet} />
                    </div>
                  </div>
                )}

                {/* Hidden preview ref when in pure edit mode so Word export still works */}
                {viewMode === 'edit' && (
                  <div className="hidden" aria-hidden="true">
                    <div ref={previewRef}>
                      <SheetPreview sheet={sheet} />
                    </div>
                  </div>
                )}

                {/* Dedicated offscreen A4 container for reliable html2pdf.js capture in any view mode */}
                <div
                  className="fixed -left-[10000px] top-0 w-[210mm] bg-white pointer-events-none no-print"
                  aria-hidden="true"
                >
                  <div ref={pdfCaptureRef}>
                    <SheetPreview sheet={sheet} />
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SheetEditor;
