import { NextRequest, NextResponse } from 'next/server';
import { analyzeFinancialData } from '@/lib/geminiClient';
import { FinancialDataItem } from '@/types/financial';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { companyName, financialData } = body;

    if (!companyName || !financialData || !Array.isArray(financialData)) {
      return NextResponse.json(
        { error: '회사명과 재무 데이터가 필요합니다.' },
        { status: 400 }
      );
    }

    const analysis = await analyzeFinancialData(companyName, financialData as FinancialDataItem[]);

    return NextResponse.json({
      success: true,
      analysis,
    });
  } catch (error) {
    console.error('AI analysis error:', error);
    const errorMessage = error instanceof Error ? error.message : 'AI 분석 중 오류가 발생했습니다.';
    return NextResponse.json(
      { error: errorMessage },
      { status: 500 }
    );
  }
}

