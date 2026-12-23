import React from 'react';
import { Scale, Shield, Lock, Users, Sparkles } from 'lucide-react';
import { Card } from '../components/ui/Card';

export const AboutPage: React.FC = () => {
  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fade-in">
      <div className="rounded-2xl bg-[#3F51B5] p-6 sm:p-8 text-white">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/15">
            <Scale className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-2xl font-bold">About FIR Simplified</h1>
            <p className="text-xs text-indigo-200">Version 1.0.0 &bull; FIR Clarity Web &amp; Android</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <Card>
          <div className="flex items-center gap-2 mb-2 text-[#3F51B5]">
            <Sparkles className="h-5 w-5" />
            <h2 className="text-base font-bold text-slate-900">Our Mission</h2>
          </div>
          <p className="text-sm text-slate-600 leading-relaxed">
            Make First Information Reports understandable for everyday citizens by translating dense legal terminology and IPC codes into clear, actionable insights.
          </p>
        </Card>

        <Card>
          <div className="flex items-center gap-2 mb-2 text-[#3F51B5]">
            <Shield className="h-5 w-5" />
            <h2 className="text-base font-bold text-slate-900">What We Do</h2>
          </div>
          <p className="text-sm text-slate-600 leading-relaxed">
            Analyze uploaded FIR images/PDFs or manual entries, highlight applied IPC sections, estimate case seriousness, and educate users on their legal rights.
          </p>
        </Card>

        <Card>
          <div className="flex items-center gap-2 mb-2 text-[#3F51B5]">
            <Users className="h-5 w-5" />
            <h2 className="text-base font-bold text-slate-900">Who We Serve</h2>
          </div>
          <p className="text-sm text-slate-600 leading-relaxed">
            Individuals, families, students, and legal-aid seekers who need quick clarity on an FIR before or while consulting an advocate.
          </p>
        </Card>

        <Card>
          <div className="flex items-center gap-2 mb-2 text-[#3F51B5]">
            <Lock className="h-5 w-5" />
            <h2 className="text-base font-bold text-slate-900">Privacy &amp; Security</h2>
          </div>
          <p className="text-sm text-slate-600 leading-relaxed">
            Your uploaded documents and case history are tied to your authenticated account on the centralized backend database.
          </p>
        </Card>
      </div>
    </div>
  );
};
