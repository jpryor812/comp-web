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
  playType: z.enum(["Growth", "Value", "Special-situation"]),
  conviction: z.number().min(1).max(5),

  // Valuation targets
  baseCaseTarget: z.number().optional(),
  bearCaseTarget: z.number().optional(),
  bullCaseTarget: z.number().optional(),

  // Competitive edge
  competitiveEdge: z.array(z.string()),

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
  { value: "network-effects", label: "Network Effects" },
  { value: "scale-economies", label: "Scale Economies" },
  { value: "switching-costs", label: "Switching Costs" },
  { value: "brand", label: "Brand" },
  { value: "cornered-resource", label: "Cornered Resource" },
  { value: "process-power", label: "Process Power" },
  { value: "counter-positioning", label: "Counter Positioning" },
];

const PRIMARY_RISKS = [
  "Regulation",
  "FX",
  "Execution",
  "Leverage",
  "Competition",
  "Technology",
  "Market",
  "Management",
];

const WHY_NOW_OPTIONS = [
  "Earnings",
  "Product Launch",
  "Macro",
  "Spin-off",
  "Activist",
  "Other",
];

export function InvestmentThesisForm({
  portfolioValue,
  userId,
  onSubmit,
}: InvestmentThesisFormProps) {
  const form = useForm<InvestmentThesisFormData>({
    resolver: zodResolver(investmentThesisSchema),
    defaultValues: {
      purchaseDate: new Date(),
      whyNow: [],
      competitiveEdge: [],
      primaryRisks: [],
      trackingMetrics: [],
      sources: [],
    },
  });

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

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
        {/* Core trade ticket section */}
        <div className="space-y-4">
          <h2 className="text-lg font-semibold">Core Trade Ticket</h2>
          <FormField
            control={form.control}
            name="ticker"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Ticker</FormLabel>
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
                <FormLabel>Purchase Date</FormLabel>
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
                <FormLabel>Purchase Price ($)</FormLabel>
                <FormControl>
                  <Input
                    type="number"
                    min={0}
                    step={0.01}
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
                <FormLabel>Shares</FormLabel>
                <FormControl>
                  <Input
                    type="number"
                    min={0}
                    step={0.01}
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
            name="portfolioPercentage"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Portfolio Percentage</FormLabel>
                <FormControl>
                  <Input
                    type="number"
                    min={0}
                    max={25}
                    step={0.01}
                    value={calculatePortfolioPercentage()}
                    disabled
                  />
                </FormControl>
                <FormDescription>
                  Calculated based on purchase price, shares, and portfolio value
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        {/* Thesis snapshot section */}
        <div className="space-y-4">
          <h2 className="text-lg font-semibold">Thesis Snapshot</h2>
          <FormField
            control={form.control}
            name="bullCase"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Bull Case</FormLabel>
                <FormControl>
                  <Textarea
                    maxLength={200}
                    placeholder="What's the best case scenario?"
                    {...field}
                  />
                </FormControl>
                <FormDescription>
                  {field.value?.length || 0}/200 characters
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="bearCase"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Bear Case</FormLabel>
                <FormControl>
                  <Textarea
                    maxLength={200}
                    placeholder="What's the worst case scenario?"
                    {...field}
                  />
                </FormControl>
                <FormDescription>
                  {field.value?.length || 0}/200 characters
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="timeHorizon"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Time Horizon</FormLabel>
                <Select
                  onValueChange={field.onChange}
                  defaultValue={field.value}
                >
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select time horizon" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="<6 mo">Less than 6 months</SelectItem>
                    <SelectItem value="6-18 mo">6-18 months</SelectItem>
                    <SelectItem value=">18 mo">More than 18 months</SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="whyNow"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Why Now?</FormLabel>
                <FormControl>
                  <div className="flex flex-wrap gap-2">
                    {WHY_NOW_OPTIONS.map((option) => (
                      <Checkbox
                        key={option}
                        checked={field.value?.includes(option)}
                        onCheckedChange={(checked) => {
                          const newValue = checked
                            ? [...field.value, option]
                            : field.value?.filter((v) => v !== option);
                          field.onChange(newValue);
                        }}
                      >
                        {option}
                      </Checkbox>
                    ))}
                  </div>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="playType"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Play Type</FormLabel>
                <Select
                  onValueChange={field.onChange}
                  defaultValue={field.value}
                >
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select play type" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="Growth">Growth</SelectItem>
                    <SelectItem value="Value">Value</SelectItem>
                    <SelectItem value="Special-situation">
                      Special Situation
                    </SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="conviction"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Conviction (1-5)</FormLabel>
                <FormControl>
                  <Slider
                    min={1}
                    max={5}
                    step={1}
                    value={[field.value]}
                    onValueChange={([value]) => field.onChange(value)}
                    className="w-full"
                  />
                </FormControl>
                <FormDescription>
                  {field.value} - {field.value === 1 ? "Low" : field.value === 5 ? "High" : "Medium"}
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        {/* Valuation targets section */}
        <Accordion type="multiple" className="w-full">
          <AccordionItem value="valuation">
            <AccordionTrigger>Valuation Targets</AccordionTrigger>
            <AccordionContent>
              <div className="space-y-4">
                <FormField
                  control={form.control}
                  name="baseCaseTarget"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Base Case Target ($)</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          min={0}
                          step={0.01}
                          {...field}
                          onChange={(e) =>
                            field.onChange(parseFloat(e.target.value))
                          }
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="bearCaseTarget"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Bear Case Target ($)</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          min={0}
                          step={0.01}
                          {...field}
                          onChange={(e) =>
                            field.onChange(parseFloat(e.target.value))
                          }
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="bullCaseTarget"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Bull Case Target ($)</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          min={0}
                          step={0.01}
                          {...field}
                          onChange={(e) =>
                            field.onChange(parseFloat(e.target.value))
                          }
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </AccordionContent>
          </AccordionItem>
        </Accordion>

        {/* Competitive edge section */}
        <Accordion type="multiple" className="w-full">
          <AccordionItem value="competitive-edge">
            <AccordionTrigger>Competitive Edge</AccordionTrigger>
            <AccordionContent>
              <FormField
                control={form.control}
                name="competitiveEdge"
                render={({ field }) => (
                  <FormItem>
                    <FormControl>
                      <div className="grid grid-cols-2 gap-4">
                        {COMPETITIVE_EDGE_OPTIONS.map((option) => (
                          <div key={option.value} className="flex items-center space-x-2">
                            <Checkbox
                              checked={field.value?.includes(option.value)}
                              onCheckedChange={(checked) => {
                                const newValue = checked
                                  ? [...field.value, option.value]
                                  : field.value?.filter((v) => v !== option.value);
                                field.onChange(newValue);
                              }}
                            />
                            <label className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                              {option.label}
                            </label>
                          </div>
                        ))}
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </AccordionContent>
          </AccordionItem>
        </Accordion>

        {/* Risk & exit rules section */}
        <Accordion type="multiple" className="w-full">
          <AccordionItem value="risk-exit">
            <AccordionTrigger>Risk & Exit Rules</AccordionTrigger>
            <AccordionContent>
              <div className="space-y-4">
                <FormField
                  control={form.control}
                  name="primaryRisks"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Primary Risks</FormLabel>
                      <FormControl>
                        <div className="flex flex-wrap gap-2">
                          {PRIMARY_RISKS.map((risk) => (
                            <Checkbox
                              key={risk}
                              checked={field.value?.includes(risk)}
                              onCheckedChange={(checked) => {
                                const newValue = checked
                                  ? [...field.value, risk]
                                  : field.value?.filter((v) => v !== risk);
                                field.onChange(newValue);
                              }}
                            >
                              {risk}
                            </Checkbox>
                          ))}
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="preMortemFlag"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Pre-mortem Flag</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="What would prove you wrong?"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="exitTrigger"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Exit Trigger</FormLabel>
                      <Select
                        onValueChange={(value) =>
                          field.onChange({ type: value, value: "" })
                        }
                        defaultValue={field.value?.type}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select exit trigger" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="price-target">
                            Price Target Hit
                          </SelectItem>
                          <SelectItem value="catalyst">
                            Catalyst Played Out
                          </SelectItem>
                          <SelectItem value="stop-loss">Stop Loss</SelectItem>
                          <SelectItem value="review">Review After</SelectItem>
                        </SelectContent>
                      </Select>
                      {field.value?.type === "stop-loss" && (
                        <FormControl>
                          <Input
                            type="number"
                            min={0}
                            max={100}
                            placeholder="Stop loss percentage"
                            value={field.value.value}
                            onChange={(e) =>
                              field.onChange({
                                ...field.value,
                                value: e.target.value,
                              })
                            }
                          />
                        </FormControl>
                      )}
                      {field.value?.type === "review" && (
                        <FormControl>
                          <Input
                            type="number"
                            min={1}
                            placeholder="Number of months"
                            value={field.value.value}
                            onChange={(e) =>
                              field.onChange({
                                ...field.value,
                                value: e.target.value,
                              })
                            }
                          />
                        </FormControl>
                      )}
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </AccordionContent>
          </AccordionItem>
        </Accordion>

        {/* Tracking metrics section */}
        <Accordion type="multiple" className="w-full">
          <AccordionItem value="tracking">
            <AccordionTrigger>Tracking Metrics</AccordionTrigger>
            <AccordionContent>
              <FormField
                control={form.control}
                name="trackingMetrics"
                render={({ field }) => (
                  <FormItem>
                    <FormControl>
                      <div className="space-y-4">
                        {field.value.map((metric, index) => (
                          <div key={index} className="grid grid-cols-3 gap-4">
                            <Input
                              placeholder="Metric name"
                              value={metric.name}
                              onChange={(e) => {
                                const newMetrics = [...field.value];
                                newMetrics[index] = {
                                  ...metric,
                                  name: e.target.value,
                                };
                                field.onChange(newMetrics);
                              }}
                            />
                            <Input
                              placeholder="Current value"
                              value={metric.value}
                              onChange={(e) => {
                                const newMetrics = [...field.value];
                                newMetrics[index] = {
                                  ...metric,
                                  value: e.target.value,
                                };
                                field.onChange(newMetrics);
                              }}
                            />
                            <Input
                              placeholder="Source URL"
                              value={metric.source}
                              onChange={(e) => {
                                const newMetrics = [...field.value];
                                newMetrics[index] = {
                                  ...metric,
                                  source: e.target.value,
                                };
                                field.onChange(newMetrics);
                              }}
                            />
                          </div>
                        ))}
                        {field.value.length < 8 && (
                          <Button
                            type="button"
                            variant="outline"
                            onClick={() => {
                              field.onChange([
                                ...field.value,
                                { name: "", value: "", source: "" },
                              ]);
                            }}
                          >
                            Add Metric
                          </Button>
                        )}
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </AccordionContent>
          </AccordionItem>
        </Accordion>

        {/* References & research section */}
        <Accordion type="multiple" className="w-full">
          <AccordionItem value="references">
            <AccordionTrigger>References & Research</AccordionTrigger>
            <AccordionContent>
              <div className="space-y-4">
                <FormField
                  control={form.control}
                  name="sources"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Sources</FormLabel>
                      <FormControl>
                        <div className="space-y-2">
                          {field.value.map((source, index) => (
                            <div key={index} className="flex gap-2">
                              <Input
                                placeholder="Source URL"
                                value={source}
                                onChange={(e) => {
                                  const newSources = [...field.value];
                                  newSources[index] = e.target.value;
                                  field.onChange(newSources);
                                }}
                              />
                              <Button
                                type="button"
                                variant="outline"
                                onClick={() => {
                                  const newSources = field.value.filter(
                                    (_, i) => i !== index
                                  );
                                  field.onChange(newSources);
                                }}
                              >
                                Remove
                              </Button>
                            </div>
                          ))}
                          <Button
                            type="button"
                            variant="outline"
                            onClick={() => {
                              field.onChange([...field.value, ""]);
                            }}
                          >
                            Add Source
                          </Button>
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="analystRatingDelta"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Analyst Rating Delta</FormLabel>
                      <Select
                        onValueChange={field.onChange}
                        defaultValue={field.value}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select rating delta" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="Above Street">
                            Above Street
                          </SelectItem>
                          <SelectItem value="Inline">Inline</SelectItem>
                          <SelectItem value="Below Street">
                            Below Street
                          </SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </AccordionContent>
          </AccordionItem>
        </Accordion>
        <div className="flex">
            <p className="text-md underline text-gray-800">
                Build a DCF to support your analysis?
            </p>
        </div>

        <Button type="submit">Submit Investment Thesis</Button>
      </form>
    </Form>
  );
} 