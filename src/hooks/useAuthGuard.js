"use client";

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

export function useAuthGuard() {
  const router = useRouter();
  const [isChecking, setIsChecking] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');

    if (!token || token === 'undefined') {
      router.push('/login');
    } else {
      setIsChecking(false);
    }
  }, [router]);

  return isChecking;
}