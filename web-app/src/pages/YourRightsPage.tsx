import React from 'react';
import { ShieldCheck, Clock, AlertTriangle, UserCheck, Scale } from 'lucide-react';
import { Card } from '../components/ui/Card';

const sections = [
  {
    title: 'Accused Rights',
    icon: UserCheck,
    color: 'text-[#3F51B5] bg-indigo-50',
    items: [
      'Right to know the exact grounds of arrest and charges.',
      'Right to remain silent and not incriminate yourself.',
      'Right to consult and be defended by a legal practitioner of your choice.',
      'Right to be produced before a Magistrate within 24 hours of arrest.',
      'Right to inform a family member or friend about the arrest.',
    ],
  },
  {
    title: 'Police Interrogation Rules',
    icon: ShieldCheck,
    color: 'text-emerald-600 bg-emerald-50',
    items: [
      'Police cannot use force, torture, or coercion to extract a confession.',
      'Confessions made to a police officer are generally not admissible in court.',
      'You have the right to have your lawyer present during questioning.',
      'Women cannot be called to the police station solely for questioning; questioning must occur at their residence.',
      'All interrogation must be conducted with dignity and proper documentation.',
    ],
  },
  {
    title: 'When Can Police Arrest',
    icon: Scale,
    color: 'text-amber-600 bg-amber-50',
    items: [
      'In cognizable offenses (serious crimes), police may arrest without a warrant.',
      'For offenses punishable with less than 7 years, a Section 41A CrPC / BNSS notice is generally issued first.',
      'In non-cognizable offenses, a Magistrate’s warrant is required before arrest.',
      'Arresting officers must wear clear name tags and prepare an arrest memo.',
    ],
  },
  {
    title: 'Legal Timelines',
    icon: Clock,
    color: 'text-purple-600 bg-purple-50',
    items: [
      '24 Hours: Maximum time before an arrested person must be presented before a Magistrate.',
      '60 / 90 Days: Statutory period for filing a chargesheet before default bail applies.',
      '15 Days: Maximum initial police custody remand period.',
      'Prompt Copy: The accused/complainant is entitled to receive a free copy of the FIR.',
    ],
  },
];

export const YourRightsPage: React.FC = () => {
  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Know Your Legal Rights</h1>
        <p className="text-sm text-slate-500">
          Essential constitutional and procedural safeguards every citizen should know.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {sections.map((sec) => {
          const Icon = sec.icon;
          return (
            <Card key={sec.title} className="space-y-4">
              <div className="flex items-center gap-3">
                <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${sec.color}`}>
                  <Icon className="h-5 w-5" />
                </div>
                <h2 className="text-lg font-bold text-slate-900">{sec.title}</h2>
              </div>
              <ul className="space-y-2.5 text-sm text-slate-600">
                {sec.items.map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-[#3F51B5] shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </Card>
          );
        })}
      </div>

      <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 flex items-start gap-3">
        <AlertTriangle className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
        <p className="text-xs sm:text-sm text-amber-900">
          <strong>Disclaimer:</strong> This guide is for general legal awareness only and does not constitute formal legal advice. Always consult a qualified advocate for case-specific guidance.
        </p>
      </div>
    </div>
  );
};
