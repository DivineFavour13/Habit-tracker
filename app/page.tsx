'use client';

import React, { useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import SplashScreen from '@/components/shared/SplashScreen';
import { useAuth } from '@/context/AuthContext';

const SPLASH_MIN_MS = 1000;

export default function HomePage() {
  const router = useRouter();
  const { session, isLoading } = useAuth();
  const startTime = useRef(Date.now());

  useEffect(() => {
    if (isLoading) return;

    const elapsed = Date.now() - startTime.current;
    const remaining = Math.max(0, SPLASH_MIN_MS - elapsed);

    const timer = setTimeout(() => {
      if (session) {
        router.replace('/dashboard');
      } else {
        router.replace('/login');
      }
    }, remaining);

    return () => clearTimeout(timer);
  }, [isLoading, session, router]);

  return <SplashScreen />;
}
