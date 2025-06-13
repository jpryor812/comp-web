export interface Lesson {
  id: string;
  title: string;
  completed: boolean;
  earnings: number;
  content?: string | (string | Quiz)[];
}

export interface Quiz {
  type: "quiz";
  question: string;
  options: {
    id: string;
    text: string;
  }[];
  correctAnswer: string;
}

export interface EducationModule {
  id: string;
  title: string;
  progressPercentage: number;
  lessons: number;
  category: 'basics' | 'stocks' | 'options' | 'analysis';
  inProgress: boolean;
  completed: boolean;
  locked: boolean;
  iconBg: string;
  totalReward: number;
  lessonsList: Lesson[];
}

export const educationModules: EducationModule[] = [
  {
    id: '1',
    title: 'Investing Fundamentals',
    progressPercentage: 85,
    lessons: 12,
    category: 'basics',
    inProgress: true,
    completed: false,
    locked: false,
    iconBg: '#6C5CE7',
    totalReward: 6,
    lessonsList: [
      { 
        id: '1-1', 
        title: 'Introduction to Investing', 
        completed: true,
        earnings: 1,
        content: [
          "The stock market is a vibrant and dynamic marketplace where individuals and institutions buy and sell tiny pieces of ownership in companies, known as shares or stocks. Though these transactions may seem like they're between you and a computer, they are actually between you and someone else in the world. In the early 1900s, this was done with paper issuances representing ownership in a company, which you could give someone cash for. Today, there are tools and systems in place to help facilitate that transaction electronically for you quickly on your behalf.",
          
          "So, when you buy a stock on Comp, we send your order to the stock exchange where that company you're purchasing stock from is listed. Then, that stock exchange finds someone interested in selling the stock at that price you're purchasing it for, and makes the transaction.",
          
          "This brings us to a very important lesson every investor must understand for their entire career: when you're buying, someone is selling, and when you're selling, someone is buying. The point being that it's important to consider why someone would sell you stock you're so interested in buying, and vice versa. What do they see that you don't? Why are you so confident, and they're so doubtful?",
          
          "Every investor must remember the fact that the stock market is a marketplace between buyers and sellers, so you should always deeply consider your buying and selling decisions to ensure they are the best decisions for your financial future.",
          
          {
            type: "quiz",
            question: "What happens when you buy a stock?\n\nA. It gets sent to the stock market to fulfill the transaction\nB. Comp, or a platform like it, sells the stock to you\nC. Someone else in the world is selling you that stock",
            options: [
              { id: "D", text: "A, B, and C" },
              { id: "E", text: "A and B" },
              { id: "F", text: "B and C" },
              { id: "G", text: "A and C" }
            ],
            correctAnswer: "G"
          }
        ]
      },
      { 
        id: '1-2', 
        title: 'Understanding Risk vs. Reward', 
        completed: true,
        earnings: 1,
        content: `# Understanding Risk vs. Reward

Risk and reward are the two sides of the investing coin. Generally, the higher the potential return of an investment, the higher the risk.

## Risk Types:
- **Market risk**: The possibility that the entire market will decline
- **Inflation risk**: The chance that inflation will reduce your investment's purchasing power
- **Liquidity risk**: The possibility you won't be able to sell your investment when desired
- **Concentration risk**: Having too much of your portfolio in one investment

## Measuring Risk:
- **Volatility**: How much an investment's price varies over time
- **Beta**: How volatile an investment is compared to the market
- **Standard Deviation**: Statistical measure of price variation

## The Risk-Reward Relationship:
- Low risk, low reward: Savings accounts, CDs, Treasury bonds
- Medium risk, medium reward: Corporate bonds, dividend stocks, balanced mutual funds
- High risk, high reward: Growth stocks, emerging markets, cryptocurrencies

Your personal risk tolerance depends on factors like your investment timeline, financial goals, and comfort with market fluctuations.`
      },
      { id: '1-3', title: 'Building Your First Portfolio', completed: true, earnings: 1 },
      { id: '1-4', title: 'Asset Allocation Basics', completed: true, earnings: 1 },
      { id: '1-5', title: 'Understanding Investment Fees', completed: false, earnings: 1 },
      { id: '1-6', title: 'Tax-Efficient Investing', completed: false, earnings: 1 },
    ]
  },
  {
    id: '2',
    title: 'What does it mean to invest in stocks?',
    progressPercentage: 60,
    lessons: 8,
    category: 'stocks',
    inProgress: true,
    completed: false,
    locked: false,
    iconBg: '#00C9FF',
    totalReward: 5,
    lessonsList: [
      { id: '2-1', title: 'Introduction to the Stock Market', completed: true, earnings: 1 },
      { id: '2-2', title: 'How Stock Markets Work', completed: true, earnings: 1 },
      { id: '2-3', title: 'Reading Stock Quotes', completed: true, earnings: 1 },
      { id: '2-4', title: 'Understanding Market Indices', completed: false, earnings: 1 },
      { id: '2-5', title: 'Introduction to Stock Analysis', completed: false, earnings: 1 },
    ]
  },
  {
    id: '3',
    title: 'Options Basics',
    progressPercentage: 40,
    lessons: 10,
    category: 'options',
    inProgress: true,
    completed: false,
    locked: false,
    iconBg: '#FF8A65',
    totalReward: 5,
    lessonsList: [
      { id: '3-1', title: 'What are Options?', completed: true, earnings: 1 },
      { id: '3-2', title: 'Calls and Puts Explained', completed: true, earnings: 1 },
      { id: '3-3', title: 'Options Pricing Basics', completed: false, earnings: 1 },
      { id: '3-4', title: 'Basic Options Strategies', completed: false, earnings: 1 },
      { id: '3-5', title: 'Options Risk Management', completed: false, earnings: 1 },
    ]
  },
  {
    id: '4',
    title: 'Retirement Planning',
    progressPercentage: 0,
    lessons: 6,
    category: 'basics',
    inProgress: false,
    completed: false,
    locked: true,
    iconBg: '#4E65FF',
    totalReward: 4,
    lessonsList: [
      { id: '4-1', title: 'Retirement Account Types', completed: false, earnings: 1 },
      { id: '4-2', title: 'Calculating Retirement Needs', completed: false, earnings: 1 },
      { id: '4-3', title: 'Social Security Planning', completed: false, earnings: 1 },
      { id: '4-4', title: 'Withdrawal Strategies', completed: false, earnings: 1 },
    ]
  },
  {
    id: '5',
    title: 'Risk Management',
    progressPercentage: 100,
    lessons: 9,
    category: 'analysis',
    inProgress: false,
    completed: true,
    locked: false,
    iconBg: '#AA26DA',
    totalReward: 5,
    lessonsList: [
      { id: '5-1', title: 'Understanding Risk Types', completed: true, earnings: 1 },
      { id: '5-2', title: 'Portfolio Diversification', completed: true, earnings: 1 },
      { id: '5-3', title: 'Hedging Strategies', completed: true, earnings: 1 },
      { id: '5-4', title: 'Position Sizing', completed: true, earnings: 1 },
      { id: '5-5', title: 'Using Stop Loss Orders', completed: true, earnings: 1 },
    ]
  },
]; 