'use client';

import { useState } from 'react';
import { useBenchmarkStore } from '@/hooks/useBenchmarkStore';
import { SECTORS, USER_TYPES } from '@/lib/utils';
import { Search, Building2, User, Globe, Target, Calendar, Users, MapPin, BookOpen, ChevronRight, ChevronLeft, Plus, Trash2 } from 'lucide-react';

export function Step0_Initiative() {
  const { initiative, setInitiative, setStep, setLoading, setError } = useBenchmarkStore();
  const [formData, setFormData] = useState(initiative);
  const [currentSection, setCurrentSection] = useState(0);

  const sections = [
    { id: 'basic', title: 'المعلومات الأساسية', icon: BookOpen },
    { id: 'local', title: 'الجهة المحلية', icon: Building2 },
  ];

  const handleSubmit = async () => {
    if (!formData.title || !formData.orgName || !formData.sector || !formData.userType) {
      setError('يرجى ملء جميع الحقول الإلزامية');
      return;
    }
    if (!formData.localOrg.name) {
      setError('يرجى إدخال معلومات الجهة المحلية');
      return;
    }
    setLoading(true);
    setError(null);
    setInitiative(formData);
    setLoading(false);
    setStep(1);
  };

  const updateField = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const updateLocalOrg = (field: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      localOrg: { ...prev.localOrg, [field]: value }
    }));
  };

  const addArrayItem = (field: string) => {
    const current = (formData.localOrg as any)[field] || [];
    updateLocalOrg(field, [...current, '']);
  };

  const removeArrayItem = (field: string, index: number) => {
    const current = (formData.localOrg as any)[field] || [];
    updateLocalOrg(field, current.filter((_: any, i: number) => i !== index));
  };

  const updateArrayItem = (field: string, index: number, value: string) => {
    const current = (formData.localOrg as any)[field] || [];
    const updated = [...current];
    updated[index] = value;
    updateLocalOrg(field, updated);
  };

  const renderBasicInfo = () => (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="md:col-span-2">
          <label className="label">عنوان المبادرة <span className="text-red-500">*</span></label>
          <input
            className="input-field"
            value={formData.title}
            onChange={e => updateField('title', e.target.value)}
            placeholder="مثال: أتمتة تجميع الأدلة الرقمية للشكاوى الرقابية"
          />
        </div>

        <div className="md:col-span-2">
          <label className="label">نبذة عن المبادرة <span className="text-red-500">*</span></label>
          <textarea
            className="textarea-field"
            value={formData.description}
            onChange={e => updateField('description', e.target.value)}
            placeholder="وصف تفصيلي للمبادرة وأهدافها..."
            rows={3}
          />
        </div>

        <div>
          <label className="label">نوع المستخدم <span className="text-red-500">*</span></label>
          <div className="grid grid-cols-2 gap-2">
            {USER_TYPES.map(type => (
              <button
                key={type}
                onClick={() => updateField('userType', type)}
                className={`p-3 rounded-lg border text-sm transition-all ${
                  formData.userType === type 
                    ? 'bg-primary-50 border-primary-500 text-primary-700' 
                    : 'bg-white border-gray-200 text-gray-600 hover:border-primary-300'
                }`}
              >
                <User className="w-4 h-4 mx-auto mb-1" />
                {type}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="label">القطاع <span className="text-red-500">*</span></label>
          <select
            className="input-field"
            value={formData.sector}
            onChange={e => updateField('sector', e.target.value)}
          >
            <option value="">اختر القطاع...</option>
            {SECTORS.map(s => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="label">اسم الجهة المحلية <span className="text-red-500">*</span></label>
          <div className="relative">
            <Building2 className="absolute right-3 top-3 w-5 h-5 text-gray-400" />
            <input
              className="input-field pr-10"
              value={formData.orgName}
              onChange={e => updateField('orgName', e.target.value)}
              placeholder="اسم الجهة المحلية"
            />
          </div>
        </div>

        <div>
          <label className="label">الوضع الحالي <span className="text-red-500">*</span></label>
          <textarea
            className="textarea-field"
            value={formData.currentState}
            onChange={e => updateField('currentState', e.target.value)}
            placeholder="وصف الوضع الحالي للعمليات..."
            rows={3}
          />
        </div>

        <div>
          <label className="label">الفجوة محل المقارنة <span className="text-red-500">*</span></label>
          <textarea
            className="textarea-field"
            value={formData.gap}
            onChange={e => updateField('gap', e.target.value)}
            placeholder="ما هي الفجوة بين الوضع الحالي والمستهدف؟"
            rows={3}
          />
        </div>

        <div>
          <label className="label">الأثر المتوقع</label>
          <textarea
            className="textarea-field"
            value={formData.expectedImpact}
            onChange={e => updateField('expectedImpact', e.target.value)}
            placeholder="الفوائد المتوقعة من تطبيق المبادرة..."
            rows={3}
          />
        </div>
      </div>
    </div>
  );

  const renderLocalOrgProfile = () => (
    <div className="space-y-6">
      <div className="bg-primary-50 p-4 rounded-xl mb-6">
        <h3 className="font-bold text-primary-800 flex items-center gap-2">
          <Building2 className="w-5 h-5" />
          نبذة عن الجهة المحلية
        </h3>
        <p className="text-sm text-gray-600 mt-1">
          أدخل معلومات تفصيلية عن الجهة التي تريد تطويرها
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="md:col-span-2">
          <label className="label">اسم الجهة <span className="text-red-500">*</span></label>
          <input
            className="input-field"
            value={formData.localOrg.name}
            onChange={e => updateLocalOrg('name', e.target.value)}
            placeholder="اسم الجهة المحلية"
          />
        </div>

        <div className="md:col-span-2">
          <label className="label">نبذة تعريفية</label>
          <textarea
            className="textarea-field"
            value={formData.localOrg.description}
            onChange={e => updateLocalOrg('description', e.target.value)}
            placeholder="نبذة مختصرة عن الجهة، تاريخها، مجال عملها، ودورها..."
            rows={3}
          />
        </div>

        <div>
          <label className="label flex items-center gap-2">
            <Target className="w-4 h-4" />
            الرؤية
          </label>
          <textarea
            className="textarea-field"
            value={formData.localOrg.vision}
            onChange={e => updateLocalOrg('vision', e.target.value)}
            placeholder="رؤية الجهة..."
            rows={2}
          />
        </div>

        <div>
          <label className="label flex items-center gap-2">
            <BookOpen className="w-4 h-4" />
            المهمة
          </label>
          <textarea
            className="textarea-field"
            value={formData.localOrg.mission}
            onChange={e => updateLocalOrg('mission', e.target.value)}
            placeholder="مهمة الجهة..."
            rows={2}
          />
        </div>

        <div>
          <label className="label flex items-center gap-2">
            <Calendar className="w-4 h-4" />
            سنة التأسيس
          </label>
          <input
            className="input-field"
            value={formData.localOrg.yearEstablished}
            onChange={e => updateLocalOrg('yearEstablished', e.target.value)}
            placeholder="مثال: 2005"
          />
        </div>

        <div>
          <label className="label flex items-center gap-2">
            <Users className="w-4 h-4" />
            عدد الموظفين
          </label>
          <input
            className="input-field"
            value={formData.localOrg.employees}
            onChange={e => updateLocalOrg('employees', e.target.value)}
            placeholder="مثال: 500+"
          />
        </div>

        <div>
          <label className="label flex items-center gap-2">
            <MapPin className="w-4 h-4" />
            الموقع
          </label>
          <input
            className="input-field"
            value={formData.localOrg.location}
            onChange={e => updateLocalOrg('location', e.target.value)}
            placeholder="المدينة / الدولة"
          />
        </div>

        <div>
          <label className="label flex items-center gap-2">
            <Globe className="w-4 h-4" />
            الموقع الإلكتروني
          </label>
          <input
            className="input-field"
            value={formData.localOrg.website}
            onChange={e => updateLocalOrg('website', e.target.value)}
            placeholder="www.example.com"
          />
        </div>

        <div className="md:col-span-2">
          <label className="label">الخدمات / المنتجات الرئيسية</label>
          <div className="space-y-2">
            {(formData.localOrg.keyServices || []).map((service: string, i: number) => (
              <div key={i} className="flex items-center gap-2">
                <input
                  className="input-field flex-1"
                  value={service}
                  onChange={e => updateArrayItem('keyServices', i, e.target.value)}
                  placeholder={`خدمة ${i + 1}`}
                />
                <button
                  onClick={() => removeArrayItem('keyServices', i)}
                  className="p-2 text-red-500 hover:bg-red-50 rounded-lg"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
            <button
              onClick={() => addArrayItem('keyServices')}
              className="btn-secondary text-sm"
            >
              <Plus className="w-4 h-4" />
              إضافة خدمة
            </button>
          </div>
        </div>

        <div className="md:col-span-2">
          <label className="label">الهيكل التنظيمي</label>
          <textarea
            className="textarea-field"
            value={formData.localOrg.organizationalStructure}
            onChange={e => updateLocalOrg('organizationalStructure', e.target.value)}
            placeholder="وصف الهيكل التنظيمي للجهة..."
            rows={3}
          />
        </div>

        <div className="md:col-span-2">
          <label className="label">الأهداف الاستراتيجية</label>
          <div className="space-y-2">
            {(formData.localOrg.strategicGoals || []).map((goal: string, i: number) => (
              <div key={i} className="flex items-center gap-2">
                <input
                  className="input-field flex-1"
                  value={goal}
                  onChange={e => updateArrayItem('strategicGoals', i, e.target.value)}
                  placeholder={`هدف استراتيجي ${i + 1}`}
                />
                <button
                  onClick={() => removeArrayItem('strategicGoals', i)}
                  className="p-2 text-red-500 hover:bg-red-50 rounded-lg"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
            <button
              onClick={() => addArrayItem('strategicGoals')}
              className="btn-secondary text-sm"
            >
              <Plus className="w-4 h-4" />
              إضافة هدف
            </button>
          </div>
        </div>

        <div className="md:col-span-2">
          <label className="label">التحديات الحالية</label>
          <div className="space-y-2">
            {(formData.localOrg.currentChallenges || []).map((challenge: string, i: number) => (
              <div key={i} className="flex items-center gap-2">
                <input
                  className="input-field flex-1"
                  value={challenge}
                  onChange={e => updateArrayItem('currentChallenges', i, e.target.value)}
                  placeholder={`تحدي ${i + 1}`}
                />
                <button
                  onClick={() => removeArrayItem('currentChallenges', i)}
                  className="p-2 text-red-500 hover:bg-red-50 rounded-lg"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
            <button
              onClick={() => addArrayItem('currentChallenges')}
              className="btn-secondary text-sm"
            >
              <Plus className="w-4 h-4" />
              إضافة تحدي
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="card">
        <h2 className="text-xl font-bold text-gray-900 mb-2">💡 الفكرة والمستندات</h2>
        <p className="text-sm text-gray-500 mb-6">أدخل معلومات المبادرة الأساسية والجهة المحلية</p>

        {/* Section Navigation */}
        <div className="flex items-center gap-2 mb-6 overflow-x-auto pb-2">
          {sections.map((section, i) => (
            <button
              key={section.id}
              onClick={() => setCurrentSection(i)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-all ${
                currentSection === i
                  ? 'bg-primary-600 text-white'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              <section.icon className="w-4 h-4" />
              {section.title}
            </button>
          ))}
        </div>

        {/* Section Content */}
        <div className="min-h-[400px]">
          {currentSection === 0 && renderBasicInfo()}
          {currentSection === 1 && renderLocalOrgProfile()}
        </div>

        {/* Navigation Buttons */}
        <div className="mt-8 flex items-center justify-between">
          <button
            onClick={() => setCurrentSection(Math.max(0, currentSection - 1))}
            disabled={currentSection === 0}
            className="btn-secondary disabled:opacity-50"
          >
            <ChevronRight className="w-4 h-4" />
            السابق
          </button>

          {currentSection < sections.length - 1 ? (
            <button
              onClick={() => setCurrentSection(currentSection + 1)}
              className="btn-primary"
            >
              التالي
              <ChevronLeft className="w-4 h-4" />
            </button>
          ) : (
            <button onClick={handleSubmit} className="btn-primary">
              <Search className="w-4 h-4" />
              بحث عن أفضل الممارسات العالمية
            </button>
          )}
        </div>
      </div>
    </div>
  );
}