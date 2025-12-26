'use client';

import { useState } from 'react';
import CompanySearch from '@/components/CompanySearch';
import FinancialCharts from '@/components/FinancialCharts';
import AIAnalysis from '@/components/AIAnalysis';
import { Company, FinancialDataItem, ReportCode } from '@/types/financial';

export default function Home() {
  const [selectedCompany, setSelectedCompany] = useState<Company | null>(null);
  const [bsnsYear, setBsnsYear] = useState<string>('');
  const [reprtCode, setReprtCode] = useState<ReportCode>('11011');
  const [financialData, setFinancialData] = useState<FinancialDataItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // 현재 연도 기준으로 최근 5년 생성
  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 5 }, (_, i) => currentYear - i).map(String);

  const reportTypes: { code: ReportCode; label: string }[] = [
    { code: '11011', label: '사업보고서' },
    { code: '11012', label: '반기보고서' },
    { code: '11013', label: '1분기보고서' },
    { code: '11014', label: '3분기보고서' },
  ];

  async function handleLoadData() {
    if (!selectedCompany || !bsnsYear || !reprtCode) {
      setError('회사, 연도, 보고서를 모두 선택해주세요.');
      return;
    }

    setIsLoading(true);
    setError(null);
    setFinancialData([]);

    try {
      const response = await fetch(
        `/api/financial-data?corp_code=${selectedCompany.corp_code}&bsns_year=${bsnsYear}&reprt_code=${reprtCode}`
      );

      const data = await response.json();

      if (data.success) {
        setFinancialData(data.data || []);
        if (data.data.length === 0) {
          setError('해당 연도와 보고서에 대한 재무 데이터가 없습니다.');
        }
      } else {
        setError(data.error || '재무 데이터를 불러오는데 실패했습니다.');
      }
    } catch (err) {
      setError('재무 데이터 조회 중 오류가 발생했습니다.');
      console.error('Load data error:', err);
    } finally {
      setIsLoading(false);
    }
  }

  function handleSelectCompany(company: Company) {
    setSelectedCompany(company);
    setFinancialData([]);
    setError(null);
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="container mx-auto px-4 py-8 max-w-7xl">
        {/* 헤더 */}
        <header className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">
            재무 데이터 시각화 분석 서비스
          </h1>
          <p className="text-gray-600">
            회사 재무 정보를 쉽게 검색하고 분석해보세요
          </p>
        </header>

        {/* 회사 검색 섹션 */}
        <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
          <h2 className="text-xl font-semibold mb-4 text-gray-700">1. 회사 검색</h2>
          <CompanySearch onSelectCompany={handleSelectCompany} />
          {selectedCompany && (
            <div className="mt-4 p-4 bg-blue-50 rounded-lg">
              <p className="font-semibold text-gray-800">선택된 회사:</p>
              <p className="text-gray-700">{selectedCompany.corp_name}</p>
              {selectedCompany.stock_code && (
                <p className="text-sm text-gray-500">종목코드: {selectedCompany.stock_code}</p>
              )}
            </div>
          )}
        </div>

        {/* 연도 및 보고서 선택 섹션 */}
        {selectedCompany && (
          <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
            <h2 className="text-xl font-semibold mb-4 text-gray-700">2. 연도 및 보고서 선택</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  사업연도
                </label>
                <select
                  value={bsnsYear}
                  onChange={(e) => setBsnsYear(e.target.value)}
                  className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-blue-500"
                >
                  <option value="">연도 선택</option>
                  {years.map((year) => (
                    <option key={year} value={year}>
                      {year}년
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  보고서 유형
                </label>
                <select
                  value={reprtCode}
                  onChange={(e) => setReprtCode(e.target.value as ReportCode)}
                  className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-blue-500"
                >
                  {reportTypes.map((type) => (
                    <option key={type.code} value={type.code}>
                      {type.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <button
              onClick={handleLoadData}
              disabled={isLoading || !bsnsYear}
              className="w-full md:w-auto px-8 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors font-semibold"
            >
              {isLoading ? '데이터 로딩 중...' : '재무 데이터 조회'}
            </button>
          </div>
        )}

        {/* 에러 메시지 */}
        {error && (
          <div className="bg-red-50 border-l-4 border-red-500 p-4 mb-6 rounded">
            <p className="text-red-700">{error}</p>
          </div>
        )}

        {/* 차트 및 분석 섹션 */}
        {financialData.length > 0 && (
          <>
            <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
              <FinancialCharts
                data={financialData}
                companyName={selectedCompany?.corp_name || ''}
              />
            </div>

            <div className="mb-6">
              <AIAnalysis
                companyName={selectedCompany?.corp_name || ''}
                financialData={financialData}
              />
            </div>
          </>
        )}

        {/* 푸터 */}
        <footer className="text-center text-gray-600 text-sm mt-12">
          <p>데이터 출처: OpenDart (금융감독원 전자공시시스템)</p>
          <p className="mt-2">AI 분석: Google Gemini</p>
        </footer>
      </div>
    </div>
  );
}
