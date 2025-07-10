// Mental Math Easy Questions
// This file exports an array of questions for the easy level of the Mental Math challenge.

export type MentalMathQuestion = {
  id: string;
  type: 'numeric_calc';
  prompt: string;
  answer: number;
  tolerance: number;
};

export const mentalMathEasyQuestions: MentalMathQuestion[] = [
  // MULTIPLICATION QUESTIONS (14)
  {
    id: 'M01',
    type: 'numeric_calc',
    prompt: '7 × 8 = ?',
    answer: 56,
    tolerance: 0,
  },
  {
    id: 'M02',
    type: 'numeric_calc',
    prompt: '6 × 9 = ?',
    answer: 54,
    tolerance: 0,
  },
  {
    id: 'M03',
    type: 'numeric_calc',
    prompt: '12 × 7 = ?',
    answer: 84,
    tolerance: 0,
  },
  {
    id: 'M04',
    type: 'numeric_calc',
    prompt: '15 × 4 = ?',
    answer: 60,
    tolerance: 0,
  },
  {
    id: 'M05',
    type: 'numeric_calc',
    prompt: '8 × 13 = ?',
    answer: 104,
    tolerance: 0,
  },
  {
    id: 'M06',
    type: 'numeric_calc',
    prompt: '9 × 11 = ?',
    answer: 99,
    tolerance: 0,
  },
  {
    id: 'M07',
    type: 'numeric_calc',
    prompt: '14 × 6 = ?',
    answer: 84,
    tolerance: 0,
  },
  {
    id: 'M08',
    type: 'numeric_calc',
    prompt: '5 × 17 = ?',
    answer: 85,
    tolerance: 0,
  },
  {
    id: 'M09',
    type: 'numeric_calc',
    prompt: '16 × 3 = ?',
    answer: 48,
    tolerance: 0,
  },
  {
    id: 'M10',
    type: 'numeric_calc',
    prompt: '7 × 15 = ?',
    answer: 105,
    tolerance: 0,
  },
  {
    id: 'M11',
    type: 'numeric_calc',
    prompt: '9 × 14 = ?',
    answer: 126,
    tolerance: 0,
  },
  {
    id: 'M12',
    type: 'numeric_calc',
    prompt: '11 × 8 = ?',
    answer: 88,
    tolerance: 0,
  },
  {
    id: 'M13',
    type: 'numeric_calc',
    prompt: '13 × 6 = ?',
    answer: 78,
    tolerance: 0,
  },
  {
    id: 'M14',
    type: 'numeric_calc',
    prompt: '18 × 4 = ?',
    answer: 72,
    tolerance: 0,
  },

  // DIVISION QUESTIONS (16)
  {
    id: 'M15',
    type: 'numeric_calc',
    prompt: '84 ÷ 7 = ?',
    answer: 12,
    tolerance: 0,
  },
  {
    id: 'M16',
    type: 'numeric_calc',
    prompt: '96 ÷ 8 = ?',
    answer: 12,
    tolerance: 0,
  },
  {
    id: 'M17',
    type: 'numeric_calc',
    prompt: '72 ÷ 9 = ?',
    answer: 8,
    tolerance: 0,
  },
  {
    id: 'M18',
    type: 'numeric_calc',
    prompt: '105 ÷ 15 = ?',
    answer: 7,
    tolerance: 0,
  },
  {
    id: 'M19',
    type: 'numeric_calc',
    prompt: '144 ÷ 12 = ?',
    answer: 12,
    tolerance: 0,
  },
  {
    id: 'M20',
    type: 'numeric_calc',
    prompt: '88 ÷ 11 = ?',
    answer: 8,
    tolerance: 0,
  },
  {
    id: 'M21',
    type: 'numeric_calc',
    prompt: '91 ÷ 13 = ?',
    answer: 7,
    tolerance: 0,
  },
  {
    id: 'M22',
    type: 'numeric_calc',
    prompt: '126 ÷ 9 = ?',
    answer: 14,
    tolerance: 0,
  },
  {
    id: 'M23',
    type: 'numeric_calc',
    prompt: '85 ÷ 5 = ?',
    answer: 17,
    tolerance: 0,
  },
  {
    id: 'M24',
    type: 'numeric_calc',
    prompt: '132 ÷ 11 = ?',
    answer: 12,
    tolerance: 0,
  },
  {
    id: 'M25',
    type: 'numeric_calc',
    prompt: '63 ÷ 7 = ?',
    answer: 9,
    tolerance: 0,
  },
  {
    id: 'M26',
    type: 'numeric_calc',
    prompt: '108 ÷ 12 = ?',
    answer: 9,
    tolerance: 0,
  },
  {
    id: 'M27',
    type: 'numeric_calc',
    prompt: '112 ÷ 14 = ?',
    answer: 8,
    tolerance: 0,
  },
  {
    id: 'M28',
    type: 'numeric_calc',
    prompt: '78 ÷ 6 = ?',
    answer: 13,
    tolerance: 0,
  },
  {
    id: 'M29',
    type: 'numeric_calc',
    prompt: '102 ÷ 17 = ?',
    answer: 6,
    tolerance: 0,
  },
  {
    id: 'M30',
    type: 'numeric_calc',
    prompt: '120 ÷ 15 = ?',
    answer: 8,
    tolerance: 0,
  },
];

export default mentalMathEasyQuestions; 