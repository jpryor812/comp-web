"use client";

import { InvestmentThesisForm } from "@/components/investment-thesis-form";

export default function InvestPage() {
  const handleSubmit = (data: any) => {
    // TODO: Implement form submission
    console.log("Form submitted:", data);
  };

  return (
    <div className="container mx-auto py-8">
      <h1 className="text-3xl font-bold mb-8">New Investment Thesis</h1>
      <div className="max-w-4xl mx-auto">
        <InvestmentThesisForm
          userId="user-123" // TODO: Replace with actual user ID
          onSubmit={handleSubmit}
        />
      </div>
    </div>
  );
} 