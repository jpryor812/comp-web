"use client";
import { useEffect, useState } from "react";
import { InvestmentThesisPreview } from "@/components/investment-thesis-form";

export default function InvestmentThesisPreviewPage() {
  const [data, setData] = useState<any | null>(null);

  useEffect(() => {
    const stored = localStorage.getItem("investment-thesis-preview");
    if (stored) {
      setData(JSON.parse(stored));
    }
  }, []);

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center py-10">
      <div className="w-full max-w-2xl">
        {data ? (
          <InvestmentThesisPreview data={data} />
        ) : (
          <div className="text-center text-gray-500 mt-20 text-lg">No investment thesis data found. Please return to the form and click Preview again.</div>
        )}
      </div>
    </div>
  );
} 