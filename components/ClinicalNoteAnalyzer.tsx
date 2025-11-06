'use client'

import { useState } from 'react'
import axios from 'axios'

interface MedicalTerm {
  entity_group: string
  score: number
  word: string
  start: number
  end: number
}

interface AnalysisResult {
  extractedTerms: MedicalTerm[]
  predictedCondition: string
  recommendedTreatments: string[]
  recommendedMedicines: any[]
  diagnosticProcedures: any[]
}

const SAMPLE_CLINICAL_NOTE = `Patient: John Doe
DOB: 01/15/1970
Chief Complaint: Chest pain and shortness of breath.
HPI: Mr. Doe, a 54-year-old male, presents to the emergency department with substernal chest pain that started approximately 3 hours ago. The pain is described as a pressure-like sensation, radiating to his left arm, and is associated with shortness of breath and diaphoresis. He denies fever, cough, or recent trauma. He has a history of hypertension and hyperlipidemia.
Physical Exam: BP 150/90, HR 98, RR 20, SpO2 96% on room air. Lungs clear to auscultation bilaterally. Cardiac exam reveals a regular rate and rhythm, no murmurs. Extremities warm and well-perfused, no edema. No tenderness to palpation of the chest wall.
Assessment: Acute coronary syndrome, differential includes unstable angina or NSTEMI.
Plan: Start aspirin, nitrates, oxygen, and obtain serial ECGs and cardiac enzymes. Consult Cardiology.`

export default function ClinicalNoteAnalyzer() {
  const [clinicalNote, setClinicalNote] = useState(SAMPLE_CLINICAL_NOTE)
  const [loading, setLoading] = useState(false)
  const [results, setResults] = useState<AnalysisResult | null>(null)
  const [error, setError] = useState<string | null>(null)

  const handleAnalyze = async () => {
    if (!clinicalNote.trim()) {
      setError('Please enter a clinical note')
      return
    }

    setLoading(true)
    setError(null)
    setResults(null)

    try {
      const response = await axios.post('http://localhost:8000/api/analyze', {
        clinical_note: clinicalNote,
      })
      setResults(response.data)
    } catch (err: any) {
      setError(
        err.response?.data?.detail || 'Failed to analyze clinical note. Make sure the backend server is running.'
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      {/* Input Section */}
      <div className="bg-white rounded-lg shadow-lg p-6">
        <h2 className="text-2xl font-semibold text-gray-800 mb-4">
          Clinical Note Input
        </h2>
        <textarea
          value={clinicalNote}
          onChange={(e) => setClinicalNote(e.target.value)}
          className="w-full h-64 p-4 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent resize-none"
          placeholder="Enter clinical note here..."
        />
        <button
          onClick={handleAnalyze}
          disabled={loading}
          className="mt-4 w-full bg-primary-600 hover:bg-primary-700 disabled:bg-gray-400 text-white font-semibold py-3 px-6 rounded-lg transition-colors duration-200"
        >
          {loading ? 'Analyzing...' : 'Analyze Clinical Note'}
        </button>
      </div>

      {/* Error Display */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded-lg">
          <p className="font-semibold">Error:</p>
          <p>{error}</p>
        </div>
      )}

      {/* Results Section */}
      {results && (
        <div className="space-y-6">
          {/* Predicted Condition */}
          <div className="bg-white rounded-lg shadow-lg p-6">
            <h2 className="text-2xl font-semibold text-gray-800 mb-4">
              Predicted Chronic Condition
            </h2>
            <div className="bg-primary-50 border-2 border-primary-500 rounded-lg p-4">
              <p className="text-2xl font-bold text-primary-700">
                {results.predictedCondition}
              </p>
            </div>
          </div>

          {/* Extracted Medical Terms */}
          <div className="bg-white rounded-lg shadow-lg p-6">
            <h2 className="text-2xl font-semibold text-gray-800 mb-4">
              Extracted Medical Terms
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {results.extractedTerms.map((term, index) => (
                <div
                  key={index}
                  className="border border-gray-200 rounded-lg p-3 hover:shadow-md transition-shadow"
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-semibold px-2 py-1 bg-blue-100 text-blue-800 rounded">
                      {term.entity_group}
                    </span>
                    <span className="text-xs text-gray-500">
                      {(term.score * 100).toFixed(1)}%
                    </span>
                  </div>
                  <p className="text-sm font-medium text-gray-800">
                    {term.word}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Recommended Treatments */}
          {results.recommendedTreatments.length > 0 && (
            <div className="bg-white rounded-lg shadow-lg p-6">
              <h2 className="text-2xl font-semibold text-gray-800 mb-4">
                Recommended Diagnostic Procedures
              </h2>
              <ul className="space-y-2">
                {results.recommendedTreatments.map((treatment, index) => (
                  <li
                    key={index}
                    className="flex items-start p-3 bg-green-50 border border-green-200 rounded-lg"
                  >
                    <span className="text-green-600 mr-2">✓</span>
                    <span className="text-gray-800">{treatment}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Recommended Medicines */}
          {results.recommendedMedicines.length > 0 && (
            <div className="bg-white rounded-lg shadow-lg p-6">
              <h2 className="text-2xl font-semibold text-gray-800 mb-4">
                Recommended Medicines
              </h2>
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Medicine Name
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Medicine Class
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Active Ingredient
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        CDA (Core/Priority)
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {results.recommendedMedicines.slice(0, 10).map((medicine, index) => (
                      <tr key={index} className="hover:bg-gray-50">
                        <td className="px-4 py-3 text-sm text-gray-900">
                          {medicine['MEDICINE NAME AND STRENGTH'] || 'N/A'}
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-700">
                          {medicine['MEDICINE CLASS'] || 'N/A'}
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-700">
                          {medicine['ACTIVE INGREDIENT'] || 'N/A'}
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-700">
                          {medicine['CDA FOR CORE, PRIORITY AND SAVER PLANS'] || 'N/A'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {results.recommendedMedicines.length > 10 && (
                  <p className="mt-4 text-sm text-gray-600 text-center">
                    Showing 10 of {results.recommendedMedicines.length} medicines
                  </p>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

