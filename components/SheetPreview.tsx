import React from 'react';
import { PedagogicalSheet } from '../types';

interface SheetPreviewProps {
  sheet: PedagogicalSheet;
}

const SheetPreview: React.FC<SheetPreviewProps> = ({ sheet }) => {
  const isArabic =
    /[\u0600-\u06FF]/.test(sheet.title) ||
    /[\u0600-\u06FF]/.test(sheet.competence) ||
    /[\u0600-\u06FF]/.test(sheet.oa);
  const dir = isArabic ? 'rtl' : 'ltr';
  const textAlign = isArabic ? 'text-right' : 'text-left';
  const fontFamily = isArabic
    ? "'Amiri', 'Traditional Arabic', serif"
    : "'DM Sans', Arial, sans-serif";

  return (
    <div
      className="sheet-container bg-[#ffffff] p-8 print:p-0 text-[#0f172a] min-h-[1080px] flex flex-col mx-auto"
      dir={dir}
      style={{
        width: '100%',
        maxWidth: '210mm',
        fontFamily,
        backgroundColor: '#ffffff',
        color: '#0f172a',
      }}
    >
      {/* En-tête Institutionnel */}
      <div
        className={`flex justify-between items-start border-b-2 border-[#000000] pb-4 mb-5 ${
          isArabic ? 'flex-row-reverse' : ''
        }`}
      >
        <div className={`text-[10px] font-semibold uppercase space-y-1 ${textAlign} w-1/3`}>
          <p>République du Sénégal</p>
          <p>Ministère de l'Éducation Nationale</p>
          <p>IEF : .............................................</p>
          <p>École : .........................................</p>
        </div>
        <div className="text-center w-1/3">
          <div className="inline-block border-2 border-[#000000] px-4 py-2 mb-1.5">
            <h1 className="text-base font-extrabold uppercase leading-tight tracking-tight">
              FICHE DE PRÉPARATION
            </h1>
          </div>
          <p className="text-[10px] font-bold uppercase tracking-wider text-[#334155] print:text-[#000000]">
            Approche Par les Compétences (CEB)
          </p>
        </div>
        <div
          className={`text-[10px] font-semibold uppercase space-y-1 ${
            isArabic ? 'text-left' : 'text-right'
          } w-1/3 tabular-nums`}
        >
          <p className="text-[11px] font-extrabold">Classe : {sheet.gradeLevel}</p>
          <p>Effectif : ....... G : .... F : ....</p>
          <p>Date : {new Date(sheet.createdAt).toLocaleDateString('fr-FR')}</p>
        </div>
      </div>

      {/* Cadre Curriculaire */}
      <div className="mb-5 border border-[#000000]">
        <div
          className={`grid grid-cols-2 border-b border-[#000000] p-3 bg-[#f8fafc] print:bg-[#ffffff] ${textAlign} text-[11px] gap-y-2 gap-x-4`}
        >
          <div>
            <span className="font-bold">DOMAINE :</span>{' '}
            <span className="uppercase">{sheet.domain || '—'}</span>
          </div>
          <div>
            <span className="font-bold">SOUS-DOMAINE :</span>{' '}
            <span className="uppercase">{sheet.subDomain || '—'}</span>
          </div>
          <div>
            <span className="font-bold">DISCIPLINE :</span>{' '}
            <span className="uppercase">{sheet.discipline || '/'}</span>
          </div>
          <div>
            <span className="font-bold">ACTIVITÉ :</span>{' '}
            <span className="uppercase">{sheet.subject || '—'}</span>
          </div>
        </div>

        <div className={`p-4 ${textAlign} space-y-3`}>
          <div className="flex items-baseline gap-2.5">
            <span className="font-bold text-[11px] uppercase whitespace-nowrap bg-[#0f172a] text-[#ffffff] print:bg-[#000000] px-2 py-0.5">
              TITRE :
            </span>
            <span className="font-extrabold text-[14px] uppercase">
              {sheet.title}
            </span>
          </div>

          <div className="text-[11px] leading-relaxed">
            <span className="font-bold uppercase text-[#0f172a]">
              Compétence de Base (CB) :
            </span>
            <p className="mt-1 text-[#1e293b] italic">{sheet.competence}</p>
          </div>

          <div className="grid grid-cols-2 gap-4 text-[11px]">
            <div className="bg-[#f8fafc] print:bg-transparent p-2.5 border border-[#cbd5e1] print:border-[#000000]">
              <span className="font-bold uppercase block border-b border-[#cbd5e1] print:border-[#000000] pb-1 mb-1">
                Palier :
              </span>
              <span>{sheet.level}</span>
            </div>
            <div className="bg-[#f8fafc] print:bg-transparent p-2.5 border border-[#cbd5e1] print:border-[#000000]">
              <span className="font-bold uppercase block border-b border-[#cbd5e1] print:border-[#000000] pb-1 mb-1">
                Objectif d'Apprentissage (OA) :
              </span>
              <span>{sheet.oa}</span>
            </div>
          </div>

          {sheet.contentSummary && (
            <div className="text-[11px] bg-[#f8fafc] print:bg-transparent p-2.5 border border-[#cbd5e1] print:border-[#000000]">
              <span className="font-bold uppercase">Contenu : </span>
              <span>{sheet.contentSummary}</span>
            </div>
          )}

          <div className="bg-[#0f172a] text-[#ffffff] print:bg-[#f1f5f9] print:text-[#000000] print:border print:border-[#000000] p-3">
            <span className="font-bold uppercase text-[10px] tracking-wide">
              Objectif Spécifique (OS) :
            </span>
            <p className="font-semibold text-[12px] mt-1">{sheet.specificObjective}</p>
          </div>
        </div>
      </div>

      {/* Intrants */}
      <div
        className={`grid grid-cols-4 text-[10px] font-semibold border border-[#000000] mb-5 bg-[#f8fafc] print:bg-[#ffffff] ${
          isArabic ? 'flex-row-reverse' : ''
        }`}
      >
        <div className="border-r border-[#000000] p-2.5 text-center flex flex-col justify-center">
          <span className="text-[9px] uppercase text-[#64748b] print:text-[#000000]">
            Durée
          </span>
          <span className="text-[11px] font-bold tabular-nums mt-0.5">
            {sheet.duration}
          </span>
        </div>
        <div className="border-r border-[#000000] p-2.5 text-center flex flex-col justify-center col-span-2">
          <span className="text-[9px] uppercase text-[#64748b] print:text-[#000000]">
            Matériel / Supports
          </span>
          <span className="mt-0.5">
            Coll. : {sheet.material?.collective || 'Tableau, craies, guide CEB'}
            {sheet.material?.individual
              ? ` · Ind. : ${sheet.material.individual}`
              : ''}
          </span>
        </div>
        <div className="p-2.5 text-center flex flex-col justify-center">
          <span className="text-[9px] uppercase text-[#64748b] print:text-[#000000]">
            Référence
          </span>
          <span className="mt-0.5">{sheet.reference || 'Guide Pédagogique'}</span>
        </div>
      </div>

      {/* Tableau de Déroulement */}
      <div className="flex-grow">
        <table className="w-full border-collapse border border-[#000000] text-[11px]" dir={dir}>
          <thead>
            <tr className="bg-[#0f172a] text-[#ffffff] print:bg-[#e2e8f0] print:text-[#000000] font-bold uppercase text-[10px]">
              <th className="p-3 w-[15%] border border-[#000000] text-center">Étapes</th>
              <th className="p-3 w-[17%] border border-[#000000] text-center">
                O.P.I / Objectifs
              </th>
              <th className="p-3 w-[34%] border border-[#000000]">
                Activités du Maître
              </th>
              <th className="p-3 w-[34%] border border-[#000000]">
                Activités des Élèves
              </th>
            </tr>
          </thead>
          <tbody>
            {sheet.steps.map((step, idx) => (
              <tr key={idx} className="align-top break-inside-avoid">
                <td
                  className={`p-3 font-bold uppercase text-[10px] bg-[#f8fafc] print:bg-transparent border border-[#000000] ${textAlign}`}
                >
                  {step.name}
                </td>
                <td
                  className={`p-3 text-[10px] italic border border-[#000000] ${textAlign}`}
                >
                  {step.objective}
                </td>
                <td
                  className={`p-3 text-[11px] leading-relaxed border border-[#000000] whitespace-pre-line ${textAlign}`}
                >
                  {step.teacherActivity}
                </td>
                <td
                  className={`p-3 text-[11px] leading-relaxed border border-[#000000] whitespace-pre-line ${textAlign}`}
                >
                  {step.studentActivity}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Observations */}
      <div className="mt-5 border border-[#000000] p-3 text-[10px] h-20 relative">
        <span className="font-bold uppercase bg-[#ffffff] px-1.5 -mt-5 inline-block border border-[#000000] text-[9px]">
          Observations du Directeur / IEF :
        </span>
      </div>

      {/* Signatures */}
      <div
        className={`mt-6 grid grid-cols-2 gap-16 px-12 text-[11px] font-bold uppercase text-center ${
          isArabic ? 'flex-row-reverse' : ''
        }`}
      >
        <div className="space-y-12">
          <p className="underline underline-offset-4">L'Enseignant</p>
          <div className="h-8 border-b border-dashed border-[#cbd5e1] print:border-none" />
        </div>
        <div className="space-y-12">
          <p className="underline underline-offset-4">Visa Direction / IEF</p>
          <div className="h-8 border-b border-dashed border-[#cbd5e1] print:border-none" />
        </div>
      </div>

      <footer className="mt-auto pt-6 text-center text-[9px] text-[#94a3b8] font-medium tracking-wider no-print border-t border-[#f1f5f9]">
        KABO GenFiches AI 2.0 · Fiche Pédagogique Officielle CEB Sénégal
      </footer>
    </div>
  );
};

export default SheetPreview;
