"use client";

import { Suspense } from 'react';
import JobApplicationForm from './job-application-form';

export default function ApplyPage() {
  return (
    <Suspense fallback={<div>Loading application form...</div>}>
      <JobApplicationForm />
    </Suspense>
  );
}