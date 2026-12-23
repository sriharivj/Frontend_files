import React from 'react';
import { Scale } from 'lucide-react';
import { Link } from 'react-router-dom';

export const AuthLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-slate-50">
      <div className="hidden lg:flex lg:w-5/12 xl:w-1/2 bg-[#3F51B5] text-white p-12 flex-col justify-between relative overflow-hidden">
        <div className="relative z-10">
          <Link to="/" className="inline-flex items-center gap-3 text-white">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/15 backdrop-blur-xs">
              <Scale className="h-6 w-6" />
            </div>
            <div>
              <span className="text-xl font-bold tracking-tight block">FIR Clarity</span>
              <span className="text-xs text-indigo-200">FIR Simplified</span>
            </div>
          </Link>
        </div>

        <div className="relative z-10 max-w-md space-y-5">
          <h1 className="text-3xl xl:text-4xl font-bold leading-tight">
            Understand your FIR in plain, clear language.
          </h1>
          <p className="text-indigo-100 text-base leading-relaxed">
            Upload or enter First Information Reports to extract IPC sections, assess case severity and bail status, and learn your legal rights.
          </p>
          <div className="grid grid-cols-3 gap-3 pt-4">
            <div className="rounded-xl bg-white/10 p-3.5">
              <p className="text-lg font-bold">OCR</p>
              <p className="text-xs text-indigo-100">Scan &amp; Analyze</p>
            </div>
            <div className="rounded-xl bg-white/10 p-3.5">
              <p className="text-lg font-bold">IPC</p>
              <p className="text-xs text-indigo-100">Section Insights</p>
            </div>
            <div className="rounded-xl bg-white/10 p-3.5">
              <p className="text-lg font-bold">PDF</p>
              <p className="text-xs text-indigo-100">Instant Reports</p>
            </div>
          </div>
        </div>

        <p className="relative z-10 text-xs text-indigo-200">
          Legal information provided is for educational clarity and does not substitute qualified legal counsel.
        </p>
      </div>

      <div className="flex-1 flex items-center justify-center p-4 sm:p-8 lg:p-12">
        <div className="w-full max-w-md animate-fade-in">
          <div className="lg:hidden flex items-center justify-center gap-2.5 mb-8">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#3F51B5] text-white">
              <Scale className="h-5 w-5" />
            </div>
            <span className="text-xl font-bold text-slate-900">FIR Clarity</span>
          </div>
          {children}
        </div>
      </div>
    </div>
  );
};
