"use client";

import { useState, useEffect } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Combobox } from "@/components/ui/combobox";
import { DatePicker } from "@/components/ui/date-picker";
import { 
  TrendingUp, 
  Target, 
  DollarSign, 
  Calendar, 
  BarChart3, 
  Shield, 
  Zap,
  Brain,
  AlertTriangle,
  BookOpen,
  Calculator,
  Trophy,
  ArrowRight,
  CheckCircle,
  Star
} from "lucide-react";
import React from "react";
import { useRouter } from 'next/navigation';
import { DCFSelector } from './DCFSelector';
import { DCFDisplayForThesis } from './DCFDisplayForThesis';

// Import hardcoded stock data
const stockData = {
  'AAPL': { price: 175.43, name: 'Apple Inc.' },
  'MSFT': { price: 378.85, name: 'Microsoft Corporation' },
  'GOOGL': { price: 142.56, name: 'Alphabet Inc.' },
  'AMZN': { price: 145.24, name: 'Amazon.com Inc.' },
  'TSLA': { price: 248.42, name: 'Tesla Inc.' },
  'META': { price: 334.92, name: 'Meta Platforms Inc.' },
  'NVDA': { price: 485.09, name: 'NVIDIA Corporation' },
  'NFLX': { price: 492.42, name: 'Netflix Inc.' }
};

// Create options for the combobox
const tickerOptions = Object.entries(stockData).map(([symbol, data]) => ({
  value: symbol,
  label: `${symbol} - ${data.name}`,
  name: data.name,
  price: data.price
}));

// Zod schema for form validation
const investmentThesisSchema = z.object({
  // Core trade ticket
  ticker: z.object({
    symbol: z.string().min(1, 'Ticker symbol is required'),
    name: z.string().min(1, 'Ticker name is required'),
  }),
  purchaseDate: z.date({ required_error: 'Purchase date is required' }),
  purchasePrice: z.number().min(0.01, 'Purchase price is required'),
  shares: z.number().min(0.01, 'Number of shares is required'),
  portfolioPercentage: z.number().min(0).max(25).optional(),

  // Thesis snapshot
  bullCase: z.string().min(1, 'Bull case is required').max(200),
  bearCase: z.string().max(200),
  timeHorizon: z.enum(["<6 mo", "6-18 mo", ">18 mo"]),
  whyNow: z.array(z.string()),
  conviction: z.number().min(1).max(5),

  // Valuation targets
  baseCaseTarget: z.number().optional(),
  bearCaseTarget: z.number().optional(),
  bullCaseTarget: z.number().optional(),
  bearCaseSummary: z.string().max(150).optional(),
  baseCaseSummary: z.string().max(150).optional(),
  bullCaseSummary: z.string().max(400).optional(),

  // Competitive edge
  sevenPowersSelection: z.record(z.boolean()).optional(),
  sevenPowersExplanations: z.record(z.string().max(400)).optional(),

  // Risk & exit rules
  primaryRisks: z.array(z.string()),
  preMortemFlag: z.string().optional(),
  exitTrigger: z.object({
    type: z.enum(["price-target", "catalyst", "stop-loss", "review"]),
    value: z.string().optional(),
  }),

  // Tracking metrics
  trackingMetrics: z.array(z.object({
    name: z.string(),
    value: z.string(),
    source: z.string().url(),
  })),

  // References & research
  sources: z.array(z.string().url()),
  analystRatingDelta: z.enum(["Above Street", "Inline", "Below Street"]).optional(),

  // New fields
  risksAndMitigations: z.string().max(1500),
  catalystsForGrowth: z.string().max(1500),

  // DCF Analysis
  dcfAnalysisId: z.string().optional(),
});

type InvestmentThesisFormData = z.infer<typeof investmentThesisSchema>;

interface InvestmentThesisFormProps {
  portfolioValue?: number;
  userId: string;
  onSubmit: (data: InvestmentThesisFormData) => void;
}

const COMPETITIVE_EDGE_OPTIONS = [
  { value: "network-effects", label: "Network Effects", icon: "🌐" },
  { value: "scale-economies", label: "Scale Economies", icon: "📈" },
  { value: "switching-costs", label: "Switching Costs", icon: "🔒" },
  { value: "brand", label: "Brand", icon: "🏆" },
  { value: "cornered-resource", label: "Cornered Resource", icon: "💎" },
  { value: "process-power", label: "Process Power", icon: "⚙️" },
  { value: "counter-positioning", label: "Counter Positioning", icon: "🎯" },
];

const PRIMARY_RISKS = [
  { value: "Regulation", icon: "📋" },
  { value: "FX", icon: "💱" },
  { value: "Execution", icon: "⚡" },
  { value: "Leverage", icon: "⚖️" },
  { value: "Competition", icon: "🥊" },
  { value: "Technology", icon: "💻" },
  { value: "Market", icon: "📊" },
  { value: "Management", icon: "👥" },
];

const WHY_NOW_OPTIONS = [
  { value: "Earnings", icon: "💰" },
  { value: "Product Launch", icon: "🚀" },
  { value: "Macro", icon: "🌍" },
  { value: "Spin-off", icon: "🔄" },
  { value: "Activist", icon: "📢" },
  { value: "Other", icon: "✨" },
];

export function InvestmentThesisForm({
  portfolioValue,
  userId,
  onSubmit,
}: InvestmentThesisFormProps) {
  const [currentStep, setCurrentStep] = useState(1);
  const [isLoaded, setIsLoaded] = useState(false);
  const [selectedDCFData, setSelectedDCFData] = useState<any>(null);
  const [selectedDCFId, setSelectedDCFId] = useState<string>('');
  const router = useRouter();
  
  const form = useForm<InvestmentThesisFormData>({
    resolver: zodResolver(investmentThesisSchema),
    defaultValues: {
      ticker: { symbol: "", name: "" },
      purchaseDate: new Date(),
      purchasePrice: 0,
      shares: 0,
      portfolioPercentage: 0,
      bullCase: "",
      bearCase: "",
      timeHorizon: "6-18 mo",
      whyNow: [],
      conviction: 3,
      baseCaseTarget: undefined,
      bearCaseTarget: undefined,
      bullCaseTarget: undefined,
      bearCaseSummary: "",
      baseCaseSummary: "",
      bullCaseSummary: "",
      sevenPowersSelection: {},
      sevenPowersExplanations: {},
      primaryRisks: [],
      preMortemFlag: "",
      exitTrigger: {
        type: "price-target",
        value: "",
      },
      trackingMetrics: [],
      sources: [],
      analystRatingDelta: "Inline",
      risksAndMitigations: "",
      catalystsForGrowth: "",
      dcfAnalysisId: "",
    },
  });

  useEffect(() => {
    setIsLoaded(true);
  }, []);

  // Autosave functionality
  useEffect(() => {
    const subscription = form.watch((value) => {
      const debounceTimer = setTimeout(() => {
        if (value.ticker?.symbol) {
          localStorage.setItem(
            `${userId}-${value.ticker.symbol}`,
            JSON.stringify(value)
          );
        }
      }, 5000);

      return () => clearTimeout(debounceTimer);
    });

    return () => subscription.unsubscribe();
  }, [form, userId]);

  // Calculate portfolio percentage
  const calculatePortfolioPercentage = () => {
    const price = form.watch("purchasePrice");
    const shares = form.watch("shares");
    const fixedPortfolioValue = 100000; // Fixed $100,000 portfolio value
    if (!price || !shares) return 0;
    return ((price * shares) / fixedPortfolioValue) * 100;
  };

  // Calculate total purchase amount
  const calculateTotalPurchaseAmount = () => {
    const price = form.watch("purchasePrice");
    const shares = form.watch("shares");
    if (!price || !shares) return 0;
    return price * shares;
  };

  // Handle ticker selection
  const handleTickerSelection = (value: string) => {
    console.log('Ticker selected:', value); // Debug log
    const selectedStock = stockData[value as keyof typeof stockData];
    if (selectedStock) {
      console.log('Setting ticker data:', { symbol: value, name: selectedStock.name, price: selectedStock.price }); // Debug log
      form.setValue("ticker", { symbol: value, name: selectedStock.name });
      form.setValue("purchasePrice", selectedStock.price);
    }
  };

  // Handle DCF selection
  const handleDCFSelected = (dcfData: any) => {
    setSelectedDCFData(dcfData);
    setSelectedDCFId(dcfData.id);
    form.setValue("dcfAnalysisId", dcfData.id);
  };

  // Handle DCF clear
  const handleDCFClear = () => {
    setSelectedDCFData(null);
    setSelectedDCFId('');
    form.setValue("dcfAnalysisId", "");
  };

  const steps = [
    { id: 1, title: "Trade Details", icon: DollarSign },
    { id: 2, title: "Thesis", icon: Brain },
    { id: 3, title: "Valuation", icon: Calculator },
    { id: 4, title: "Risk Analysis", icon: Shield },
  ];

  return (
    <div className="min-h-screen animated-gradient-bg">
      <div className={`relative transition-all duration-1000 transform ${isLoaded ? 'translate-y-0 opacity-100' : 'translate-y-10 opacity-0'}`}>
        <div className="max-w-6xl mx-auto px-6 py-8">
          {/* Header */}
          <div className="text-center mb-8">
            <h1 className="text-3xl md:text-4xl font-bold mb-4 bg-clip-text text-transparent bg-gradient-to-r from-purple-600 via-blue-500 to-purple-600">
              Investment Thesis Builder
            </h1>
            <p className="text-lg text-gray-600 mb-6">Build a comprehensive investment thesis with professional-grade analysis</p>
          </div>

          {/* DCF Builder Link */}
          <div className="bg-gradient-to-r from-blue-500 to-purple-600 rounded-2xl p-6 mb-8 text-white shadow-lg">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div className="bg-white/20 rounded-full p-3">
                  <Calculator className="w-8 h-8" />
                </div>
                <div>
                  <h3 className="text-xl font-bold mb-1">Build a DCF Model</h3>
                  <p className="text-blue-100">Support your valuation targets with a professional DCF analysis</p>
                </div>
              </div>
              <Button 
                variant="secondary" 
                className="bg-white text-purple-600 hover:bg-gray-100"
                onClick={() => router.push('/dcf-builder')}
              >
                <span>Launch DCF Builder</span>
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </div>
          </div>

          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
              {/* Core trade ticket section */}
              <div className="bg-white bg-opacity-95 rounded-2xl shadow-md p-8 hover:shadow-xl transition-all duration-300">
                <div className="flex items-center space-x-3 mb-6">
                  <div className="bg-purple-100 rounded-full p-3">
                    <DollarSign className="w-6 h-6 text-purple-600" />
                  </div>
                  <h2 className="text-2xl font-bold text-gray-800">Trade Details</h2>
                  <span className="text-xs text-red-500 ml-2 -mt-6">*required</span>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <FormField
                    control={form.control}
                    name="ticker"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-gray-700 font-semibold">Ticker Symbol</FormLabel>
                        <FormControl>
                          <Select
                            value={field.value?.symbol || ""}
                            onValueChange={(value) => {
                              handleTickerSelection(value);
                            }}
                          >
                            <SelectTrigger className="border-gray-300 focus:border-purple-500 focus:ring-purple-500">
                              <SelectValue placeholder="Search for a ticker..." />
                            </SelectTrigger>
                            <SelectContent>
                              {tickerOptions.map((option) => (
                                <SelectItem key={option.value} value={option.value}>
                                  {option.label}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <FormField
                    control={form.control}
                    name="purchaseDate"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-gray-700 font-semibold">Purchase Date</FormLabel>
                        <FormControl>
                          <DatePicker
                            date={field.value}
                            onDateChange={field.onChange}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <div className="md:col-span-2">
                    <div className="md:grid md:grid-cols-4 gap-6 flex flex-col">
                      {/* Purchase Price */}
                      <FormField
                        control={form.control}
                        name="purchasePrice"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-gray-700 font-semibold">Purchase Price ($)</FormLabel>
                            <FormControl>
                              <Input
                                type="number"
                                min={0}
                                step={0.01}
                                value={field.value || 0}
                                disabled
                                className="border-gray-300 bg-gray-50 text-gray-500 pl-2"
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      {/* Number of Shares */}
                      <FormField
                        control={form.control}
                        name="shares"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-gray-700 font-semibold">Number of Shares</FormLabel>
                            <FormControl>
                              <Input
                                type="number"
                                min={0}
                                step={0.01}
                                placeholder="0"
                                className="border-gray-300 focus:border-purple-500 focus:ring-purple-500"
                                value={field.value || ""}
                                onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      {/* Portfolio Allocation */}
                      <FormField
                        control={form.control}
                        name="portfolioPercentage"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-gray-700 font-semibold">Portfolio Allocation (%)</FormLabel>
                            <FormControl>
                              <div className="relative flex items-center">
                                <Input
                                  type="number"
                                  min={0}
                                  max={25}
                                  step={0.01}
                                  value={calculatePortfolioPercentage().toFixed(2)}
                                  disabled
                                  className="border-gray-300 bg-gray-50 pr-8"
                                />
                              </div>
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      {/* Total Purchase Amount */}
                      <FormItem>
                        <FormLabel className="text-gray-700 font-semibold">Total Purchase Amount ($)</FormLabel>
                        <FormControl>
                          <div className="relative flex items-center">
                            <Input
                              type="number"
                              value={calculateTotalPurchaseAmount().toFixed(2)}
                              disabled
                              className="border-gray-300 bg-gray-50 pl-2"
                            />
                          </div>
                        </FormControl>
                      </FormItem>
                    </div>
                  </div>
                </div>
              </div>

              {/* Valuation targets section */}
              <div className="bg-white bg-opacity-95 rounded-2xl shadow-md p-8 hover:shadow-xl transition-all duration-300">
                <div className="flex items-center space-x-3 mb-6">
                  <div className="bg-green-100 rounded-full p-3">
                    <Calculator className="w-6 h-6 text-green-600" />
                  </div>
                  <h2 className="text-2xl font-bold text-gray-800">Valuation Targets</h2>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                  {/* Bear Case */}
                  <div className="space-y-4">
                    <FormField
                      control={form.control}
                      name="bearCaseTarget"
                      render={({ field }) => (
                        <FormItem>
                          <div className="flex justify-between items-center">
                            <FormLabel className="text-gray-700 font-semibold flex items-center">
                              <AlertTriangle className="w-4 h-4 mr-2 text-red-600" />
                              Bear Case Target
                            </FormLabel>
                            <FormControl>
                              <div className="relative w-20">
                                <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-gray-500">$</span>
                                <Input
                                  type="number"
                                  min={0}
                                  step={0.01}
                                  className="border-gray-300 focus:border-red-500 focus:ring-red-500 w-full pl-7"
                                  placeholder="0"
                                  {...field}
                                  onChange={(e) => field.onChange(e.target.value === '' ? undefined : parseFloat(e.target.value))}
                                  value={field.value ?? ''}
                                />
                              </div>
                            </FormControl>
                          </div>
                          <FormMessage className="text-right" />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="bearCaseSummary"
                      render={({ field }) => (
                        <FormItem>
                          <FormControl>
                            <Textarea
                              maxLength={750}
                              placeholder="What is the worst case scenario?"
                              className="border-gray-300 focus:border-red-500 focus:ring-red-500 min-h-[100px]"
                              {...field}
                            />
                          </FormControl>
                          <FormDescription className="text-right">
                            {field.value?.length || 0}/750
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  {/* Base Case */}
                  <div className="space-y-4">
                    <FormField
                      control={form.control}
                      name="baseCaseTarget"
                      render={({ field }) => (
                        <FormItem>
                          <div className="flex justify-between items-center">
                            <FormLabel className="text-gray-700 font-semibold flex items-center">
                              <Target className="w-4 h-4 mr-2 text-blue-600" />
                              Base Case Target
                            </FormLabel>
                            <FormControl>
                              <div className="relative w-20">
                                <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-gray-500">$</span>
                                <Input
                                  type="number"
                                  min={0}
                                  step={0.01}
                                  className="border-gray-300 focus:border-blue-500 focus:ring-blue-500 w-full pl-7"
                                  placeholder="0"
                                  {...field}
                                  onChange={(e) => field.onChange(e.target.value === '' ? undefined : parseFloat(e.target.value))}
                                  value={field.value ?? ''}
                                />
                              </div>
                            </FormControl>
                          </div>
                          <FormMessage className="text-right" />
                        </FormItem>
                      )}
                    />
                     <FormField
                      control={form.control}
                      name="baseCaseSummary"
                      render={({ field }) => (
                        <FormItem>
                          <FormControl>
                            <Textarea
                              maxLength={750}
                              placeholder="What would cause the status quo to continue?"
                              className="border-gray-300 focus:border-blue-500 focus:ring-blue-500 min-h-[100px]"
                              {...field}
                            />
                          </FormControl>
                           <FormDescription className="text-right">
                              {field.value?.length || 0}/750
                           </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  
                  {/* Bull Case */}
                  <div className="space-y-4">
                    <FormField
                      control={form.control}
                      name="bullCaseTarget"
                      render={({ field }) => (
                        <FormItem>
                          <div className="flex justify-between items-center">
                            <FormLabel className="text-gray-700 font-semibold flex items-center">
                              <TrendingUp className="w-4 h-4 mr-2 text-green-600" />
                              Bull Case Target
                            </FormLabel>
                            <FormControl>
                              <div className="relative w-20">
                                <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-gray-500">$</span>
                                <Input
                                  type="number"
                                  min={0}
                                  step={0.01}
                                  className="border-gray-300 focus:border-green-500 focus:ring-green-500 w-full pl-7"
                                  placeholder="0"
                                  {...field}
                                  onChange={(e) => field.onChange(e.target.value === '' ? undefined : parseFloat(e.target.value))}
                                  value={field.value ?? ''}
                                />
                              </div>
                            </FormControl>
                          </div>
                          <FormMessage className="text-right" />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="bullCaseSummary"
                      render={({ field }) => (
                        <FormItem>
                          <FormControl>
                            <Textarea
                              maxLength={750}
                              placeholder="What is the best case scenario?"
                              className="border-gray-300 focus:border-green-500 focus:ring-green-500 min-h-[100px]"
                              {...field}
                            />
                          </FormControl>
                           <FormDescription className="text-right">
                              {field.value?.length || 0}/750
                           </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                </div>
              </div>

              {/* Risks and Mitigations */}
              <div className="bg-white bg-opacity-95 rounded-2xl shadow-md p-8 hover:shadow-xl transition-all duration-300 mb-8">
                <div className="flex items-center space-x-3 mb-6">
                  <div className="bg-yellow-100 rounded-full p-3">
                    <span className="text-2xl">🛡️</span>
                  </div>
                  <h2 className="text-2xl font-bold text-gray-800">Risks & Mitigations / Catalysts for Growth</h2>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Risks & Mitigations Field */}
                  <FormField
                    control={form.control}
                    name="risksAndMitigations"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-gray-700 font-semibold flex items-center">🛡️ Risks & Mitigations</FormLabel>
                        <FormControl>
                          <Textarea
                            maxLength={1500}
                            placeholder="Describe key risks and what the company needs to do to mitigate them."
                            className="border-gray-300 focus:border-yellow-500 focus:ring-yellow-500 min-h-[100px]"
                            {...field}
                          />
                        </FormControl>
                        <FormDescription className="text-gray-600">{field.value?.length || 0}/1500</FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  {/* Catalysts for Growth Field */}
                  <FormField
                    control={form.control}
                    name="catalystsForGrowth"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-gray-700 font-semibold flex items-center">🚀 Catalysts for Growth</FormLabel>
                        <FormControl>
                          <Textarea
                            maxLength={1500}
                            placeholder="What are the main catalysts for growth? (e.g., new products, market expansion, etc.)"
                            className="border-gray-300 focus:border-green-500 focus:ring-green-500 min-h-[100px]"
                            {...field}
                          />
                        </FormControl>
                        <FormDescription className="text-gray-600">{field.value?.length || 0}/1500</FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </div>

              {/* Competitive edge section */}
              <div className="bg-white bg-opacity-95 rounded-2xl shadow-md p-8 hover:shadow-xl transition-all duration-300">
                <div className="flex items-center space-x-3 mb-6">
                  <div className="bg-purple-100 rounded-full p-3">
                    <Shield className="w-6 h-6 text-purple-600" />
                  </div>
                  <h2 className="text-2xl font-bold text-gray-800">Seven Powers Analysis</h2>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-3">
                  {COMPETITIVE_EDGE_OPTIONS.map((option) => (
                    <React.Fragment key={option.value}>
                      {/* Left Column Item: Power Selector */}
                      <FormField
                        control={form.control}
                        name={`sevenPowersSelection.${option.value}`}
                        render={({ field }) => (
                          <FormItem className="flex items-center justify-between p-3 border border-gray-200 rounded-lg h-full">
                            <div className="flex items-center space-x-3">
                              <span className="text-2xl align-middle">{option.icon}</span>
                              <FormLabel className="font-medium text-gray-700 cursor-pointer leading-tight">
                                {option.label}
                              </FormLabel>
                            </div>
                            <FormControl>
                              <div className="flex items-center border border-gray-300 rounded-lg p-0.5 bg-gray-50">
                                <button
                                  type="button"
                                  onClick={() => field.onChange(true)}
                                  className={`px-3 py-1 text-sm font-semibold rounded-md transition-colors ${
                                    field.value === true
                                      ? 'bg-purple-600 text-white shadow-sm'
                                      : 'bg-transparent text-gray-600 hover:bg-gray-200'
                                  }`}
                                >
                                  Yes
                                </button>
                                <div className="w-px h-5 bg-gray-300 mx-1" />
                                <button
                                  type="button"
                                  onClick={() => field.onChange(false)}
                                  className={`px-3 py-1 text-sm font-semibold rounded-md transition-colors ${
                                    field.value === false
                                      ? 'bg-purple-600 text-white shadow-sm'
                                      : 'bg-transparent text-gray-600 hover:bg-gray-200'
                                  }`}
                                >
                                  No
                                </button>
                              </div>
                            </FormControl>
                          </FormItem>
                        )}
                      />

                      {/* Right Column Item: Explanation Textbox */}
                      <FormField
                        control={form.control}
                        name={`sevenPowersExplanations.${option.value}`}
                        render={({ field }) => (
                          <FormItem className="h-full">
                            <FormControl>
                              <Textarea
                                maxLength={400}
                                placeholder="If yes, why? If no, why not?"
                                className="border-gray-300 focus:border-purple-500 focus:ring-purple-500 h-full resize-none"
                                {...field}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </React.Fragment>
                  ))}
                </div>
              </div>
                    {/* Thesis snapshot section */}
                <div className="bg-white bg-opacity-95 rounded-2xl shadow-md p-8 hover:shadow-xl transition-all duration-300">
                <div className="flex items-center space-x-3 mb-6">
                  <div className="bg-blue-100 rounded-full p-3">
                    <Brain className="w-6 h-6 text-blue-600" />
                  </div>
                  <h2 className="text-2xl font-bold text-gray-800">Investment Thesis Summary</h2>
                  <span className="text-xs text-red-500 ml-2 -mt-6">*required</span>
                </div>
                
                <div className="w-full">
                  <FormField
                    control={form.control}
                    name="bullCase"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-gray-700 font-semibold flex items-center">
                          <TrendingUp className="w-4 h-4 mr-2 text-green-600" />
                          Bull Case
                        </FormLabel>
                        <FormControl>
                          <Textarea
                            maxLength={2000}
                            placeholder="Summarize why you're buying this stock. What are you worried about and what are you excited about? What could go wrong? What could go right? Why is now a good time to buy?"
                            className="border-gray-300 focus:border-green-500 focus:ring-green-500 min-h-[120px]"
                            {...field}
                          />
                        </FormControl>
                        <FormDescription className="text-gray-600">
                          {field.value?.length || 0}/5000 characters
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </div>

              {/* DCF Analysis Section */}
              <div className="bg-white bg-opacity-95 rounded-2xl shadow-md p-8 hover:shadow-xl transition-all duration-300">
                <div className="flex items-center space-x-3 mb-6">
                  <div className="bg-blue-100 rounded-full p-3">
                    <Calculator className="w-6 h-6 text-blue-600" />
                  </div>
                  <h2 className="text-2xl font-bold text-gray-800">DCF Analysis</h2>
                  <span className="text-xs text-gray-500 ml-2 -mt-6">Link your DCF model to support your valuation targets</span>
                </div>

                <DCFSelector
                  onDCFSelected={handleDCFSelected}
                  onClearSelection={handleDCFClear}
                  selectedDCFId={selectedDCFId}
                />

                {selectedDCFData && (
                  <div className="mt-6">
                    <DCFDisplayForThesis dcfData={selectedDCFData} />
                  </div>
                )}
              </div>





              {/* Submit Button */}
              <div className="flex justify-center space-x-4">
                <Button 
                  type="submit" 
                  className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white px-8 py-4 text-lg font-semibold rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1"
                >
                  <CheckCircle className="w-5 h-5 mr-2" />
                  Submit Investment Thesis
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  className="px-8 py-4 text-lg font-semibold rounded-xl border border-blue-600 text-blue-600 hover:bg-blue-50"
                  onClick={() => {
                    const data = form.getValues();
                    const previewData = {
                      ...data,
                      dcfData: selectedDCFData
                    };
                    localStorage.setItem('investment-thesis-preview', JSON.stringify(previewData));
                    window.open('/investment-thesis-preview', '_blank');
                  }}
                >
                  📝 Preview Investment Thesis
                </Button>
              </div>
            </form>
          </Form>
        </div>
      </div>
    </div>
  );
}

export function InvestmentThesisPreview({ data }: { data: any }) {
  // Helper for section rows
  const Section = ({ icon, title, children }: { icon: string; title: string; children: React.ReactNode }) => (
    <div className="mb-6">
      <div className="flex items-center mb-2">
        <span className="text-2xl mr-2">{icon}</span>
        <h3 className="text-xl font-bold tracking-tight text-gray-800">{title}</h3>
      </div>
      <div className="pl-2 text-gray-700 text-base">
        {children}
      </div>
    </div>
  );

  // Helper for array display
  const List = ({ items }: { items: string[] }) => (
    <ul className="list-disc pl-6">
      {items && items.length > 0 ? items.map((item, i) => <li key={i}>{item}</li>) : <li className="text-gray-400">None</li>}
    </ul>
  );

  return (
    <div className="bg-white p-8 rounded-lg shadow max-w-2xl mx-auto font-sans text-gray-900 print:bg-white print:shadow-none">
      {/* Header */}
      <div className="border-b pb-4 mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight mb-1">Investment Thesis</h1>
          <div className="text-gray-500 text-sm">Prepared for: <span className="font-semibold">{data.ticker?.symbol} {data.ticker?.name && `- ${data.ticker.name}`}</span></div>
        </div>
        <div className="text-right mt-2 sm:mt-0">
          <span className="inline-block bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-xs font-semibold">{new Date().toLocaleDateString()}</span>
        </div>
      </div>

      {/* Trade Details */}
      <Section icon="💵" title="Trade Details">
        <div className="grid grid-cols-2 gap-2">
          <div><span className="font-semibold">Ticker:</span> {data.ticker?.symbol} {data.ticker?.name && `- ${data.ticker.name}`}</div>
          <div><span className="font-semibold">Purchase Date:</span> {data.purchaseDate ? new Date(data.purchaseDate).toLocaleDateString() : '-'}</div>
          <div><span className="font-semibold">Purchase Price:</span> ${data.purchasePrice}</div>
          <div><span className="font-semibold">Shares:</span> {data.shares}</div>
          <div><span className="font-semibold">Portfolio Allocation:</span> {data.portfolioPercentage ? `${data.portfolioPercentage.toFixed(2)}%` : '-'} </div>
          <div><span className="font-semibold">Total Purchase Amount:</span> ${(data.purchasePrice * data.shares).toFixed(2)}</div>
        </div>
      </Section>

      {/* Valuation Targets */}
      <Section icon="🎯" title="Valuation Targets">
        <div className="grid grid-cols-3 gap-4">
          <div>
            <div className="font-semibold text-red-600 flex items-center"><span className="mr-1">⚠️</span>Bear Case</div>
            <div className="mb-1">Target: ${data.bearCaseTarget ?? '-'}</div>
            <div className="text-xs text-gray-500">{data.bearCaseSummary || <span className="text-gray-300">No summary</span>}</div>
          </div>
          <div>
            <div className="font-semibold text-blue-600 flex items-center"><span className="mr-1">🎯</span>Base Case</div>
            <div className="mb-1">Target: ${data.baseCaseTarget ?? '-'}</div>
            <div className="text-xs text-gray-500">{data.baseCaseSummary || <span className="text-gray-300">No summary</span>}</div>
          </div>
          <div>
            <div className="font-semibold text-green-600 flex items-center"><span className="mr-1">📈</span>Bull Case</div>
            <div className="mb-1">Target: ${data.bullCaseTarget ?? '-'}</div>
            <div className="text-xs text-gray-500">{data.bullCaseSummary || <span className="text-gray-300">No summary</span>}</div>
          </div>
        </div>
      </Section>

      {/* Risks and Mitigations */}
      <Section icon="" title="">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <div className="font-semibold flex items-center text-yellow-700 mb-1">🛡️ Risks & Mitigations</div>
            <div className="text-gray-700 whitespace-pre-line">{data.risksAndMitigations || <span className="text-gray-400">No risks or mitigations provided.</span>}</div>
          </div>
          <div>
            <div className="font-semibold flex items-center text-green-700 mb-1">🚀 Catalysts for Growth</div>
            <div className="text-gray-700 whitespace-pre-line">{data.catalystsForGrowth || <span className="text-gray-400">No catalysts provided.</span>}</div>
          </div>
        </div>
      </Section>

      {/* Seven Powers Analysis */}
      <Section icon="🛡️" title="Seven Powers Analysis">
        {data.sevenPowersSelection && Object.keys(data.sevenPowersSelection).length > 0 ? (
          <ul className="list-none pl-0">
            {Object.entries(data.sevenPowersSelection).map(([power, selected]: any) => (
              <li key={power} className="mb-1">
                <span className="font-semibold capitalize">{power.replace(/-/g, ' ')}:</span> {selected ? 'Yes' : 'No'}
                {data.sevenPowersExplanations && data.sevenPowersExplanations[power] && (
                  <span className="ml-2 text-gray-600 italic">({data.sevenPowersExplanations[power]})</span>
                )}
              </li>
            ))}
          </ul>
        ) : <span className="text-gray-400">No competitive edge selected.</span>}
      </Section>

            {/* DCF Analysis */}
            {data.dcfData && (
        <Section icon="📊" title="DCF Analysis">
          <div className="bg-blue-50 p-4 rounded-lg mb-4">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
              <div>
                <span className="font-semibold">Target Price:</span> ${data.dcfData.estimated_value_per_share?.toFixed(2) || 'N/A'}
              </div>
              <div>
                <span className="font-semibold">Current Price:</span> ${data.dcfData.current_price?.toFixed(2) || 'N/A'}
              </div>
              <div>
                <span className="font-semibold">Upside:</span> 
                {data.dcfData.estimated_value_per_share && data.dcfData.current_price ? 
                  ` ${((data.dcfData.estimated_value_per_share - data.dcfData.current_price) / data.dcfData.current_price * 100).toFixed(1)}%` : 
                  ' N/A'
                }
              </div>
              <div>
                <span className="font-semibold">Enterprise Value:</span> ${data.dcfData.enterprise_value?.toLocaleString() || 'N/A'}
              </div>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div>
              <div className="font-semibold text-blue-700 mb-2">Revenue Assumptions:</div>
              <div className="text-gray-600 whitespace-pre-line">{data.dcfData.revenue_assumptions || 'No assumptions provided.'}</div>
            </div>
            <div>
              <div className="font-semibold text-blue-700 mb-2">Valuation Assumptions:</div>
              <div className="text-gray-600 whitespace-pre-line">{data.dcfData.valuation_assumptions || 'No assumptions provided.'}</div>
            </div>
          </div>
        </Section>
      )}

      {/* Investment Thesis Summary */}
      <Section icon="🧠" title="Investment Thesis Summary">
        <div className="mb-2">
          <span className="font-semibold">Bull Case:</span>
          <div className="ml-2 text-gray-700">{data.bullCase || <span className="text-gray-400">No bull case provided.</span>}</div>
        </div>
        <div className="mb-2">
          <span className="font-semibold">Bear Case:</span>
          <div className="ml-2 text-gray-700">{data.bearCase || <span className="text-gray-400">No bear case provided.</span>}</div>
        </div>
      </Section>

      {/* Risk Analysis */}
      <Section icon="⚠️" title="Risk Analysis">
        <div className="mb-2">
          <span className="font-semibold">Primary Risks:</span>
          <List items={data.primaryRisks || []} />
        </div>
        <div className="mb-2">
          <span className="font-semibold">Exit Trigger:</span> {data.exitTrigger?.type ? data.exitTrigger.type.replace(/-/g, ' ') : '-'} {data.exitTrigger?.value && <span className="ml-2">({data.exitTrigger.value})</span>}
        </div>
        <div className="mb-2">
          <span className="font-semibold">Pre-Mortem Flag:</span> {data.preMortemFlag || <span className="text-gray-400">None</span>}
        </div>
      </Section>

      {/* Tracking Metrics */}
      <Section icon="📊" title="Tracking Metrics">
        {data.trackingMetrics && data.trackingMetrics.length > 0 ? (
          <ul className="list-disc pl-6">
            {data.trackingMetrics.map((metric: any, i: number) => (
              <li key={i}><span className="font-semibold">{metric.name}:</span> {metric.value} <span className="text-xs text-gray-500">({metric.source})</span></li>
            ))}
          </ul>
        ) : <span className="text-gray-400">No tracking metrics provided.</span>}
      </Section>

      {/* References & Research */}
      <Section icon="🔗" title="References & Research">
        {data.sources && data.sources.length > 0 ? (
          <ul className="list-disc pl-6">
            {data.sources.map((src: string, i: number) => (
              <li key={i}><a href={src} className="text-blue-600 underline" target="_blank" rel="noopener noreferrer">{src}</a></li>
            ))}
          </ul>
        ) : <span className="text-gray-400">No sources provided.</span>}
      </Section>

      {/* Analyst Rating Delta */}
      <Section icon="⭐" title="Analyst Rating Delta">
        <span>{data.analystRatingDelta || <span className="text-gray-400">None</span>}</span>
      </Section>
    </div>
  );
} 