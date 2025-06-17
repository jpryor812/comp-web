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
      explanation?: string;
    }
  | {
      id: string;
      type: 'true_false';
      prompt: string;
      answer: boolean;
      explanation?: string;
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
      explanation: 'Current assets must sit on the top line when you compare them with current liabilities.',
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
      explanation: 'This liquidity test strips out the least-liquid current asset: inventory.',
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
      explanation: 'Start with revenue, subtract only the direct cost of goods, then scale back to revenue.',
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
      explanation: 'Use bottom-line profit after all expenses and divide by total revenue.',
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
      explanation: 'It’s the classic leverage test: compare all debt to the book value supplied by shareholders.',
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
      explanation: 'Think in “per-share” terms: market price in the numerator, EPS in the denominator.',
    },
  
    /* ───── NUMERIC-CALC QUESTIONS ───── */
    {
      id: 'E07',
      type: 'numeric_calc',
      ratio: 'Current Ratio',
      prompt: 'Cash $10, A/R $20, Inventory $5, Current Liabilities $25. **Current ratio = ?**',
      answer: 1.4,
      tolerance: 0.01,
      explanation: 'Add all three current-asset numbers, then divide by the liabilities given.',
    },
    {
      id: 'E08',
      type: 'numeric_calc',
      ratio: 'Current Ratio',
      prompt: 'Cash $30, A/R $45, Inventory $15, CL $80. **Current ratio = ?**',
      answer: 1.13,
      tolerance: 0.01,
      explanation: 'Current assets go on top; current liabilities stay in the denominator.',
    },
    {
      id: 'E09',
      type: 'numeric_calc',
      ratio: 'Quick Ratio',
      prompt: 'Cash $15, A/R $25, Inventory $20, CL $50. **Quick ratio = ?**',
      answer: 0.8,
      tolerance: 0.01,
      explanation: 'Exclude inventory before dividing by current liabilities.',
    },
    {
      id: 'E10',
      type: 'numeric_calc',
      ratio: 'Quick Ratio',
      prompt: 'Cash $40, A/R $30, Inventory $10, CL $60. **Quick ratio = ?**',
      answer: 1.17,
      tolerance: 0.01,
      explanation: 'Only cash and receivables count toward this fast-liquidity test.',
    },
    {
      id: 'E11',
      type: 'numeric_calc',
      ratio: 'Gross Margin',
      prompt: 'Sales $500, COGS $325. **Gross margin (%) = ?**',
      answer: 0.35,
      tolerance: 0.01,
      explanation: 'Subtract COGS from sales, then express the remainder as a share of sales.',
    },
    {
      id: 'E12',
      type: 'numeric_calc',
      ratio: 'Gross Margin',
      prompt: 'Sales $400, COGS $280. **Gross margin (%) = ?**',
      answer: 0.3,
      tolerance: 0.01,
      explanation: 'Remember gross profit is revenue minus direct cost, not including SG&A.',
    },
    {
      id: 'E13',
      type: 'numeric_calc',
      ratio: 'Net Margin',
      prompt: 'Net Income $84, Revenue $560. **Net margin (%) = ?**',
      answer: 0.15,
      tolerance: 0.01,
      explanation: 'Divide the bottom-line figure (net income) by the top-line figure (revenue).',
    },
    {
      id: 'E14',
      type: 'numeric_calc',
      ratio: 'Net Margin',
      prompt: 'Net Income $50, Revenue $250. **Net margin (%) = ?**',
      answer: 0.2,
      tolerance: 0.01,
      explanation: 'Same logic: net income over revenue gives you the profitability ratio.',
    },
    {
      id: 'E15',
      type: 'numeric_calc',
      ratio: 'Debt-to-Equity',
      prompt: 'Total Debt $100, Total Equity $250. **D/E = ?**',
      answer: 0.4,
      tolerance: 0.01,
      explanation: 'Simply divide the total interest-bearing debt by shareholders’ equity.',
    },
    {
      id: 'E16',
      type: 'numeric_calc',
      ratio: 'Debt-to-Equity',
      prompt: 'Total Debt $180, Total Equity $120. **D/E = ?**',
      answer: 1.5,
      tolerance: 0.01,
      explanation: 'A value above 1 means debt exceeds equity—watch your numerator and denominator.',
    },
    {
      id: 'E17',
      type: 'numeric_calc',
      ratio: 'P/E',
      prompt: 'Share Price $48, EPS $2. **P/E = ?**',
      answer: 24,
      tolerance: 0,
      explanation: 'Divide the market price per share by earnings per share—no other inputs needed.',
    },
    {
      id: 'E18',
      type: 'numeric_calc',
      ratio: 'P/E',
      prompt: 'Share Price $30, EPS $1.5. **P/E = ?**',
      answer: 20,
      tolerance: 0,
      explanation: 'A quick mental check: halve the price, halve EPS; P/E should stay consistent.',
    },
  
    /* ───── CLASSIFICATION MCQs ───── */
    {
      id: 'E19',
      type: 'classification',
      prompt: '**P/E** ratio is best described as a ___ ratio.',
      choices: ['Liquidity', 'Profitability', 'Leverage', 'Valuation'],
      answer: 3,
      explanation: 'It gauges how the market values earnings, not balance-sheet health or margins.',
    },
    {
      id: 'E20',
      type: 'classification',
      prompt: '**Quick ratio** falls under which category?',
      choices: ['Liquidity', 'Profitability', 'Leverage', 'Efficiency'],
      answer: 0,
      explanation: 'Any ratio focused on short-term solvency sits in the liquidity family.',
    },
    {
      id: 'E21',
      type: 'classification',
      prompt: '**Debt-to-Equity** is primarily a ___ ratio.',
      choices: ['Liquidity', 'Profitability', 'Leverage', 'Valuation'],
      answer: 2,
      explanation: 'It measures capital structure—how much debt supports each dollar of equity.',
    },
    {
      id: 'E22',
      type: 'classification',
      prompt: '**Gross margin** is a ___ ratio.',
      choices: ['Liquidity', 'Profitability', 'Leverage', 'Efficiency'],
      answer: 1,
      explanation: 'Margins track how profitable sales are before or after various costs.',
    },
    {
      id: 'E23',
      type: 'classification',
      prompt: '**Net margin** belongs to which category?',
      choices: ['Liquidity', 'Profitability', 'Leverage', 'Valuation'],
      answer: 1,
      explanation: 'Net margin is the most bottom-line measure of profitability.',
    },
    {
      id: 'E24',
      type: 'classification',
      prompt: '**Current ratio** is what kind of ratio?',
      choices: ['Liquidity', 'Profitability', 'Leverage', 'Efficiency'],
      answer: 0,
      explanation: 'It tells you whether near-term assets cover near-term obligations.',
    },
  
    /* ───── TRUE / FALSE ───── */
    {
      id: 'E25',
      type: 'true_false',
      prompt: 'Current Assets $100 and Current Liabilities $150 → The **current ratio is above 1**.',
      answer: false,
      explanation: 'Compare 100 versus 150—if numerator is smaller, the ratio is below 1.',
    },
    {
      id: 'E26',
      type: 'true_false',
      prompt: 'Cash $40, A/R $30, Inventory $50, CL $60 → The **quick ratio is less than 1**.',
      answer: false,
      explanation: 'Drop the inventory first, then check whether the remaining assets top the liabilities.',
    },
    {
      id: 'E27',
      type: 'true_false',
      prompt: 'Sales $300 and COGS $180 give a **gross margin of 40 %**.',
      answer: true,
      explanation: 'Gross profit is 120; 120 divided by 300 indeed equals 40 %.',
    },
    {
      id: 'E28',
      type: 'true_false',
      prompt: 'Net Income $18 on Revenue $120 implies a **net margin of 20 %**.',
      answer: false,
      explanation: 'Do the quick math: 18 over 120 is closer to 15 % than 20 %.',
    },
    {
      id: 'E29',
      type: 'true_false',
      prompt: 'Total Debt $90 and Total Equity $90 → **Debt-to-equity ratio equals 1**.',
      answer: true,
      explanation: 'Equal numerator and denominator produce a leverage ratio of exactly one.',
    },
    {
      id: 'E30',
      type: 'true_false',
      prompt: 'Share Price $50, EPS $5 → The stock trades at a **P/E of 10**.',
      answer: true,
      explanation: 'Divide 50 by 5—you get a neat round figure of 10.',
    }
  ];  

export default financialRatioEasyQuestions; 