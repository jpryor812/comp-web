export interface JobListing {
  id: string;
  title: string;
  company: string;
  location: string;
  type: 'Full-time' | 'Internship' | 'Part-time' | 'Contract';
  salary: string;
  postedAt: string;
  featured: boolean;
  gradientColors?: [string, string];
  requirements: string[];
}

export const jobListings: JobListing[] = [
  {
    id: '1',
    title: 'Junior Investment Analyst',
    company: 'Goldman Sachs',
    location: 'New York, NY',
    type: 'Full-time',
    salary: '$85K-95K',
    postedAt: '2 days ago',
    featured: true,
    gradientColors: ['#6C5CE7', '#8B75F2'],
    requirements: [
      'Bachelor\'s degree in Finance, Economics, or related field',
      'Strong analytical and quantitative skills',
      'Knowledge of financial markets and investment principles',
      'Completed app Education modules on Financial Analysis'
    ]
  },
  {
    id: '2',
    title: 'Summer Investing Intern',
    company: 'BlackRock',
    location: 'San Francisco, CA',
    type: 'Internship',
    salary: '$30/hr',
    postedAt: '1 week ago',
    featured: true,
    gradientColors: ['#00C9FF', '#92FE9D'],
    requirements: [
      'Currently enrolled in undergraduate program',
      'Demonstrated interest in finance and investing',
      'Strong academic record',
      'Completed at least Level 1 in app Education'
    ]
  },
  {
    id: '3',
    title: 'Portfolio Manager Assistant',
    company: 'Fidelity Investments',
    location: 'Boston, MA',
    type: 'Full-time',
    salary: '$75K-85K',
    postedAt: '3 days ago',
    featured: false,
    requirements: [
      'Bachelor\'s degree in Finance or related field',
      'Series 7 and 63 licenses preferred',
      '1-3 years of experience in financial services',
      'Completed Portfolio Management module in app'
    ]
  },
  {
    id: '4',
    title: 'Market Research Analyst',
    company: 'J.P. Morgan',
    location: 'Chicago, IL',
    type: 'Full-time',
    salary: '$70K-80K',
    postedAt: '5 days ago',
    featured: false,
    requirements: [
      'Bachelor\'s degree in Finance, Economics, or Business',
      'Strong analytical and research skills',
      'Experience with financial data analysis tools',
      'Completed Market Analysis module in app'
    ]
  },
  {
    id: '5',
    title: 'Quantitative Trading Intern',
    company: 'Jane Street',
    location: 'New York, NY',
    type: 'Internship',
    salary: '$45/hr',
    postedAt: '2 weeks ago',
    featured: true,
    gradientColors: ['#FF5E62', '#FF9966'],
    requirements: [
      'Currently pursuing degree in Math, Statistics, CS, or related',
      'Strong programming skills (Python, R, or C++)',
      'Understanding of statistical methods',
      'Participation in Jane Street Options Competition'
    ]
  }
]; 