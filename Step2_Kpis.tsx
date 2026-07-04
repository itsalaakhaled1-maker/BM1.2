'use client';

import { useBenchmarkStore } from '@/hooks/useBenchmarkStore';
import { suggestKpis } from '@/app/actions';
import { BarChart3, Check, ArrowRight, ArrowLeft, AlertTriangle, TrendingUp, Target, Lightbulb, Zap, Shield, DollarSign, Users, Settings } from 'lucide-react';

const SOLUTION_TYPES = [
  { id: 'تقنية', label: 'تقنية', icon: Zap, color: 'bg-blue-100 text-blue-700 border-blue-300' },
  { id: 'تشغيلية', label: 'تشغيلية', icon: Settings, color: 'bg-green-100 text-green-700 border-green-300' },
  { id: 'مالية', label: 'مالية', icon: DollarSign, color: 'bg-yellow-100 text-yellow-700 border-yellow-300' },
  { id: 'بشرية', label: 'بشرية', icon: Users, color: 'bg-purple-100 text-purple-700 border-purple-300' },
  { id: 'حوكمة', label: 'حوكمة', icon: Shield, color: 'bg-orange-100 text-orange-700 border-orange-300' },
];

export function Step2_Kpis() {
  const { initiative, practices, kpis, setKpis, toggleKpi, updateKpi, setStep, setLoading, setError } = useBenchmarkStore();

  const handleSuggest = async () => {
    setLoading(true);
    setError(null);
    try {
      const results = await suggestKpis(practices.filter(p => p.selected), initiative);
      setKpis(results);
    } catch (e: any) {
      setError(e.message || 'فشل في اقتراح المؤشرات');
    } finally {
      setLoading(false);
    }
  };

  const selectedCount = kpis.filter(k => k.selected).length;

  const handleNext = () => {
    if (selectedCount === 0) {
      setError('يرجى اختيار مؤشر واحد على الأقل');
      return;
    }
    setError(null);
    setStep(3);
  };

  return (
    <div className="space-y-6">
      <div className="card">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-xl font-bold text-gray-900">📊 مؤشرات الأداء</h2>
            <p className="text-sm text-gray-500 mt-1">اقتراح وتحديد المؤشرات الرئيسية مع تحليل الفجوات</p>
          </div>
          <button onClick={handleSuggest} className="btn-primary">
            <BarChart3 className="w-4 h-4" />
            اقتراح مؤشرات
          </button>
        </div>

        {kpis.length === 0 ? (
          <div className="text-center py-12 text-gray-400">
            <BarChart3 className="w-12 h-12 mx-auto mb-4 opacity-50" />
            <p>اضغط "اقتراح مؤشرات" للحصول على مؤشرات مقترحة</p>
          </div>
        ) : (
          <div className="space-y-4">
            <p className="text-sm text-gray-600">المختارة: <span className="font-bold text-primary-700">{selectedCount}</span></p>
            {kpis.map((kpi) => (
              <div
                key={kpi.id}
                className={`card border-2 transition-all ${kpi.selected ? 'border-primary-500 bg-primary-50' : 'border-transparent'}`}
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => toggleKpi(kpi.id)}
                      className={`w-6 h-6 rounded-md border-2 flex items-center justify-center transition-colors ${kpi.selected ? 'bg-primary-600 border-primary-600' : 'border-gray-300'}`}
                    >
                      {kpi.selected && <Check className="w-4 h-4 text-white" />}
                    </button>
                    <h3 className="font-bold text-gray-900">{kpi.title}</h3>
                  </div>
                </div>
                <p className="text-sm text-gray-600 mb-3">{kpi.description}</p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="font-semibold text-gray-700">الصيغة:</span>{' '}
                    <code className="bg-gray-100 px-2 py-1 rounded text-xs">{kpi.formula}</code>
                  </div>
                  <div>
                    <span className="font-semibold text-gray-700">الوحدة:</span>{' '}
                    <span>{kpi.unit}</span>
                  </div>
                </div>

                {kpi.selected && (
                  <div className="mt-4 border-t border-primary-200 pt-4 space-y-4">
                    {/* Basic Fields */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="label text-xs">الأنشطة المحلية</label>
                        <textarea
                          className="textarea-field text-xs"
                          value={kpi.localActivities}
                          onChange={e => updateKpi(kpi.id, { localActivities: e.target.value })}
                          placeholder="أنشطة الجهة المحلية..."
                          rows={2}
                        />
                      </div>
                      <div>
                        <label className="label text-xs">الأنشطة المرجعية</label>
                        <textarea
                          className="textarea-field text-xs"
                          value={kpi.refActivities}
                          onChange={e => updateKpi(kpi.id, { refActivities: e.target.value })}
                          placeholder="أنشطة الجهة المرجعية..."
                          rows={2}
                        />
                      </div>
                      <div>
                        <label className="label text-xs">النتيجة المحلية (%)</label>
                        <input
                          className="input-field text-xs"
                          value={kpi.localValue}
                          onChange={e => updateKpi(kpi.id, { localValue: e.target.value })}
                          placeholder="مثال: 75"
                        />
                      </div>
                      <div>
                        <label className="label text-xs">النتيجة المرجعية (%)</label>
                        <input
                          className="input-field text-xs"
                          value={kpi.refValue}
                          onChange={e => updateKpi(kpi.id, { refValue: e.target.value })}
                          placeholder="مثال: 95"
                        />
                      </div>
                    </div>

                    {/* Enhanced Gap Analysis Fields */}
                    <div className="bg-white p-4 rounded-xl border border-gray-200">
                      <h4 className="font-bold text-gray-800 mb-4 flex items-center gap-2">
                        <AlertTriangle className="w-5 h-5 text-orange-500" />
                        تحليل الفجوة المفصل
                      </h4>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="label text-xs flex items-center gap-1">
                            <TrendingUp className="w-3 h-3" />
                            الوضع الحالي
                          </label>
                          <textarea
                            className="textarea-field text-xs"
                            value={kpi.currentStatus || ''}
                            onChange={e => updateKpi(kpi.id, { currentStatus: e.target.value })}
                            placeholder="وصف الوضع الحالي بالتفصيل..."
                            rows={2}
                          />
                        </div>
                        <div>
                          <label className="label text-xs flex items-center gap-1">
                            <Target className="w-3 h-3" />
                            الوضع المستهدف
                          </label>
                          <textarea
                            className="textarea-field text-xs"
                            value={kpi.targetStatus || ''}
                            onChange={e => updateKpi(kpi.id, { targetStatus: e.target.value })}
                            placeholder="وصف الوضع المستهدف..."
                            rows={2}
                          />
                        </div>
                        <div>
                          <label className="label text-xs flex items-center gap-1">
                            <AlertTriangle className="w-3 h-3" />
                            سبب الفجوة
                          </label>
                          <textarea
                            className="textarea-field text-xs"
                            value={kpi.gapReason || ''}
                            onChange={e => updateKpi(kpi.id, { gapReason: e.target.value })}
                            placeholder="لماذا توجد هذه الفجوة؟"
                            rows={2}
                          />
                        </div>
                        <div>
                          <label className="label text-xs flex items-center gap-1">
                            <Lightbulb className="w-3 h-3" />
                            الأثر
                          </label>
                          <textarea
                            className="textarea-field text-xs"
                            value={kpi.impact || ''}
                            onChange={e => updateKpi(kpi.id, { impact: e.target.value })}
                            placeholder="ما هو الأثر على الجهة؟"
                            rows={2}
                          />
                        </div>
                      </div>

                      {/* Solution Type */}
                      <div className="mt-4">
                        <label className="label text-xs mb-2">نوع الحل التطويري</label>
                        <div className="grid grid-cols-5 gap-2">
                          {SOLUTION_TYPES.map(type => (
                            <button
                              key={type.id}
                              onClick={() => updateKpi(kpi.id, { solutionType: type.id as any })}
                              className={`p-2 rounded-lg border text-xs flex flex-col items-center gap-1 transition-all ${
                                kpi.solutionType === type.id
                                  ? `${type.color} border-2`
                                  : 'bg-gray-50 border-gray-200 text-gray-600 hover:bg-gray-100'
                              }`}
                            >
                              <type.icon className="w-4 h-4" />
                              {type.label}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Development Solution */}
                      <div className="mt-4">
                        <label className="label text-xs flex items-center gap-1">
                          <Zap className="w-3 h-3" />
                          الحل التطويري المقترح
                        </label>
                        <textarea
                          className="textarea-field text-xs"
                          value={kpi.developmentSolution || ''}
                          onChange={e => updateKpi(kpi.id, { developmentSolution: e.target.value })}
                          placeholder="اقترح حل تطويري مفصل..."
                          rows={3}
                        />
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        <div className="mt-8 flex justify-between">
          <button onClick={() => setStep(1)} className="btn-secondary">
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