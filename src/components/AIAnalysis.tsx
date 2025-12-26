'use client';

import { useState } from 'react';
import { FinancialDataItem } from '@/types/financial';

interface AIAnalysisProps {
  companyName: string;
  financialData: FinancialDataItem[];
}

export default function AIAnalysis({ companyName, financialData }: AIAnalysisProps) {
  const [analysis, setAnalysis] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleAnalyze() {
    setIsLoading(true);
    setError(null);
    setAnalysis(null);

    try {
      const response = await fetch('/api/ai-analysis', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          companyName,
          financialData,
        }),
      });

      const data = await response.json();

      if (data.success) {
        setAnalysis(data.analysis);
      } else {
        setError(data.error || '분석 중 오류가 발생했습니다.');
      }
    } catch (err) {
      setError('AI 분석 요청 중 오류가 발생했습니다.');
      console.error('Analysis error:', err);
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="bg-white p-6 rounded-lg shadow-md">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-xl font-semibold text-gray-700">AI 재무 분석</h3>
        <button
          onClick={handleAnalyze}
          disabled={isLoading}
          className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
        >
          {isLoading ? '분석 중...' : 'AI 분석 시작'}
        </button>
      </div>

      {isLoading && (
        <div className="flex items-center justify-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          <span className="ml-3 text-gray-600">AI가 재무 데이터를 분석하고 있습니다...</span>
        </div>
      )}

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-700">
          <p className="font-semibold">오류 발생</p>
          <p>{error}</p>
        </div>
      )}

      {analysis && (
        <div className="mt-4">
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
            <h4 className="font-semibold text-gray-800 mb-3">분석 결과</h4>
            <div className="text-gray-700 whitespace-pre-wrap leading-relaxed">
              {analysis}
            </div>
          </div>
        </div>
      )}

      {!analysis && !isLoading && !error && (
        <div className="text-center py-8 text-gray-500">
          위 버튼을 클릭하여 AI 재무 분석을 시작하세요.
        </div>
      )}
    </div>
  );
}

