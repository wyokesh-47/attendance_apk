export type TimetablePeriod = {
  subject: string;
  subjectCode: string;
  staff: string;
};

const bcaSubjects: Record<string, TimetablePeriod> = {
  ENG: {subject: 'General English', subjectCode: '23ELGE3', staff: 'Mr. Praveen Kumar Sri'},
  CAB: {subject: 'Computer Application in Business', subjectCode: '22SCCACAOB2', staff: 'Ms. Ishwarya'},
  PYTHON: {subject: 'Programming in Python', subjectCode: '22SCCCA3', staff: 'Mr. M. Sulthan Alavudeen'},
  'PYTHON LAB': {subject: 'Programming in Python Lab', subjectCode: '22SCCCA3P', staff: 'Mr. M. Sulthan Alavudeen'},
  ACC: {subject: 'Principles of Accountancy', subjectCode: '22SCCACAOB1', staff: 'Ms. D. Kanaga Durga Devi'},
  TAM: {subject: 'Tamizhaga Varalarum Panbadum', subjectCode: '23LCGT3', staff: 'Dr. N. Kalyani'},
  NME: {subject: 'NME – E-Commerce', subjectCode: '22SNMEVC1', staff: 'Mr. S. P. Kirthivasan'},
  PE: {subject: 'Professional English for Physical Science-II', subjectCode: '22PELPS2', staff: 'Dr. A. Devi'},
  CDC: {subject: 'CDC', subjectCode: 'CDC', staff: 'CDC Staff'},
};

const bcaDayOrders = [
  ['ENG', 'CAB', 'PYTHON', 'PYTHON LAB', 'PYTHON LAB'],
  ['CDC', 'CDC', 'ACC', 'TAM', 'PE'],
  ['ACC', 'ENG', 'TAM', 'PYTHON', 'ENG'],
  ['PYTHON LAB', 'PYTHON LAB', 'NME', 'ACC', 'TAM'],
  ['TAM', 'PYTHON', 'NME', 'ENG', 'PYTHON'],
] as const;

const demoSubjects = [
  'General English',
  'Computer Fundamentals',
  'Business Communication',
  'Database Concepts',
  'Statistics',
  'Environmental Studies',
  'Project Work',
];

export function getPrincipalTimetable(code: string, dayOrder: number): TimetablePeriod[] {
  if (!Number.isInteger(dayOrder) || dayOrder < 1 || dayOrder > 5) {
    throw new Error('Choose a day order from 1 to 5.');
  }
  if (code === 'BCA') {
    return bcaDayOrders[dayOrder - 1].map((subject) => bcaSubjects[subject]);
  }

  const departmentSeed = [...code].reduce((sum, character) => sum + character.charCodeAt(0), 0);
  return Array.from({length: 5}, (_, periodIndex) => {
    const subjectIndex = (departmentSeed + (dayOrder - 1) * 2 + periodIndex) % demoSubjects.length;
    return {
      subject: demoSubjects[subjectIndex],
      subjectCode: `DEMO-${code}-${String(subjectIndex + 1).padStart(2, '0')}`,
      staff: `Demo Staff ${String((departmentSeed + periodIndex) % 12 + 1).padStart(2, '0')}`,
    };
  });
}
