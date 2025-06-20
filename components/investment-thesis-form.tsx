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

// Zod schema for form validation
const investmentThesisSchema = z.object({
  // Core trade ticket
  ticker: z.object({
    symbol: z.string(),
    name: z.string(),
  }),
  purchaseDate: z.date(),
  purchasePrice: z.number().min(0).step(0.01),
  shares: z.number().min(0),
  portfolioPercentage: z.number().min(0).max(25).optional(),

  // Thesis snapshot
  bullCase: z.string().max(200),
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
  
  const form = useForm<InvestmentThesisFormData>({
    resolver: zodResolver(investmentThesisSchema),
    defaultValues: {
      purchaseDate: new Date(),
      whyNow: [],
      sevenPowersSelection: {},
      sevenPowersExplanations: {},
      primaryRisks: [],
      trackingMetrics: [],
      sources: [],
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
    if (!price || !shares || !portfolioValue) return 0;
    return (price * shares) / portfolioValue;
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
        <div className="max-w-4xl mx-auto px-6 py-8">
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
              <Button variant="secondary" className="bg-white text-purple-600 hover:bg-gray-100">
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
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <FormField
                    control={form.control}
                    name="ticker"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-gray-700 font-semibold">Ticker Symbol</FormLabel>
                        <FormControl>
                          <Combobox
                            options={[]} // TODO: Implement ticker search
                            value={field.value?.symbol}
                            onValueChange={(value) => {
                              // TODO: Implement ticker selection
                            }}
                            placeholder="Search for a ticker..."
                          />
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
                            className="border-gray-300 focus:border-purple-500 focus:ring-purple-500"
                            {...field}
                            onChange={(e) => field.onChange(parseFloat(e.target.value))}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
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
                            className="border-gray-300 focus:border-purple-500 focus:ring-purple-500"
                            {...field}
                            onChange={(e) => field.onChange(parseFloat(e.target.value))}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <div className="md:col-span-2">
                    <FormField
                      control={form.control}
                      name="portfolioPercentage"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-gray-700 font-semibold">Portfolio Allocation</FormLabel>
                          <FormControl>
                            <div className="relative">
                              <Input
                                type="number"
                                min={0}
                                max={25}
                                step={0.01}
                                value={calculatePortfolioPercentage().toFixed(2)}
                                disabled
                                className="border-gray-300 bg-gray-50"
                              />
                              <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                                <span className="text-gray-500">%</span>
                              </div>
                            </div>
                          </FormControl>
                          <FormDescription className="text-gray-600">
                            Calculated based on purchase price, shares, and portfolio value
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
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
                                  placeholder="0.00"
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
                              maxLength={400}
                              placeholder="What is the worst case scenario?"
                              className="border-gray-300 focus:border-red-500 focus:ring-red-500 min-h-[100px]"
                              {...field}
                            />
                          </FormControl>
                          <FormDescription className="text-right">
                            {field.value?.length || 0}/400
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
                                  placeholder="0.00"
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
                              maxLength={400}
                              placeholder="What would cause the status quo to continue?"
                              className="border-gray-300 focus:border-blue-500 focus:ring-blue-500 min-h-[100px]"
                              {...field}
                            />
                          </FormControl>
                           <FormDescription className="text-right">
                              {field.value?.length || 0}/400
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
                                  placeholder="0.00"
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
                              maxLength={400}
                              placeholder="What is the best case scenario?"
                              className="border-gray-300 focus:border-green-500 focus:ring-green-500 min-h-[100px]"
                              {...field}
                            />
                          </FormControl>
                           <FormDescription className="text-right">
                              {field.value?.length || 0}/400
                           </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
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
                              <span className="text-2xl">{option.icon}</span>
                              <FormLabel className="font-medium text-gray-700 cursor-pointer">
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
                            placeholder="Summarize why you're buying this stock. What are you worried about and what are you excited about?"
                            className="border-gray-300 focus:border-green-500 focus:ring-green-500 min-h-[120px]"
                            {...field}
                          />
                        </FormControl>
                        <FormDescription className="text-gray-600">
                          {field.value?.length || 0}/2000 characters
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </div>


              {/* Submit Button */}
              <div className="flex justify-center">
                <Button 
                  type="submit" 
                  className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white px-8 py-4 text-lg font-semibold rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1"
                >
                  <CheckCircle className="w-5 h-5 mr-2" />
                  Submit Investment Thesis
                </Button>
              </div>
            </form>
          </Form>
        </div>
      </div>
    </div>
  );
} 