'use client';

import React, { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { AIPhotoshootStudio, PhotoshootType } from '@/components/photoshoot/AIPhotoshootStudio';

function PhotoshootContent() {
  const searchParams = useSearchParams();
  const typeParam = searchParams.get('type') || searchParams.get('tab');
  const initialType: PhotoshootType =
    typeParam === 'product' || typeParam === 'virtual_tryon' || typeParam === 'tryon'
      ? 'virtual_tryon'
      : 'ai_avatar';

  return <AIPhotoshootStudio initialType={initialType} />;
}

export default function PhotoshootPage() {
  return (
    <Suspense
      fallback={
        <div className="py-20 flex flex-col items-center justify-center space-y-4">
          <div className="w-10 h-10 border-4 border-purple-500/30 border-t-purple-400 rounded-full animate-spin" />
          <span className="text-xs text-purple-700 dark:text-purple-300">Loading AI Avatar & Try-On Studio...</span>
        </div>
      }
    >
      <PhotoshootContent />
    </Suspense>
  );
}

