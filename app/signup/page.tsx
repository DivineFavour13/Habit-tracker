'use client';

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import SignupForm from '@/components/auth/SignupForm';
import { useAuth } from '@/context/AuthContext';

export default function SignupPage() {
  const { session, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && session) {
      router.replace('/dashboard');
    }
  }, [isLoading, session, router]);

  return (
    <main className="min-h-screen flex items-center justify-center px-4 py-12">
      <SignupForm />
    </main>
  );
}
