'use client';

import { useMemo } from 'react';
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import { FinancialDataItem } from '@/types/financial';

interface FinancialChartsProps {
  data: FinancialDataItem[];
  companyName: string;
}

export default function FinancialCharts({ data, companyName }: FinancialChartsProps) {
  // 재무상태표 데이터 처리 (BS)
  const balanceSheetData = useMemo(() => {
    const bsData = data.filter((item) => item.sj_div === 'BS');
    const accounts = ['자산총계', '부채총계', '자본총계'];
    
    return accounts.map((account) => {
      const item = bsData.find((d) => d.account_nm === account);
      if (!item) return null;

      return {
        account: account,
        당기: parseAmount(item.thstrm_amount),
        전기: parseAmount(item.frmtrm_amount),
        전전기: item.bfefrmtrm_amount ? parseAmount(item.bfefrmtrm_amount) : null,
      };
    }).filter(Boolean);
  }, [data]);

  // 손익계산서 데이터 처리 (IS)
  const incomeStatementData = useMemo(() => {
    const isData = data.filter((item) => item.sj_div === 'IS');
    const accounts = ['매출액', '영업이익', '당기순이익(손실)'];
    
    return accounts.map((account) => {
      const item = isData.find((d) => d.account_nm === account);
      if (!item) return null;

      return {
        account: account,
        당기: parseAmount(item.thstrm_amount),
        전기: parseAmount(item.frmtrm_amount),
        전전기: item.bfefrmtrm_amount ? parseAmount(item.bfefrmtrm_amount) : null,
      };
    }).filter(Boolean);
  }, [data]);

  // 시계열 데이터 (연도별 추이)
  const timeSeriesData = useMemo(() => {
    const bsData = data.filter((item) => item.sj_div === 'BS');
    const isData = data.filter((item) => item.sj_div === 'IS');

    const years: Record<string, any> = {};

    // 재무상태표 데이터
    bsData.forEach((item) => {
      if (item.account_nm === '자산총계') {
        const year = item.thstrm_nm.match(/\d+/)?.[0] || '당기';
        if (!years[year]) years[year] = {};
        years[year].자산총계 = parseAmount(item.thstrm_amount);
      }
    });

    // 손익계산서 데이터
    isData.forEach((item) => {
      if (item.account_nm === '매출액') {
        const year = item.thstrm_nm.match(/\d+/)?.[0] || '당기';
        if (!years[year]) years[year] = {};
        years[year].매출액 = parseAmount(item.thstrm_amount);
      }
      if (item.account_nm === '영업이익') {
        const year = item.thstrm_nm.match(/\d+/)?.[0] || '당기';
        if (!years[year]) years[year] = {};
        years[year].영업이익 = parseAmount(item.thstrm_amount);
      }
    });

    return Object.entries(years).map(([year, values]) => ({
      연도: year,
      ...values,
    }));
  }, [data]);

  function parseAmount(amount: string): number {
    return parseInt(amount.replace(/,/g, '')) || 0;
  }

  function formatCurrency(value: number): string {
    if (value >= 1_000_000_000_000) {
      return `${(value / 1_000_000_000_000).toFixed(1)}조`;
    } else if (value >= 1_000_000_000) {
      return `${(value / 1_000_000_000).toFixed(1)}억`;
    } else if (value >= 1_000_000) {
      return `${(value / 1_000_000).toFixed(1)}백만`;
    }
    return value.toLocaleString();
  }

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white p-3 border border-gray-300 rounded shadow-lg">
          {payload.map((entry: any, index: number) => (
            <p key={index} style={{ color: entry.color }} className="mb-1">
              {`${entry.name}: ${formatCurrency(entry.value)}원`}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  if (balanceSheetData.length === 0 && incomeStatementData.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500">
        표시할 재무 데이터가 없습니다.
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <h2 className="text-2xl font-bold text-gray-800 mb-6">{companyName} 재무 분석</h2>

      {/* 재무상태표 차트 */}
      {balanceSheetData.length > 0 && (
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h3 className="text-xl font-semibold mb-4 text-gray-700">재무상태표</h3>
          <ResponsiveContainer width="100%" height={400}>
            <BarChart data={balanceSheetData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="account" />
              <YAxis tickFormatter={(value) => formatCurrency(value)} />
              <Tooltip content={<CustomTooltip />} />
              <Legend />
              <Bar dataKey="당기" fill="#3b82f6" name="당기" />
              <Bar dataKey="전기" fill="#10b981" name="전기" />
              {balanceSheetData.some((d: any) => d.전전기 !== null) && (
                <Bar dataKey="전전기" fill="#f59e0b" name="전전기" />
              )}
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* 손익계산서 차트 */}
      {incomeStatementData.length > 0 && (
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h3 className="text-xl font-semibold mb-4 text-gray-700">손익계산서</h3>
          <ResponsiveContainer width="100%" height={400}>
            <BarChart data={incomeStatementData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="account" />
              <YAxis tickFormatter={(value) => formatCurrency(value)} />
              <Tooltip content={<CustomTooltip />} />
              <Legend />
              <Bar dataKey="당기" fill="#3b82f6" name="당기" />
              <Bar dataKey="전기" fill="#10b981" name="전기" />
              {incomeStatementData.some((d: any) => d.전전기 !== null) && (
                <Bar dataKey="전전기" fill="#f59e0b" name="전전기" />
              )}
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* 시계열 추이 차트 */}
      {timeSeriesData.length > 0 && (
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h3 className="text-xl font-semibold mb-4 text-gray-700">연도별 추이</h3>
          <ResponsiveContainer width="100%" height={400}>
            <LineChart data={timeSeriesData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="연도" />
              <YAxis tickFormatter={(value) => formatCurrency(value)} />
              <Tooltip content={<CustomTooltip />} />
              <Legend />
              <Line type="monotone" dataKey="매출액" stroke="#3b82f6" strokeWidth={2} name="매출액" />
              <Line type="monotone" dataKey="영업이익" stroke="#10b981" strokeWidth={2} name="영업이익" />
              {timeSeriesData.some((d) => d.자산총계) && (
                <Line type="monotone" dataKey="자산총계" stroke="#f59e0b" strokeWidth={2} name="자산총계" />
              )}
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}

