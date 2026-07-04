'use client';

import { useEffect } from 'react';
import { useBenchmarkStore } from '@/hooks/useBenchmarkStore';
import { Header } from '@/components/Header';
import { Stepper } from '@/components/Stepper';
import { LoadingOverlay } from '@/components/LoadingOverlay';
import { ErrorToast } from '@/components/ErrorToast';
import { Step0_Initiative } from '@/components/steps/Step0_Initiative';
import { Step1_Practices } from '@/components/steps/Step1_Practices';
import { Step2_Kpis } from '@/components/steps/Step2_Kpis';
import { Step3_Report } from '@/components/steps/Step3_Report';

export default function Home() {
  const { step, loading, error, initRefNum } = useBenchmarkStore();

  useEffect(() => {
    initRefNum();
  }, [initRefNum]);

  const renderStep = () => {
    switch (step) {
      case 0: return <Step0_Initiative />;
      case 1: return <Step1_Practices />;
      case 2: return <Step2_Kpis />;
      case 3: return <Step3_Report />;
      default: return <Step0_Initiative />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          <div className="lg:col-span-1">
            <Stepper />
          </div>
          <div className="lg:col-span-3">
            {renderStep()}
          </div>
        </div>
      </div>
      {loading && <LoadingOverlay />}
      {error && <ErrorToast message={error} />}
    </div>
  );
}
