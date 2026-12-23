import type { IPCSection } from '../types/fir';

export interface RiskMeta {
  label: string;
  percentage: number;
  bailStatus: string;
  badgeClass: string;
  barClass: string;
  textClass: string;
}

export function getRiskMeta(riskLevel?: string | null): RiskMeta {
  const normalized = (riskLevel || 'Low').trim().toLowerCase();
  if (normalized === 'high') {
    return {
      label: 'High',
      percentage: 90,
      bailStatus: 'Non-Bailable',
      badgeClass: 'bg-red-100 text-red-700 border-red-200',
      barClass: 'bg-red-500',
      textClass: 'text-red-600',
    };
  }
  if (normalized === 'medium') {
    return {
      label: 'Medium',
      percentage: 60,
      bailStatus: 'Maybe Bailable',
      badgeClass: 'bg-amber-100 text-amber-800 border-amber-200',
      barClass: 'bg-amber-500',
      textClass: 'text-amber-600',
    };
  }
  return {
    label: normalized === 'no risk' ? 'No Risk' : 'Low',
    percentage: 30,
    bailStatus: 'Bailable',
    badgeClass: 'bg-emerald-100 text-emerald-700 border-emerald-200',
    barClass: 'bg-emerald-500',
    textClass: 'text-emerald-600',
  };
}

export function parseIpcSections(ipcText?: string | null): string[] {
  if (!ipcText) return [];
  return ipcText
    .split(',')
    .map((s) => s.replace(/[^a-zA-Z0-9-]/g, '').trim())
    .filter((s) => s.length > 0 && s.toLowerCase() !== 'none' && s.toLowerCase() !== 'nonedetected');
}

export interface LegalTerm {
  term: string;
  meaning: string;
}

const IPC_TERM_GLOSSARY: Record<string, LegalTerm> = {
  '323': {
    term: 'Section 323 (Voluntarily causing hurt)',
    meaning: 'Inflicting physical pain, disease, or infirmity on someone intentionally.',
  },
  '504': {
    term: 'Section 504 (Intentional insult)',
    meaning: 'Provoking someone with abusive words or gestures to cause a breach of peace.',
  },
  '506': {
    term: 'Section 506 (Criminal intimidation)',
    meaning: 'Threatening a person with injury to their body, reputation, or property.',
  },
  '304': {
    term: 'Section 304 (Culpable homicide not amounting to murder)',
    meaning: 'Causing death with intention or knowledge, without meeting the legal threshold of murder.',
  },
  '304A': {
    term: 'Section 304A (Death by negligence)',
    meaning: 'Causing death through a rash or negligent act (such as reckless driving).',
  },
  '279': {
    term: 'Section 279 (Rash driving)',
    meaning: 'Driving on a public road in a manner so rash or negligent as to endanger human life.',
  },
  '337': {
    term: 'Section 337 (Causing hurt by endangering life)',
    meaning: 'Causing hurt to a person by acting so rashly or negligently as to endanger safety.',
  },
  '338': {
    term: 'Section 338 (Causing grievous hurt by negligence)',
    meaning: 'Causing serious injury through a rash or negligent act.',
  },
  '420': {
    term: 'Section 420 (Cheating and dishonestly inducing delivery of property)',
    meaning: 'Deceiving someone fraudulently or dishonestly to obtain property or valuable security.',
  },
  '379': {
    term: 'Section 379 (Punishment for theft)',
    meaning: 'Dishonestly taking movable property out of someone’s possession without consent.',
  },
};

export function getLegalTermsForSections(ipcText?: string | null): LegalTerm[] {
  const terms: LegalTerm[] = [
    {
      term: 'IPC (Indian Penal Code)',
      meaning: 'The official criminal code of India that defines substantive crimes and their punishments.',
    },
    {
      term: 'First Information Report (FIR)',
      meaning: 'A written document prepared by police when they receive information about a cognizable offense.',
    },
  ];

  const sections = parseIpcSections(ipcText);
  const added = new Set<string>();

  for (const sec of sections) {
    const normalized = sec.toUpperCase().replace(/-/g, '');
    if (IPC_TERM_GLOSSARY[normalized] && !added.has(normalized)) {
      terms.push(IPC_TERM_GLOSSARY[normalized]);
      added.add(normalized);
    }
  }

  return terms;
}

export function buildFallbackIpcSection(sectionNumber: string): IPCSection {
  const normalized = sectionNumber.toUpperCase().replace(/-/g, '');
  const glossary = IPC_TERM_GLOSSARY[normalized];
  return {
    section_number: sectionNumber,
    section_name: glossary ? glossary.term : `IPC Section ${sectionNumber}`,
    description: glossary
      ? glossary.meaning
      : `Referenced Indian Penal Code Section ${sectionNumber} from the FIR document.`,
    punishment: 'As prescribed under the Indian Penal Code; consult a qualified lawyer for exact sentencing.',
    bailable_status: 'Check with counsel',
    severity: 'Medium',
    severity_level: 3,
  };
}
