import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { UploadCloud, BookOpenText, ShieldCheck, ArrowRight } from 'lucide-react';
import { AuthLayout } from '../layouts/AuthLayout';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';

const slides = [
  {
    title: 'Upload Your FIR',
    description:
      'Take a photo, upload a PDF/image, or enter your FIR details manually for instant structured analysis.',
    icon: UploadCloud,
  },
  {
    title: 'Understand Legal Sections',
    description:
      'Get clear explanations of IPC sections, case seriousness, and bailable status without confusing legal jargon.',
    icon: BookOpenText,
  },
  {
    title: 'Know Your Rights',
    description:
      'Learn your rights during police questioning, arrest rules, and legal timelines so you can take informed next steps.',
    icon: ShieldCheck,
  },
];

export const OnboardingPage: React.FC = () => {
  const [step, setStep] = useState(0);
  const navigate = useNavigate();

  const current = slides[step];
  const Icon = current.icon;
  const isLast = step === slides.length - 1;

  const handleNext = () => {
    if (isLast) {
      navigate('/login');
    } else {
      setStep((s) => s + 1);
    }
  };

  return (
    <AuthLayout>
      <Card className="p-6 sm:p-8 text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-50 text-[#3F51B5]">
          <Icon className="h-8 w-8" />
        </div>

        <h2 className="mt-6 text-2xl font-bold text-slate-900">{current.title}</h2>
        <p className="mt-3 text-sm leading-relaxed text-slate-600">{current.description}</p>

        <div className="mt-6 flex items-center justify-center gap-2">
          {slides.map((_, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => setStep(idx)}
              aria-label={`Slide ${idx + 1}`}
              className={`h-2.5 rounded-full transition-all cursor-pointer ${
                idx === step ? 'w-7 bg-[#3F51B5]' : 'w-2.5 bg-slate-200 hover:bg-slate-300'
              }`}
            />
          ))}
        </div>

        <div className="mt-8 flex flex-col gap-3">
          <Button fullWidth size="lg" onClick={handleNext}>
            {isLast ? 'Get Started' : 'Next'}
            <ArrowRight className="h-4 w-4" />
          </Button>
          <Button variant="ghost" fullWidth onClick={() => navigate('/login')}>
            Skip
          </Button>
        </div>
      </Card>
    </AuthLayout>
  );
};
