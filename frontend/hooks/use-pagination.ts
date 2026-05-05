"use client";

import { useRouter, useSearchParams } from 'next/navigation';

export function usePagination(limit: number = 20) {
  const searchParams = useSearchParams();
  const router = useRouter();

  const currentPage = Math.max(1, parseInt(searchParams.get('page') ?? '1', 10));
  const offset = (currentPage - 1) * limit;

  function goToPage(page: number) {
    const params = new URLSearchParams(searchParams.toString());
    params.set('page', String(page));
    router.push(`?${params.toString()}`);
  }

  return {
    limit,
    offset,
    currentPage,
    hasPrev: currentPage > 1,
    goToPrev: () => goToPage(currentPage - 1),
    goToNext: () => goToPage(currentPage + 1),
    goToPage,
  };
}
