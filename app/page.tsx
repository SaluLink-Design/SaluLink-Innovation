'use client'

import { useState } from 'react'
import ClinicalNoteAnalyzer from '@/components/ClinicalNoteAnalyzer'

export default function Home() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-8 px-4">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-5xl font-bold text-gray-900 mb-4">
            SaluLink Chronic Treatment App
          </h1>
          <p className="text-xl text-gray-600">
            AI-powered clinical note analysis and treatment recommendation system
          </p>
        </div>
        <ClinicalNoteAnalyzer />
      </div>
    </main>
  )
}

