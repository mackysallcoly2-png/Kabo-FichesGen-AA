import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, BookOpen, Search } from 'lucide-react';
import { CEB_DOMAINS } from '../data/cebCurriculum';

const CurriculumGuide: React.FC = () => {
  const navigate = useNavigate();
  const [selectedDomain, setSelectedDomain] = useState<string>('all');
  const [query, setQuery] = useState('');

  const filteredDomains = CEB_DOMAINS.filter(
    domain => selectedDomain === 'all' || domain.id === selectedDomain
  )
    .map(domain => ({
      ...domain,
      activities: domain.activities.filter(act => {
        if (!query.trim()) return true;
        const q = query.toLowerCase();
        return (
          act.name.toLowerCase().includes(q) ||
          act.subDomain.toLowerCase().includes(q) ||
          act.competenceSummary.toLowerCase().includes(q) ||
          act.sampleTopics.some(
            t => t.topic.toLowerCase().includes(q) || t.gradeLevel.toLowerCase().includes(q)
          )
        );
      }),
    }))
    .filter(domain => domain.activities.length > 0);

  const launchEditor = (activityName: string, gradeLevel = 'CM2', topic = '', language = 'Français') => {
    const params = new URLSearchParams({
      activity: activityName,
      gradeLevel,
      topic,
      language,
    });
    navigate(`/create?${params.toString()}`);
  };

  return (
    <div className="max-w-7xl mx-auto px-6 py-10">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-slate-200">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold text-indigo-700 tracking-wide mb-2">
            Ministère de l'Éducation Nationale · Sénégal
          </p>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight text-balance">
            Référentiel Curriculaire CEB &amp; APC
          </h1>
          <p className="text-slate-600 mt-2 text-base leading-relaxed">
            Explorez les domaines, sous-domaines et activités officielles des étapes 1, 2 et 3 pour
            lancer directement une fiche pré-configurée.
          </p>
        </div>

        <div className="w-full lg:w-80 relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Filtrer une activité ou leçon..."
            className="w-full bg-white border border-slate-200 rounded-xl py-2.5 pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-600/20 focus:border-indigo-600 transition-colors"
          />
        </div>
      </div>

      {/* Domain filter segmented tabs */}
      <div className="flex flex-wrap items-center gap-1.5 py-6">
        <button
          onClick={() => setSelectedDomain('all')}
          className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
            selectedDomain === 'all'
              ? 'bg-slate-900 text-white'
              : 'bg-white border border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          Tous les domaines
        </button>
        {CEB_DOMAINS.map(domain => (
          <button
            key={domain.id}
            onClick={() => setSelectedDomain(domain.id)}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              selectedDomain === domain.id
                ? 'bg-slate-900 text-white'
                : 'bg-white border border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            {domain.name.split(' (')[0]}
          </button>
        ))}
      </div>

      {filteredDomains.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center mt-4">
          <BookOpen className="w-8 h-8 text-slate-300 mx-auto mb-3" />
          <p className="text-base font-semibold text-slate-900">Aucune activité correspondante</p>
          <p className="text-sm text-slate-500 mt-1">
            Essayez un autre mot-clé ou réinitialisez le filtre de domaine.
          </p>
        </div>
      ) : (
        <div className="space-y-10 mt-2">
          {filteredDomains.map((domain, dIndex) => (
            <section key={domain.id} className="space-y-5">
              <div className="flex flex-col md:flex-row md:items-baseline justify-between gap-2 pb-3 border-b border-slate-200">
                <div>
                  <h2 className="text-xl font-bold text-slate-900">
                    {String(dIndex + 1).padStart(2, '0')}. {domain.name}
                  </h2>
                  <p className="text-sm text-slate-500 mt-1">{domain.description}</p>
                </div>
                <span className="text-xs font-medium text-slate-500 tabular-nums whitespace-nowrap shrink-0">
                  {domain.activities.length} activités
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {domain.activities.map(activity => {
                  const isArabicActivity =
                    activity.id === 'fiqh' || activity.id === 'nahw';
                  const isEnglishActivity = activity.id === 'anglais';
                  const defaultLang = isArabicActivity
                    ? 'Arabe'
                    : isEnglishActivity
                    ? 'Anglais'
                    : 'Français';

                  return (
                    <div
                      key={activity.id}
                      className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between hover:border-slate-300 transition-colors"
                    >
                      <div>
                        <div className="text-xs text-slate-500 mb-2 flex items-center gap-1.5 flex-wrap">
                          <span>{activity.subDomain}</span>
                          <span aria-hidden="true">·</span>
                          <span>{activity.cycles.length} étapes</span>
                        </div>

                        <h3 className="text-lg font-bold text-slate-900 mb-2">
                          {activity.name}
                        </h3>

                        <p className="text-sm text-slate-600 leading-relaxed mb-5">
                          {activity.competenceSummary}
                        </p>

                        <div className="space-y-2.5 pt-4 border-t border-slate-100">
                          <p className="text-xs font-semibold text-slate-500">
                            Exemples de séances :
                          </p>
                          {activity.sampleTopics.map((sample, idx) => (
                            <button
                              key={idx}
                              onClick={() =>
                                launchEditor(
                                  activity.name,
                                  sample.gradeLevel,
                                  sample.topic,
                                  defaultLang
                                )
                              }
                              className="w-full text-left group p-2.5 rounded-lg bg-slate-50 hover:bg-indigo-50/70 transition-colors flex items-start justify-between gap-3"
                            >
                              <div className="min-w-0">
                                <span className="text-xs font-semibold text-indigo-700 mr-2 tabular-nums">
                                  {sample.gradeLevel}
                                </span>
                                <span className="text-xs font-medium text-slate-800 group-hover:text-indigo-900">
                                  {sample.topic}
                                </span>
                              </div>
                              <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-indigo-700 shrink-0 mt-0.5" />
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="pt-5 mt-5 border-t border-slate-100 flex items-center justify-between">
                        <span className="text-xs text-slate-500">
                          {activity.cycles[0].split(' ')[0]}–{activity.cycles[activity.cycles.length - 1].split(' ')[1]}
                        </span>
                        <button
                          onClick={() =>
                            launchEditor(activity.name, 'CM2', '', defaultLang)
                          }
                          className="text-xs font-semibold text-indigo-700 hover:text-indigo-900 inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
                        >
                          Préparer cette activité
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
};

export default CurriculumGuide;
