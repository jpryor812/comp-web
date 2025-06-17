'use client';
import { Suspense } from 'react';
import JobPreviewContent from './JobPreviewContent';

export default function JobPreviewPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <JobPreviewContent />
    </Suspense>
  );
}