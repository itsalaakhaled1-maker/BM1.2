'use client';

import { useRef, useState } from 'react';
import { usePDF } from 'react-to-pdf';
import { useBenchmarkStore } from '@/hooks/useBenchmarkStore';
import { generateReport } from '@/app/actions';
import { 
  FileText, ArrowLeft, RotateCcw, CheckCircle, Lightbulb, Target, 
  BookOpen, TrendingUp, Award, Calendar, Shield, AlertTriangle, 
  BarChart3, Layers, Clock, Users, Zap, ChevronRight, Flag, Building2, 
  Globe, MapPin, Users2, CalendarDays, ChevronLeft, Copy, Check, 
  GraduationCap, Briefcase, Search, Microscope, Landmark, Factory,
  AlertOctagon, BrainCircuit, ArrowUpRight, ClipboardList, Table,
  Hash, FileSpreadsheet, BookMarked, Gavel, Wrench, GraduationCap as EduIcon,
  History, TrendingUp as TrendIcon, UsersRound, DollarSign, ShieldAlert,
  Crosshair, Workflow, BookCheck
} from 'lucide-react';

const REPORT_TEMPLATES = [
  { id: 'academic', name: 'تقرير أكاديمي', icon: GraduationCap, desc: 'مناسب للطلاب والباحثين' },
  { id: 'administrative', name: 'تقرير إداري', icon: Briefcase, desc: 'مناسب للموظفين والمديرين' },
  { id: 'executive', name: 'ملخص تنفيذي', icon: FileText, desc: 'ملخص موجز للقرارات السريعة' },
  { id: 'presentation', name: 'عرض بوربوينت', icon: Layers, desc: 'شرائح جاهزة للعرض' },
  { id: 'comparison', name: 'دراسة مقارنة', icon: Search, desc: 'تحليل مقارن مفصل' },
  { id: 'action-plan', name: 'خطة عمل', icon: Calendar, desc: 'خطة تنفيذية تفصيلية' },
];

export function Step3_Report() {
  const { initiative, practices, kpis, report, setReport, setLoading, setError, setStep, reset } = useBenchmarkStore();
  const reportRef = useRef<HTMLDivElement>(null);
  const [selectedTemplate, setSelectedTemplate] = useState('academic');
  const [copied, setCopied] = useState(false);

  const selectedPractice = practices.find(p => p.selected);
  const referenceOrgName = selectedPractice?.org || initiative.referenceOrg?.name || 'غير محدد';

  const handleGenerate = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await generateReport(
        initiative,
        practices.filter(p => p.selected),
        kpis.filter(k => k.selected),
        selectedTemplate
      );
      setReport(result);
    } catch (err: any) {
      setError(err.message || 'حدث خطأ أثناء إنشاء التقرير');
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async () => {
    if (!report) return;
    const text = JSON.stringify(report, null, 2);
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const { toPDF, targetRef } = usePDF({
    filename: `benchmark-report-${report?.refNum || 'BM-2026-0000'}.pdf`,
    page: { format: 'A4', margin: 0 },
    method: 'save',
  });

  if (!report) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <button onClick={() => setStep(2)} className="flex items-center gap-2 text-sm text-slate-500 hover:text-slate-700 transition-colors">
            <ChevronLeft className="w-4 h-4" />
            العودة للمؤشرات
          </button>
          <button onClick={reset} className="flex items-center gap-2 text-sm text-red-500 hover:text-red-700 transition-colors">
            <RotateCcw className="w-4 h-4" />
            البدء من جديد
          </button>
        </div>

        <div className="text-center space-y-4">
          <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mx-auto">
            <FileText className="w-10 h-10 text-slate-600" />
          </div>
          <h2 className="text-2xl font-bold text-slate-800">إنشاء التقرير النهائي</h2>
          <p className="text-slate-500 max-w-lg mx-auto">
            اختر قالب التقرير المناسب ثم اضغط على إنشاء التقرير للحصول على تقرير مقارنة معيارية شامل ومفصل
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {REPORT_TEMPLATES.map((template) => {
            const Icon = template.icon;
            return (
              <button key={template.id} onClick={() => setSelectedTemplate(template.id)}
                className={`p-4 rounded-xl border-2 text-right transition-all ${selectedTemplate === template.id ? 'border-slate-800 bg-slate-50' : 'border-slate-200 hover:border-slate-300 bg-white'}`}>
                <div className="flex items-start gap-3">
                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${selectedTemplate === template.id ? 'bg-slate-200' : 'bg-slate-100'}`}>
                    <Icon className={`w-5 h-5 ${selectedTemplate === template.id ? 'text-slate-800' : 'text-slate-500'}`} />
                  </div>
                  <div>
                    <h3 className="font-semibold text-slate-800">{template.name}</h3>
                    <p className="text-sm text-slate-500">{template.desc}</p>
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        <div className="flex justify-center pt-4">
          <button onClick={handleGenerate} className="bg-slate-800 hover:bg-slate-900 text-white px-8 py-3 rounded-xl font-semibold text-lg transition-colors flex items-center gap-2">
            <FileText className="w-5 h-5" />
            إنشاء التقرير الشامل
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6" ref={reportRef}>
      <style>{`
        @media print, screen {
          .pdf-avoid-break { page-break-inside: avoid !important; break-inside: avoid !important; }
          .pdf-page-break { page-break-before: always !important; break-before: page !important; }
          [ref="targetRef"] *, .report-content *, .report-content { direction: rtl !important; text-align: right !important; }
          .report-content [lang="en"], .report-content code, .report-content .ltr { direction: ltr !important; text-align: left !important; }
        }
      `}</style>

      <div className="flex items-center justify-between flex-wrap gap-4 print:hidden">
        <div className="flex items-center gap-3">
          <button onClick={() => setStep(2)} className="flex items-center gap-2 text-sm text-slate-500 hover:text-slate-700 transition-colors">
            <ChevronLeft className="w-4 h-4" /> العودة
          </button>
          <h2 className="text-xl font-bold text-slate-800">تقرير المقارنة المعيارية</h2>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={handleCopy} className="flex items-center gap-2 px-3 py-2 text-sm border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors">
            {copied ? <Check className="w-4 h-4 text-slate-600" /> : <Copy className="w-4 h-4" />}
            {copied ? 'تم النسخ' : 'نسخ'}
          </button>
          <button onClick={() => toPDF()} className="flex items-center gap-2 px-3 py-2 text-sm border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors">
            <FileText className="w-4 h-4" /> تنزيل PDF
          </button>
        </div>
      </div>

      <div ref={targetRef} className="report-content bg-white rounded-none border border-slate-300 overflow-hidden print:border-none print:shadow-none" style={{ direction: 'rtl', textAlign: 'right' }}>

        {/* Cover Page */}
        <div className="bg-white text-slate-900 p-8 text-center border-b border-slate-300 print:break-after-page">
          <h1 className="text-3xl font-bold mb-2 text-slate-900">تقرير المقارنة المعيارية المؤسسية</h1>
          <p className="text-slate-600 text-lg mb-6">{report.initiativeTitle}</p>
          <div className="inline-block border border-slate-300 rounded-xl p-4 text-right space-y-2">
            <p><span className="text-slate-500">الجهة المحلية:</span> {report.orgName}</p>
            <p><span className="text-slate-500">الجهة المرجعية:</span> {report.referenceOrgProfile.name}</p>
            <p><span className="text-slate-500">القطاع:</span> {report.sector}</p>
            <p><span className="text-slate-500">الرقم المرجعي:</span> {report.refNum}</p>
            <p><span className="text-slate-500">التاريخ:</span> {report.date}</p>
          </div>
        </div>

        <div className="p-8 space-y-8">

          {/* 01: Topic Introduction */}
          <section className="print:break-inside-avoid pdf-avoid-break">
            <h3 className="text-xl font-bold text-slate-900 mb-4 flex items-center gap-2 border-b border-slate-300 pb-2">
              <BookOpen className="w-5 h-5 text-slate-700" /> 01 المقدمة
            </h3>
            <div className="border border-slate-300 rounded-xl p-5 mb-4">
              <h4 className="font-bold text-slate-900 mb-3">نبذة عن {report.topicOverview?.name || report.initiativeTitle}</h4>
              <p className="text-slate-700 leading-relaxed mb-3">{report.topicOverview?.description || report.initiativeTitle}</p>
              {report.topicOverview?.strategicGoals?.length > 0 && (
                <div className="mb-2">
                  <strong className="text-slate-900">الأهداف الاستراتيجية:</strong>
                  <ul className="list-disc list-inside mr-4 mt-1">{report.topicOverview.strategicGoals.map((g, i) => <li key={i} className="text-slate-700">{g}</li>)}</ul>
                </div>
              )}
              {report.topicOverview?.keyFeatures?.length > 0 && (
                <div className="mb-2">
                  <strong className="text-slate-900">المميزات الرئيسية:</strong>
                  <ul className="list-disc list-inside mr-4 mt-1">{report.topicOverview.keyFeatures.map((f, i) => <li key={i} className="text-slate-700">{f}</li>)}</ul>
                </div>
              )}
              <p className="text-slate-700"><strong>النطاق:</strong> {report.topicOverview?.scope || 'غير محدد'}</p>
            </div>
            <div className="border border-slate-300 rounded-xl p-5 mb-4">
              <h4 className="font-bold text-slate-900 mb-3">نبذة عن {report.referenceOrgOverview?.name || report.referenceOrgProfile.name}</h4>
              <p className="text-slate-700 leading-relaxed mb-3">{report.referenceOrgOverview?.description || report.referenceOrgProfile.description}</p>
              {report.referenceOrgOverview?.strategicGoals?.length > 0 && (
                <div className="mb-2">
                  <strong className="text-slate-900">الأهداف الاستراتيجية:</strong>
                  <ul className="list-disc list-inside mr-4 mt-1">{report.referenceOrgOverview.strategicGoals.map((g, i) => <li key={i} className="text-slate-700">{g}</li>)}</ul>
                </div>
              )}
              {report.referenceOrgOverview?.keyFeatures?.length > 0 && (
                <div className="mb-2">
                  <strong className="text-slate-900">المميزات الرئيسية:</strong>
                  <ul className="list-disc list-inside mr-4 mt-1">{report.referenceOrgOverview.keyFeatures.map((f, i) => <li key={i} className="text-slate-700">{f}</li>)}</ul>
                </div>
              )}
              <p className="text-slate-700"><strong>النطاق:</strong> {report.referenceOrgOverview?.scope || 'غير محدد'}</p>
            </div>
            {report.comparisonAspects?.length > 0 && (
              <div className="border border-slate-300 rounded-xl overflow-hidden">
                <div className="bg-slate-100 p-3 border-b border-slate-300"><h4 className="font-bold text-slate-900">أوجه التشابه والاختلاف</h4></div>
                <table className="w-full text-sm">
                  <thead className="bg-slate-50"><tr><th className="p-3 text-right border-b border-slate-200 font-semibold">المعيار</th><th className="p-3 text-right border-b border-slate-200 font-semibold">{report.orgName}</th><th className="p-3 text-right border-b border-slate-200 font-semibold">{report.referenceOrgProfile.name}</th></tr></thead>
                  <tbody>{report.comparisonAspects.map((aspect, i) => (
                    <tr key={i} className="border-b border-slate-100"><td className="p-3 font-medium text-slate-900">{aspect.aspect}</td><td className="p-3 text-slate-700">{aspect.localValue}</td><td className="p-3 text-slate-700">{aspect.refValue}</td></tr>
                  ))}</tbody>
                </table>
              </div>
            )}
          </section>

          {/* 02: Administrative Data */}
          <section className="print:break-inside-avoid pdf-avoid-break">
            <h3 className="text-xl font-bold text-slate-900 mb-4 flex items-center gap-2 border-b border-slate-300 pb-2">
              <FileSpreadsheet className="w-5 h-5 text-slate-700" /> 02 البيانات الإدارية
            </h3>
            <div className="border border-slate-300 rounded-xl overflow-hidden">
              <table className="w-full text-sm">
                <tbody>
                  {[
                    ['رقم المقارنة', report.adminData?.refNum || report.refNum],
                    ['الإدارة', report.adminData?.department || 'غير محدد'],
                    ['الجهة', report.adminData?.org || report.orgName],
                    ['التاريخ', report.adminData?.date || report.date],
                    ['الربع', report.adminData?.quarter || 'غير محدد'],
                    ['الحالة', report.adminData?.status || 'غير محدد'],
                    ['المدة', report.adminData?.duration || 'غير محدد'],
                    ['الميزانية', report.adminData?.budget || 'غير محدد'],
                    ['جهة المقارنة', report.adminData?.comparisonOrg || report.referenceOrgProfile.name],
                  ].map(([label, value], i) => (
                    <tr key={i} className="border-b border-slate-200">
                      <td className="p-3 bg-slate-50 font-semibold text-slate-900 w-1/3">{label}</td>
                      <td className="p-3 text-slate-700">{value}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* 03: Executive Summary */}
          <section className="print:break-inside-avoid pdf-avoid-break">
            <h3 className="text-xl font-bold text-slate-900 mb-4 flex items-center gap-2 border-b border-slate-300 pb-2">
              <FileText className="w-5 h-5 text-slate-700" /> 03 الملخص التنفيذي
            </h3>
            <div className="border border-slate-300 rounded-xl p-5">
              <p className="text-slate-700 leading-relaxed whitespace-pre-line">{report.executiveSummary?.whyNow || report.executiveSummary?.whatFound || 'ملخص تنفيذي'}</p>
            </div>
          </section>

          {/* 04: Comparison Indicators */}
          <section className="print:break-inside-avoid pdf-avoid-break">
            <h3 className="text-xl font-bold text-slate-900 mb-4 flex items-center gap-2 border-b border-slate-300 pb-2">
              <BarChart3 className="w-5 h-5 text-slate-700" /> 04 بيانات المقارنة المعيارية
            </h3>
            <div className="border border-slate-300 rounded-xl overflow-hidden">
              <table className="w-full text-sm">
                <thead className="bg-slate-100"><tr><th className="p-3 text-right border-b border-slate-300 font-semibold">النوع</th><th className="p-3 text-right border-b border-slate-300 font-semibold">المجال</th><th className="p-3 text-right border-b border-slate-300 font-semibold">الوصف</th><th className="p-3 text-right border-b border-slate-300 font-semibold">الآلية</th><th className="p-3 text-right border-b border-slate-300 font-semibold">الغايات</th></tr></thead>
                <tbody>
                  {report.comparisonIndicators?.length > 0 ? report.comparisonIndicators.map((ind, i) => (
                    <tr key={i} className="border-b border-slate-100"><td className="p-3 font-medium text-slate-900">{ind.type}</td><td className="p-3 text-slate-700">{ind.domain}</td><td className="p-3 text-slate-700">{ind.description}</td><td className="p-3 text-slate-700">{ind.mechanism}</td><td className="p-3 text-slate-700">{ind.objectives}</td></tr>
                  )) : <tr><td colSpan={5} className="p-3 text-center text-slate-500">لا توجد مؤشرات معيارية</td></tr>}
                </tbody>
              </table>
            </div>
          </section>

          {/* 05: Reference Organization */}
          <section className="print:break-inside-avoid pdf-avoid-break">
            <h3 className="text-xl font-bold text-slate-900 mb-4 flex items-center gap-2 border-b border-slate-300 pb-2">
              <Building2 className="w-5 h-5 text-slate-700" /> 05 الجهة المقارنة
            </h3>
            <div className="border border-slate-300 rounded-xl overflow-hidden mb-4">
              <table className="w-full text-sm">
                <tbody>
                  {[
                    ['الجهة', report.referenceOrgData?.name || report.referenceOrgProfile.name],
                    ['الدولة', report.referenceOrgData?.country || report.referenceOrgProfile.location || 'غير محدد'],
                    ['سنة التأسيس', report.referenceOrgData?.year || report.referenceOrgProfile.yearEstablished || 'غير محدد'],
                    ['الموظفون', report.referenceOrgData?.employees || report.referenceOrgProfile.employees || 'غير محدد'],
                    ['النطاق', report.referenceOrgData?.scope || 'غير محدد'],
                    ['الحافلات', report.referenceOrgData?.buses || 'غير محدد'],
                    ['المسارات', report.referenceOrgData?.routes || 'غير محدد'],
                    ['المحطات', report.referenceOrgData?.stations || 'غير محدد'],
                  ].map(([label, value], i) => (
                    <tr key={i} className="border-b border-slate-200"><td className="p-3 bg-slate-50 font-semibold text-slate-900 w-1/3">{label}</td><td className="p-3 text-slate-700">{value}</td></tr>
                  ))}
                </tbody>
              </table>
            </div>
            {report.referenceOrgData?.selectionReasons?.length > 0 && (
              <div className="border border-slate-300 rounded-xl p-5">
                <h4 className="font-bold text-slate-900 mb-3">أسباب الاختيار</h4>
                <ul className="space-y-2">{report.referenceOrgData.selectionReasons.map((reason, i) => (
                  <li key={i} className="flex items-start gap-2"><CheckCircle className="w-5 h-5 text-slate-600 flex-shrink-0 mt-0.5" /><span className="text-slate-700 leading-relaxed">{reason}</span></li>
                ))}</ul>
              </div>
            )}
          </section>

          {/* 06: Regulatory Variables */}
          <section className="print:break-inside-avoid pdf-avoid-break">
            <h3 className="text-xl font-bold text-slate-900 mb-4 flex items-center gap-2 border-b border-slate-300 pb-2">
              <Gavel className="w-5 h-5 text-slate-700" /> 06 البارامترات والمتغيرات
            </h3>
            <div className="border border-slate-300 rounded-xl overflow-hidden">
              <table className="w-full text-sm">
                <thead className="bg-slate-100"><tr><th className="p-3 text-right border-b border-slate-300 font-semibold">المتغير</th><th className="p-3 text-right border-b border-slate-300 font-semibold">التعريف</th><th className="p-3 text-right border-b border-slate-300 font-semibold">المبرر</th><th className="p-3 text-right border-b border-slate-300 font-semibold">المصدر</th></tr></thead>
                <tbody>
                  {report.regulatoryVariables?.length > 0 ? report.regulatoryVariables.map((v, i) => (
                    <tr key={i} className="border-b border-slate-100"><td className="p-3 font-medium text-slate-900">{v.variable}</td><td className="p-3 text-slate-700">{v.definition}</td><td className="p-3 text-slate-700">{v.justification}</td><td className="p-3 text-slate-700">{v.source}</td></tr>
                  )) : <tr><td colSpan={4} className="p-3 text-center text-slate-500">لا توجد متغيرات</td></tr>}
                </tbody>
              </table>
            </div>
          </section>

          {/* 07: Best Practices */}
          <section>
            <h3 className="text-xl font-bold text-slate-900 mb-4 flex items-center gap-2 border-b border-slate-300 pb-2">
              <Award className="w-5 h-5 text-slate-700" /> 07 أفضل الممارسات
            </h3>
            <div className="space-y-6">
              {report.bestPractices?.length > 0 ? report.bestPractices.map((bp, i) => (
                <div key={bp.id || i} className="border border-slate-300 rounded-xl overflow-hidden print:break-inside-avoid pdf-avoid-break">
                  <div className="bg-slate-100 p-4 border-b border-slate-300"><h4 className="font-bold text-slate-900">{i + 1}. {bp.title}</h4></div>
                  <div className="p-4 space-y-3">
                    <div><h5 className="font-semibold text-slate-900 mb-1">الوصف:</h5><p className="text-slate-700 leading-relaxed">{bp.description}</p></div>
                    <div><h5 className="font-semibold text-slate-900 mb-1">الآلية:</h5><p className="text-slate-700 leading-relaxed">{bp.mechanism}</p></div>
                    <div><h5 className="font-semibold text-slate-900 mb-1">الأثر:</h5><p className="text-slate-700 leading-relaxed">{bp.impact}</p></div>
                    <div className="flex items-center gap-2 pt-2 border-t border-slate-200">
                      <span className="text-xs text-slate-500">المصدر:</span>
                      <a href={bp.sourceUrl} target="_blank" rel="noopener noreferrer" className="text-sm text-slate-600 hover:underline flex items-center gap-1"><Globe className="w-4 h-4" />{bp.sourceName}</a>
                    </div>
                  </div>
                </div>
              )) : <div className="border border-slate-300 rounded-xl p-5 text-center text-slate-500">لا توجد أفضل ممارسات</div>}
            </div>
          </section>

          {/* 08: Case Studies */}
          <section>
            <h3 className="text-xl font-bold text-slate-900 mb-4 flex items-center gap-2 border-b border-slate-300 pb-2">
              <BookMarked className="w-5 h-5 text-slate-700" /> 08 دراسات الحالة
            </h3>
            <div className="space-y-6">
              {report.caseStudies?.length > 0 ? report.caseStudies.map((cs, i) => (
                <div key={cs.id || i} className="border border-slate-300 rounded-xl overflow-hidden print:break-inside-avoid pdf-avoid-break">
                  <div className="bg-slate-100 p-4 border-b border-slate-300"><h4 className="font-bold text-slate-900">{i + 1}. {cs.title} — {cs.org} ({cs.country}, {cs.year})</h4></div>
                  <div className="p-4 space-y-3">
                    <div><h5 className="font-semibold text-slate-900 mb-1">التحدي:</h5><p className="text-slate-700 leading-relaxed">{cs.challenge}</p></div>
                    <div><h5 className="font-semibold text-slate-900 mb-1">الحل:</h5><p className="text-slate-700 leading-relaxed">{cs.solution}</p></div>
                    <div><h5 className="font-semibold text-slate-900 mb-1">النتائج:</h5><ul className="list-disc list-inside mr-4">{cs.results?.map((r, j) => <li key={j} className="text-slate-700">{r}</li>)}</ul></div>
                    <div><h5 className="font-semibold text-slate-900 mb-1">الدروس المستفادة:</h5><ul className="list-disc list-inside mr-4">{cs.lessonsLearned?.map((l, j) => <li key={j} className="text-slate-700">{l}</li>)}</ul></div>
                    <div className="flex items-center gap-2 pt-2 border-t border-slate-200"><span className="text-xs text-slate-500">المصدر:</span><a href={cs.sourceUrl} target="_blank" rel="noopener noreferrer" className="text-sm text-slate-600 hover:underline flex items-center gap-1"><Globe className="w-4 h-4" />رابط المصدر</a></div>
                  </div>
                </div>
              )) : <div className="border border-slate-300 rounded-xl p-5 text-center text-slate-500">لا توجد دراسات حالة</div>}
            </div>
          </section>

          {/* 09: Statistical Comparisons */}
          <section className="print:break-inside-avoid pdf-avoid-break">
            <h3 className="text-xl font-bold text-slate-900 mb-4 flex items-center gap-2 border-b border-slate-300 pb-2">
              <TrendIcon className="w-5 h-5 text-slate-700" /> 09 المقارنات الإحصائية
            </h3>
            <div className="border border-slate-300 rounded-xl overflow-hidden">
              <table className="w-full text-sm">
                <thead className="bg-slate-100"><tr><th className="p-3 text-right border-b border-slate-300 font-semibold">المقياس</th><th className="p-3 text-right border-b border-slate-300 font-semibold">المحلي</th><th className="p-3 text-right border-b border-slate-300 font-semibold">المرجعي</th><th className="p-3 text-right border-b border-slate-300 font-semibold">المتوسط العالمي</th><th className="p-3 text-right border-b border-slate-300 font-semibold">الفجوة</th><th className="p-3 text-right border-b border-slate-300 font-semibold">الاتجاه</th><th className="p-3 text-right border-b border-slate-300 font-semibold">سنوياً</th></tr></thead>
                <tbody>
                  {report.statisticalComparisons?.length > 0 ? report.statisticalComparisons.map((sc, i) => (
                    <tr key={i} className="border-b border-slate-100"><td className="p-3 font-medium text-slate-900">{sc.metric}</td><td className="p-3 text-slate-700">{sc.localValue}</td><td className="p-3 text-slate-700">{sc.refValue}</td><td className="p-3 text-slate-700">{sc.globalAvg}</td><td className="p-3 text-slate-700">{sc.gap}</td><td className="p-3 text-slate-700">{sc.trend}</td><td className="p-3 text-slate-700">{sc.yearOverYear}</td></tr>
                  )) : <tr><td colSpan={7} className="p-3 text-center text-slate-500">لا توجد مقارنات إحصائية</td></tr>}
                </tbody>
              </table>
            </div>
          </section>

          {/* 10: Historical Timeline */}
          <section>
            <h3 className="text-xl font-bold text-slate-900 mb-4 flex items-center gap-2 border-b border-slate-300 pb-2">
              <History className="w-5 h-5 text-slate-700" /> 10 الخط الزمني التاريخي
            </h3>
            <div className="space-y-4">
              {report.historicalTimeline?.length > 0 ? report.historicalTimeline.map((ht, i) => (
                <div key={i} className="border border-slate-300 rounded-xl p-4 print:break-inside-avoid pdf-avoid-break">
                  <div className="flex items-center gap-3 mb-2">
                    <span className="text-lg font-bold text-slate-900">{ht.year}</span>
                    <span className="text-sm text-slate-500">{ht.org}</span>
                  </div>
                  <p className="text-slate-700 font-medium mb-1">{ht.event}</p>
                  <p className="text-slate-600 text-sm">{ht.impact}</p>
                </div>
              )) : <div className="border border-slate-300 rounded-xl p-5 text-center text-slate-500">لا يوجد خط زمني</div>}
            </div>
          </section>

          {/* 11: Future Projections */}
          <section>
            <h3 className="text-xl font-bold text-slate-900 mb-4 flex items-center gap-2 border-b border-slate-300 pb-2">
              <TrendingUp className="w-5 h-5 text-slate-700" /> 11 التوقعات المستقبلية
            </h3>
            <div className="space-y-6">
              {report.futureProjections?.length > 0 ? report.futureProjections.map((fp, i) => (
                <div key={i} className="border border-slate-300 rounded-xl overflow-hidden print:break-inside-avoid pdf-avoid-break">
                  <div className="bg-slate-100 p-4 border-b border-slate-300"><h4 className="font-bold text-slate-900">{fp.year} — {fp.scenario}</h4></div>
                  <div className="p-4 space-y-3">
                    <div><h5 className="font-semibold text-slate-900 mb-1">النتيجة المتوقعة:</h5><p className="text-slate-700 leading-relaxed">{fp.expectedOutcome}</p></div>
                    <div><h5 className="font-semibold text-slate-900 mb-1">الإجراءات المطلوبة:</h5><ul className="list-disc list-inside mr-4">{fp.requiredActions?.map((a, j) => <li key={j} className="text-slate-700">{a}</li>)}</ul></div>
                    <div><h5 className="font-semibold text-slate-900 mb-1">المخاطر:</h5><ul className="list-disc list-inside mr-4">{fp.risks?.map((r, j) => <li key={j} className="text-slate-700">{r}</li>)}</ul></div>
                  </div>
                </div>
              )) : <div className="border border-slate-300 rounded-xl p-5 text-center text-slate-500">لا توجد توقعات مستقبلية</div>}
            </div>
          </section>

          {/* 12: Detailed Sources */}
          <section>
            <h3 className="text-xl font-bold text-slate-900 mb-4 flex items-center gap-2 border-b border-slate-300 pb-2">
              <BookCheck className="w-5 h-5 text-slate-700" /> 12 المصادر المفصلة
            </h3>
            <div className="space-y-4">
              {report.detailedSources?.length > 0 ? report.detailedSources.map((ds, i) => (
                <div key={ds.id || i} className="border border-slate-300 rounded-xl p-4 print:break-inside-avoid pdf-avoid-break">
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-bold text-slate-900">{i + 1}. {ds.title}</h4>
                    <span className="text-xs border border-slate-300 px-2 py-1 rounded-full">{ds.type}</span>
                  </div>
                  <p className="text-sm text-slate-500 mb-2">{ds.author} — {ds.org} — {ds.year}</p>
                  <p className="text-slate-700 mb-2"><strong>الملخص:</strong> {ds.summary}</p>
                  <p className="text-slate-700 mb-2"><strong>الصلة:</strong> {ds.relevance}</p>
                  <a href={ds.url} target="_blank" rel="noopener noreferrer" className="text-sm text-slate-600 hover:underline flex items-center gap-1"><Globe className="w-4 h-4" />{ds.url}</a>
                </div>
              )) : <div className="border border-slate-300 rounded-xl p-5 text-center text-slate-500">لا توجد مصادر مفصلة</div>}
            </div>
          </section>

          {/* 13: Stakeholder Analysis */}
          <section>
            <h3 className="text-xl font-bold text-slate-900 mb-4 flex items-center gap-2 border-b border-slate-300 pb-2">
              <UsersRound className="w-5 h-5 text-slate-700" /> 13 تحليل أصحاب المصلحة
            </h3>
            <div className="space-y-4">
              {report.stakeholders?.length > 0 ? report.stakeholders.map((s, i) => (
                <div key={i} className="border border-slate-300 rounded-xl p-4 print:break-inside-avoid pdf-avoid-break">
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-bold text-slate-900">{s.name}</h4>
                    <span className="text-sm text-slate-500">{s.role}</span>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-3">
                    <div className="border border-slate-200 rounded-lg p-3"><span className="text-xs text-slate-500">الاهتمام</span><p className="text-slate-700 text-sm mt-1">{s.interest}</p></div>
                    <div className="border border-slate-200 rounded-lg p-3"><span className="text-xs text-slate-500">التأثير</span><p className="text-slate-700 text-sm mt-1">{s.influence}</p></div>
                  </div>
                  <div className="mb-2"><strong className="text-slate-900 text-sm">التوقعات:</strong><ul className="list-disc list-inside mr-4">{s.expectations?.map((e, j) => <li key={j} className="text-sm text-slate-700">{e}</li>)}</ul></div>
                  <div className="border border-slate-200 rounded-lg p-3"><span className="text-xs text-slate-500">استراتيجية التواصل</span><p className="text-slate-700 text-sm mt-1">{s.engagementStrategy}</p></div>
                </div>
              )) : <div className="border border-slate-300 rounded-xl p-5 text-center text-slate-500">لا يوجد تحليل لأصحاب المصلحة</div>}
            </div>
          </section>

          {/* 14: Cost Benefit Analysis */}
          <section className="print:break-inside-avoid pdf-avoid-break">
            <h3 className="text-xl font-bold text-slate-900 mb-4 flex items-center gap-2 border-b border-slate-300 pb-2">
              <DollarSign className="w-5 h-5 text-slate-700" /> 14 تحليل التكلفة والفائدة
            </h3>
            <div className="border border-slate-300 rounded-xl overflow-hidden">
              <table className="w-full text-sm">
                <thead className="bg-slate-100"><tr><th className="p-3 text-right border-b border-slate-300 font-semibold">البند</th><th className="p-3 text-right border-b border-slate-300 font-semibold">التكلفة</th><th className="p-3 text-right border-b border-slate-300 font-semibold">الفائدة</th><th className="p-3 text-right border-b border-slate-300 font-semibold">العائد</th><th className="p-3 text-right border-b border-slate-300 font-semibold">فترة الاسترداد</th><th className="p-3 text-right border-b border-slate-300 font-semibold">القيمة الحالية الصافية</th></tr></thead>
                <tbody>
                  {report.costBenefitAnalysis?.length > 0 ? report.costBenefitAnalysis.map((cba, i) => (
                    <tr key={i} className="border-b border-slate-100"><td className="p-3 font-medium text-slate-900">{cba.item}</td><td className="p-3 text-slate-700">{cba.cost}</td><td className="p-3 text-slate-700">{cba.benefit}</td><td className="p-3 text-slate-700">{cba.roi}</td><td className="p-3 text-slate-700">{cba.paybackPeriod}</td><td className="p-3 text-slate-700">{cba.npv}</td></tr>
                  )) : <tr><td colSpan={6} className="p-3 text-center text-slate-500">لا يوجد تحليل تكلفة وفائدة</td></tr>}
                </tbody>
              </table>
            </div>
          </section>

          {/* 15: Risk Matrix */}
          <section className="print:break-inside-avoid pdf-avoid-break">
            <h3 className="text-xl font-bold text-slate-900 mb-4 flex items-center gap-2 border-b border-slate-300 pb-2">
              <ShieldAlert className="w-5 h-5 text-slate-700" /> 15 مصفوفة المخاطر
            </h3>
            <div className="border border-slate-300 rounded-xl overflow-hidden">
              <table className="w-full text-sm">
                <thead className="bg-slate-100"><tr><th className="p-3 text-right border-b border-slate-300 font-semibold">المخاطر</th><th className="p-3 text-right border-b border-slate-300 font-semibold">الاحتمالية</th><th className="p-3 text-right border-b border-slate-300 font-semibold">التأثير</th><th className="p-3 text-right border-b border-slate-300 font-semibold">الدرجة</th><th className="p-3 text-right border-b border-slate-300 font-semibold">المواجهة</th><th className="p-3 text-right border-b border-slate-300 font-semibold">المالك</th><th className="p-3 text-right border-b border-slate-300 font-semibold">الحالة</th></tr></thead>
                <tbody>
                  {report.riskMatrix?.length > 0 ? report.riskMatrix.map((rm, i) => (
                    <tr key={i} className="border-b border-slate-100"><td className="p-3 font-medium text-slate-900">{rm.risk}</td><td className="p-3 text-slate-700">{rm.probability}</td><td className="p-3 text-slate-700">{rm.impact}</td><td className="p-3 text-slate-700">{rm.score}</td><td className="p-3 text-slate-700">{rm.mitigation}</td><td className="p-3 text-slate-700">{rm.owner}</td><td className="p-3 text-slate-700">{rm.status}</td></tr>
                  )) : <tr><td colSpan={7} className="p-3 text-center text-slate-500">لا توجد مصفوفة مخاطر</td></tr>}
                </tbody>
              </table>
            </div>
          </section>

          {/* 16: SWOT Analysis */}
          <section>
            <h3 className="text-xl font-bold text-slate-900 mb-4 flex items-center gap-2 border-b border-slate-300 pb-2">
              <Crosshair className="w-5 h-5 text-slate-700" /> 16 تحليل SWOT
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="border border-slate-300 rounded-xl p-4">
                <h4 className="font-bold text-slate-900 mb-3">نقاط القوة (Strengths)</h4>
                <ul className="space-y-2">{report.swotAnalysis?.strengths?.map((s, i) => <li key={i} className="flex items-start gap-2"><CheckCircle className="w-5 h-5 text-slate-600 flex-shrink-0 mt-0.5" /><span className="text-slate-700">{s}</span></li>) || <li className="text-slate-500">لا توجد نقاط قوة</li>}</ul>
              </div>
              <div className="border border-slate-300 rounded-xl p-4">
                <h4 className="font-bold text-slate-900 mb-3">نقاط الضعف (Weaknesses)</h4>
                <ul className="space-y-2">{report.swotAnalysis?.weaknesses?.map((w, i) => <li key={i} className="flex items-start gap-2"><AlertTriangle className="w-5 h-5 text-slate-600 flex-shrink-0 mt-0.5" /><span className="text-slate-700">{w}</span></li>) || <li className="text-slate-500">لا توجد نقاط ضعف</li>}</ul>
              </div>
              <div className="border border-slate-300 rounded-xl p-4">
                <h4 className="font-bold text-slate-900 mb-3">الفرص (Opportunities)</h4>
                <ul className="space-y-2">{report.swotAnalysis?.opportunities?.map((o, i) => <li key={i} className="flex items-start gap-2"><TrendingUp className="w-5 h-5 text-slate-600 flex-shrink-0 mt-0.5" /><span className="text-slate-700">{o}</span></li>) || <li className="text-slate-500">لا توجد فرص</li>}</ul>
              </div>
              <div className="border border-slate-300 rounded-xl p-4">
                <h4 className="font-bold text-slate-900 mb-3">التهديدات (Threats)</h4>
                <ul className="space-y-2">{report.swotAnalysis?.threats?.map((t, i) => <li key={i} className="flex items-start gap-2"><ShieldAlert className="w-5 h-5 text-slate-600 flex-shrink-0 mt-0.5" /><span className="text-slate-700">{t}</span></li>) || <li className="text-slate-500">لا توجد تهديدات</li>}</ul>
              </div>
            </div>
          </section>

          {/* 17: Benchmarking Framework */}
          <section>
            <h3 className="text-xl font-bold text-slate-900 mb-4 flex items-center gap-2 border-b border-slate-300 pb-2">
              <Workflow className="w-5 h-5 text-slate-700" /> 17 إطار عمل المقارنة المعيارية
            </h3>
            <div className="space-y-6">
              {report.benchmarkingFramework?.length > 0 ? report.benchmarkingFramework.map((bf, i) => (
                <div key={i} className="border border-slate-300 rounded-xl overflow-hidden print:break-inside-avoid pdf-avoid-break">
                  <div className="bg-slate-100 p-4 border-b border-slate-300"><h4 className="font-bold text-slate-900">{bf.phase}</h4></div>
                  <div className="p-4 space-y-3">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <div className="border border-slate-200 rounded-lg p-3"><span className="text-xs text-slate-500">الأنشطة</span><ul className="list-disc list-inside mr-4 mt-1">{bf.activities?.map((a, j) => <li key={j} className="text-sm text-slate-700">{a}</li>)}</ul></div>
                      <div className="border border-slate-200 rounded-lg p-3"><span className="text-xs text-slate-500">المخرجات</span><ul className="list-disc list-inside mr-4 mt-1">{bf.outputs?.map((o, j) => <li key={j} className="text-sm text-slate-700">{o}</li>)}</ul></div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                      <div className="border border-slate-200 rounded-lg p-3"><span className="text-xs text-slate-500">المدة</span><p className="text-slate-700 text-sm mt-1">{bf.duration}</p></div>
                      <div className="border border-slate-200 rounded-lg p-3"><span className="text-xs text-slate-500">المسؤول</span><p className="text-slate-700 text-sm mt-1">{bf.responsible}</p></div>
                      <div className="border border-slate-200 rounded-lg p-3"><span className="text-xs text-slate-500">الأدوات</span><p className="text-slate-700 text-sm mt-1">{bf.tools?.join('، ')}</p></div>
                    </div>
                  </div>
                </div>
              )) : <div className="border border-slate-300 rounded-xl p-5 text-center text-slate-500">لا يوجد إطار عمل</div>}
            </div>
          </section>

          {/* 18: Conclusion */}
          <section className="print:break-inside-avoid pdf-avoid-break">
            <h3 className="text-xl font-bold text-slate-900 mb-4 flex items-center gap-2 border-b border-slate-300 pb-2">
              <CheckCircle className="w-5 h-5 text-slate-700" /> 18 الخاتمة
            </h3>
            <div className="border border-slate-300 rounded-xl p-5">
              <p className="text-slate-700 leading-relaxed">{report.conclusion}</p>
            </div>
            {report.expectedOutcomes?.length > 0 && (
              <div className="mt-4">
                <h4 className="font-bold text-slate-900 mb-2">النتائج المتوقعة:</h4>
                <ul className="space-y-2">{report.expectedOutcomes.map((outcome, i) => <li key={i} className="flex items-start gap-2"><ArrowUpRight className="w-5 h-5 text-slate-600 flex-shrink-0 mt-0.5" /><span className="text-slate-700">{outcome}</span></li>)}</ul>
              </div>
            )}
            {report.riskMitigation?.length > 0 && (
              <div className="mt-4">
                <h4 className="font-bold text-slate-900 mb-2">إدارة المخاطر:</h4>
                <ul className="space-y-2">{report.riskMitigation.map((risk, i) => <li key={i} className="flex items-start gap-2"><Shield className="w-5 h-5 text-slate-600 flex-shrink-0 mt-0.5" /><span className="text-slate-700">{risk}</span></li>)}</ul>
              </div>
            )}
          </section>

          {/* 19: Sources */}
          <section className="print:break-inside-avoid pdf-avoid-break">
            <h3 className="text-xl font-bold text-slate-900 mb-4 flex items-center gap-2 border-b border-slate-300 pb-2">
              <Globe className="w-5 h-5 text-slate-700" /> 19 الأدلة والمصادر
            </h3>
            <div className="space-y-2">
              {report.sources.map((source, i) => (
                <div key={i} className="flex items-start gap-3 p-3 border border-slate-200 rounded-lg">
                  <span className="text-xs border border-slate-300 px-2 py-1 rounded-full flex-shrink-0">{source.type}</span>
                  <div><p className="text-slate-700">{source.text}</p><a href={source.url} target="_blank" rel="noopener noreferrer" className="text-slate-600 text-sm hover:underline">{source.url}</a></div>
                </div>
              ))}
            </div>
          </section>

          {/* Footer */}
          <div className="text-center text-sm text-slate-500 pt-8 border-t border-slate-300">
            <p>تم إنشاء هذا التقرير بواسطة نظام المقارنة المعيارية المؤسسية v6.0</p>
            <p>{report.orgName} - {report.date}</p>
          </div>
        </div>
      </div>
    </div>
  );
}