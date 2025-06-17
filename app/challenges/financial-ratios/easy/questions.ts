// Financial Ratio Easy Questions
// This file exports an array of questions for the easy level of the Financial Ratios challenge.

export type FinancialRatioQuestion =
  | {
      id: string;
      type: 'formula_mcq' | 'classification';
      ratio?: string;
      prompt: string;
      choices: string[];
      answer: number;
      explanation?: string;
    }
  | {
      id: string;
      type: 'numeric_calc';
      ratio: string;
      prompt: string;
      answer: number;
      tolerance: number;
    }
  | {
      id: string;
      type: 'true_false';
      prompt: string;
      answer: boolean;
    };

export const financialRatioEasyQuestions: FinancialRatioQuestion[] = [
  // FORMULA-MATCH MCQs (6)
  {
    id: 'E01',
    type: 'formula_mcq',
    ratio: 'Current Ratio',
    prompt: 'Which formula correctly defines the **current ratio**?',
    choices: [
      '(Cash + Accounts Receivable + Inventory) ÷ Current Liabilities',
      'Total Liabilities ÷ Total Assets',
      'EBIT ÷ Interest Expense',
      'Current Liabilities ÷ Current Assets',
    ],
    answer: 0,
    explanation: 'Current ratio equals current assets ÷ current liabilities.',
  },
  {
    id: 'E02',
    type: 'formula_mcq',
    ratio: 'Quick Ratio',
    prompt: 'Select the correct **quick ratio** formula.',
    choices: [
      '(Current Assets – Inventory) ÷ Current Liabilities',
      'Net Income ÷ Sales',
      'Total Debt ÷ Total Equity',
      'Inventory ÷ Cost of Goods Sold',
    ],
    answer: 0,
  },
  {
    id: 'E03',
    type: 'formula_mcq',
    ratio: 'Gross Margin',
    prompt: 'Which calculation gives **gross margin**?',
    choices: [
      '(Sales – COGS) ÷ Sales',
      'Net Income ÷ Sales',
      'EBIT ÷ Sales',
      'Sales ÷ COGS',
    ],
    answer: 0,
  },
  {
    id: 'E04',
    type: 'formula_mcq',
    ratio: 'Net Margin',
    prompt: 'Choose the correct **net margin** formula.',
    choices: [
      'Net Income ÷ Sales',
      '(Sales – COGS) ÷ Sales',
      'EBT ÷ Sales',
      'Operating Income ÷ Sales',
    ],
    answer: 0,
  },
  {
    id: 'E05',
    type: 'formula_mcq',
    ratio: 'Debt-to-Equity',
    prompt: 'Debt-to-equity ratio is calculated as …',
    choices: [
      'Total Debt ÷ Total Equity',
      'Total Debt ÷ Total Assets',
      'Total Equity ÷ Total Debt',
      'EBIT ÷ Interest Expense',
    ],
    answer: 0,
  },
  {
    id: 'E06',
    type: 'formula_mcq',
    ratio: 'P/E',
    prompt: 'Pick the correct **price-to-earnings (P/E)** formula.',
    choices: [
      'Share Price ÷ Earnings per Share',
      'Market Cap ÷ Total Sales',
      'EBIT ÷ Enterprise Value',
      'Earnings per Share ÷ Share Price',
    ],
    answer: 0,
  },
  // NUMERIC CALC QUESTIONS (12)
  {
    id: 'E07',
    type: 'numeric_calc',
    ratio: 'Current Ratio',
    prompt: 'Cash $10, A/R $20, Inventory $5, Current Liabilities $25. **Current ratio = ?**',
    answer: 1.4,
    tolerance: 0.01,
  },
  {
    id: 'E08',
    type: 'numeric_calc',
    ratio: 'Current Ratio',
    prompt: 'Cash $30, A/R $45, Inventory $15, CL $80. **Current ratio = ?**',
    answer: 1.13,
    tolerance: 0.01,
  },
  {
    id: 'E09',
    type: 'numeric_calc',
    ratio: 'Quick Ratio',
    prompt: 'Cash $15, A/R $25, Inventory $20, CL $50. **Quick ratio = ?**',
    answer: 0.8,
    tolerance: 0.01,
  },
  {
    id: 'E10',
    type: 'numeric_calc',
    ratio: 'Quick Ratio',
    prompt: 'Cash $40, A/R $30, Inventory $10, CL $60. **Quick ratio = ?**',
    answer: 1.17,
    tolerance: 0.01,
  },
  {
    id: 'E11',
    type: 'numeric_calc',
    ratio: 'Gross Margin',
    prompt: 'Sales $500, COGS $325. **Gross margin (%) = ?**',
    answer: 0.35,
    tolerance: 0.01,
  },
  {
    id: 'E12',
    type: 'numeric_calc',
    ratio: 'Gross Margin',
    prompt: 'Sales $400, COGS $280. **Gross margin (%) = ?**',
    answer: 0.3,
    tolerance: 0.01,
  },
  {
    id: 'E13',
    type: 'numeric_calc',
    ratio: 'Net Margin',
    prompt: 'Net Income $84, Revenue $560. **Net margin (%) = ?**',
    answer: 0.15,
    tolerance: 0.01,
  },
  {
    id: 'E14',
    type: 'numeric_calc',
    ratio: 'Net Margin',
    prompt: 'Net Income $50, Revenue $250. **Net margin (%) = ?**',
    answer: 0.2,
    tolerance: 0.01,
  },
  {
    id: 'E15',
    type: 'numeric_calc',
    ratio: 'Debt-to-Equity',
    prompt: 'Total Debt $100, Total Equity $250. **D/E = ?**',
    answer: 0.4,
    tolerance: 0.01,
  },
  {
    id: 'E16',
    type: 'numeric_calc',
    ratio: 'Debt-to-Equity',
    prompt: 'Total Debt $180, Total Equity $120. **D/E = ?**',
    answer: 1.5,
    tolerance: 0.01,
  },
  {
    id: 'E17',
    type: 'numeric_calc',
    ratio: 'P/E',
    prompt: 'Share Price $48, EPS $2. **P/E = ?**',
    answer: 24,
    tolerance: 0,
  },
  {
    id: 'E18',
    type: 'numeric_calc',
    ratio: 'P/E',
    prompt: 'Share Price $30, EPS $1.5. **P/E = ?**',
    answer: 20,
    tolerance: 0,
  },
  // CLASSIFICATION MCQs (6)
  {
    id: 'E19',
    type: 'classification',
    prompt: '**P/E** ratio is best described as a ___ ratio.',
    choices: ['Liquidity', 'Profitability', 'Leverage', 'Valuation'],
    answer: 3,
  },
  {
    id: 'E20',
    type: 'classification',
    prompt: '**Quick ratio** falls under which category?',
    choices: ['Liquidity', 'Profitability', 'Leverage', 'Efficiency'],
    answer: 0,
  },
  {
    id: 'E21',
    type: 'classification',
    prompt: '**Debt-to-Equity** is primarily a ___ ratio.',
    choices: ['Liquidity', 'Profitability', 'Leverage', 'Valuation'],
    answer: 2,
  },
  {
    id: 'E22',
    type: 'classification',
    prompt: '**Gross margin** is a ___ ratio.',
    choices: ['Liquidity', 'Profitability', 'Leverage', 'Efficiency'],
    answer: 1,
  },
  {
    id: 'E23',
    type: 'classification',
    prompt: '**Net margin** belongs to which category?',
    choices: ['Liquidity', 'Profitability', 'Leverage', 'Valuation'],
    answer: 1,
  },
  {
    id: 'E24',
    type: 'classification',
    prompt: '**Current ratio** is what kind of ratio?',
    choices: ['Liquidity', 'Profitability', 'Leverage', 'Efficiency'],
    answer: 0,
  },
  // TRUE / FALSE (6)
  {
    id: 'E25',
    type: 'true_false',
    prompt: 'Current Assets $100 and Current Liabilities $150 → The **current ratio is above 1**.',
    answer: false,
  },
  {
    id: 'E26',
    type: 'true_false',
    prompt: 'Cash $40, A/R $30, Inventory $50, CL $60 → The **quick ratio is less than 1**.',
    answer: false,
  },
  {
    id: 'E27',
    type: 'true_false',
    prompt: 'Sales $300 and COGS $180 give a **gross margin of 40 %**.',
    answer: true,
  },
  {
    id: 'E28',
    type: 'true_false',
    prompt: 'Net Income $18 on Revenue $120 implies a **net margin of 20 %**.',
    answer: false,
  },
  {
    id: 'E29',
    type: 'true_false',
    prompt: 'Total Debt $90 and Total Equity $90 → **Debt-to-equity ratio equals 1**.',
    answer: true,
  },
  {
    id: 'E30',
    type: 'true_false',
    prompt: 'Share Price $50, EPS $5 → The stock trades at a **P/E of 10**.',
    answer: true,
  },
];

export default financialRatioEasyQuestions; 