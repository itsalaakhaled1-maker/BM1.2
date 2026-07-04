'use client';

import { useState } from 'react';
import { useBenchmarkStore } from '@/hooks/useBenchmarkStore';
import { searchBestPractices } from '@/app/actions';
import { Globe, Check, ArrowRight, ArrowLeft, Award, Building2, MapPin, Star, Info } from 'lucide-react';

export function Step1_Practices() {
  const { initiative, practices, setPractices, togglePractice, setReferenceOrgFromPractice, setStep, setLoading, setError } = useBenchmarkStore();
  const [showDetail, setShowDetail] = useState<string | null>(null);

  const handleSearch = async () => {
    setLoading(true);
    setError(null);
    try {
      const results = await searchBestPractices(initiative);
      setPractices(results);
    } catch (e: any) {
      setError(e.message || 'فشل في البحث عن الممارسات');
    } finally {
      setLoading(false);
    }
  };

  const selectedPractice = practices.find(p => p.selected);
  const selectedCount = selectedPractice ? 1 : 0;

  const handleSelectPractice = (practice: typeof practices[0]) => {
    // Toggle selection (only one can be selected)
    togglePractice(practice.id);
    // If selecting (not deselecting), auto-fill reference org
    if (!practice.selected) {
      setReferenceOrgFromPractice(practice);
    }
  };

  const handleNext = () => {
    if (!selectedPractice) {
      setError('يرجى اختيار ممارسة واحدة لتكون الجهة المرجعية');
      return;
    }
    setError(null);
    setStep(2);
  };

  return (
    <div className="space-y-6">
      <div className="card">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-xl font-bold text-gray-900">🌍 أفضل الممارسات العالمية</h2>
            <p className="text-sm text-gray-500 mt-1">
              يقترح النظام 4 ممارسات عالمية - اختر واحدة لتكون الجهة المرجعية
            </p>
          </div>
          <button onClick={handleSearch} className="btn-primary">
            <Globe className="w-4 h-4" />
            بحث
          </button>
        </div>

        {practices.length === 0 ? (
          <div className="text-center py-12 text-gray-400">
            <Globe className="w-12 h-12 mx-auto mb-4 opacity-50" />
            <p>اضغط "بحث" للعثور على أفضل الممارسات العالمية المقترحة</p>
            <p className="text-xs mt-2">سيقترح النظام 4 ممارسات من مختلف دول العالم</p>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Selection Info */}
            <div className="bg-blue-50 p-4 rounded-xl border border-blue-200">
              <div className="flex items-center gap-2 text-blue-800">
                <Info className="w-5 h-5" />
                <span className="font-bold">تعليمات:</span>
              </div>
              <p className="text-sm text-blue-700 mt-1">
                اختر <strong>ممارسة واحدة فقط</strong> من القائمة أدناه. الممارسة المختارة ستُستخدم كـ <strong>الجهة المرجعية</strong> في التقرير النهائي.
              </p>
            </div>

            {/* Selected Indicator */}
            {selectedPractice && (
              <div className="bg-green-50 p-4 rounded-xl border border-green-200">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-green-600 text-white rounded-full flex items-center justify-center">
                    <Check className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="font-bold text-green-800">الجهة المرجعية المختارة:</p>
                    <p className="text-sm text-green-700">
                      {selectedPractice.org} ({selectedPractice.country}) - {selectedPractice.title}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Practices Grid - 4 Options */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {practices.map((practice) => (
                <div
                  key={practice.id}
                  className={`card-hover border-2 transition-all ${
                    practice.selected 
                      ? 'border-green-500 bg-green-50' 
                      : 'border-transparent hover:border-gray-300'
                  }`}
                >
                  {/* Card Header */}
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <span className="badge badge-primary flex items-center gap-1">
                        <MapPin className="w-3 h-3" />
                        {practice.country}
                      </span>
                      <span className="badge badge-secondary">{practice.year}</span>
                    </div>
                    <button
                      onClick={() => handleSelectPractice(practice)}
                      className={`w-8 h-8 rounded-full flex items-center justify-center transition-all ${
                        practice.selected
                          ? 'bg-green-600 text-white'
                          : 'bg-gray-100 text-gray-400 hover:bg-gray-200'
                      }`}
                    >
                      {practice.selected ? <Check className="w-5 h-5" /> : <Star className="w-4 h-4" />}
                    </button>
                  </div>

                  {/* Org Name */}
                  <div className="flex items-center gap-2 mb-2">
                    <Building2 className="w-4 h-4 text-gray-500" />
                    <span className="font-bold text-gray-800">{practice.org}</span>
                  </div>

                  {/* Title */}
                  <h3 className="font-bold text-gray-900 mb-2">{practice.title}</h3>

                  {/* Description */}
                  <p className="text-sm text-gray-600 mb-3 line-clamp-3">{practice.description}</p>

                  {/* Tags */}
                  {practice.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1 mb-3">
                      {practice.tags.map((tag, i) => (
                        <span key={i} className="badge badge-success text-xs">{tag}</span>
                      ))}
                    </div>
                  )}

                  {/* Footer */}
                  <div className="flex items-center justify-between pt-3 border-t border-gray-100">
                    <div className="flex items-center gap-2 text-xs text-gray-500">
                      <Award className="w-3 h-3" />
                      <span>ممارسة عالمية رائدة</span>
                    </div>
                    {practice.source && (
                      <a 
                        href={practice.source} 
                        target="_blank" 
                        rel="noopener noreferrer" 
                        className="text-xs text-primary-600 hover:underline"
                        onClick={e => e.stopPropagation()}
                      >
                        مصدر
                      </a>
                    )}
                  </div>

                  {/* Detail Toggle */}
                  <button
                    onClick={() => setShowDetail(showDetail === practice.id ? null : practice.id)}
                    className="mt-3 text-xs text-primary-600 hover:text-primary-800 flex items-center gap-1"
                  >
                    <Info className="w-3 h-3" />
                    {showDetail === practice.id ? 'إخفاء التفاصيل' : 'عرض التفاصيل'}
                  </button>

                  {/* Expanded Details */}
                  {showDetail === practice.id && practice.orgProfile && (
                    <div className="mt-3 bg-white p-4 rounded-lg border border-gray-200 text-sm">
                      <h4 className="font-bold text-gray-800 mb-2">نبذة عن الجهة المرجعية:</h4>
                      <p className="text-gray-600 mb-2">{practice.orgProfile.description}</p>
                      <div className="grid grid-cols-2 gap-2 text-xs">
                        <div><span className="font-semibold">الرؤية:</span> {practice.orgProfile.vision}</div>
                        <div><span className="font-semibold">المهمة:</span> {practice.orgProfile.mission}</div>
                        <div><span className="font-semibold">التأسيس:</span> {practice.orgProfile.yearEstablished}</div>
                        <div><span className="font-semibold">الموظفين:</span> {practice.orgProfile.employees}</div>
                      </div>
                      {practice.orgProfile.bestPractices && practice.orgProfile.bestPractices.length > 0 && (
                        <div className="mt-2">
                          <span className="font-semibold text-xs">أفضل الممارسات:</span>
                          <ul className="mt-1 space-y-1">
                            {practice.orgProfile.bestPractices.map((bp, i) => (
                              <li key={i} className="text-xs text-gray-600 flex items-start gap-1">
                                <Check className="w-3 h-3 text-green-500 shrink-0 mt-0.5" />
                                {bp}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="mt-8 flex justify-between">
          <button onClick={() => setStep(0)} className="btn-secondary">
            <ArrowLeft className="w-4 h-4" />
            السابق
          </button>
          <button onClick={handleNext} className="btn-primary">
            التالي
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}