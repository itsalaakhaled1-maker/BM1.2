'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { BenchmarkState, InitiativeData, Practice, Kpi, BenchmarkReport } from '@/types';
import { generateRefNum } from '@/lib/utils';

interface BenchmarkStore extends BenchmarkState {
  setStep: (step: number) => void;
  setInitiative: (initiative: InitiativeData) => void;
  setPractices: (practices: Practice[]) => void;
  togglePractice: (id: string) => void;
  // NEW: Set reference org from selected practice
  setReferenceOrgFromPractice: (practice: Practice) => void;
  setKpis: (kpis: Kpi[]) => void;
  toggleKpi: (id: string) => void;
  updateKpi: (id: string, data: Partial<Kpi>) => void;
  setReport: (report: BenchmarkReport | null) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  initRefNum: () => void;
  reset: () => void;
}

const initialState: BenchmarkState = {
  step: 0,
  refNum: '',
  initiative: {
    title: '',
    description: '',
    currentState: '',
    gap: '',
    expectedImpact: '',
    notes: '',
    orgName: '',
    sector: '',
    userType: '',
    localOrg: {
      name: '',
      description: '',
      vision: '',
      mission: '',
      yearEstablished: '',
      employees: '',
      location: '',
      website: '',
      keyServices: [],
      organizationalStructure: '',
      strategicGoals: [],
      currentChallenges: [],
    },
    comparisonReason: '',
    comparisonAxes: [],
  },
  practices: [],
  kpis: [],
  report: null,
  loading: false,
  error: null,
};

export const useBenchmarkStore = create<BenchmarkStore>()(
  persist(
    (set, get) => ({
      ...initialState,
      setStep: (step) => set({ step }),
      setInitiative: (initiative) => set({ initiative }),
      setPractices: (practices) => set({ practices }),
      togglePractice: (id) =>
        set({
          practices: get().practices.map((p) =>
            p.id === id ? { ...p, selected: !p.selected } : { ...p, selected: false }
          ),
        }),
      // NEW: When a practice is selected, auto-fill reference org
      setReferenceOrgFromPractice: (practice) =>
        set({
          initiative: {
            ...get().initiative,
            comparisonReason: `تم اختيار الجهة المرجعية "${practice.org}" (${practice.country}) بناءً على أفضل الممارسات العالمية في مجال ${practice.title}. تم اختيارها لأنها تمثل نموذجاً رائداً في ${practice.description.substring(0, 100)}...`,
            comparisonAxes: practice.tags.length > 0 ? practice.tags : ['الأتمتة الذكية', 'جودة الخدمات'],
          },
        }),
      setKpis: (kpis) => set({ kpis }),
      toggleKpi: (id) =>
        set({
          kpis: get().kpis.map((k) =>
            k.id === id ? { ...k, selected: !k.selected } : k
          ),
        }),
      updateKpi: (id, data) =>
        set({
          kpis: get().kpis.map((k) =>
            k.id === id ? { ...k, ...data } : k
          ),
        }),
      setReport: (report) => set({ report }),
      setLoading: (loading) => set({ loading }),
      setError: (error) => set({ error }),
      initRefNum: () => {
        if (!get().refNum) {
          set({ refNum: generateRefNum() });
        }
      },
      reset: () => set(initialState),
    }),
    {
      name: 'benchmark-storage',
    }
  )
);