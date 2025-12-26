import { NextRequest, NextResponse } from 'next/server';
import { getFinancialData } from '@/lib/opendartClient';
import { ReportCode } from '@/types/financial';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const corp_code = searchParams.get('corp_code');
    const bsns_year = searchParams.get('bsns_year');
    const reprt_code = searchParams.get('reprt_code') as ReportCode;

    if (!corp_code || !bsns_year || !reprt_code) {
      return NextResponse.json(
        { error: '필수 파라미터가 누락되었습니다. (corp_code, bsns_year, reprt_code)' },
        { status: 400 }
      );
    }

    // 보고서 코드 유효성 검사
    const validReportCodes: ReportCode[] = ['11011', '11012', '11013', '11014'];
    if (!validReportCodes.includes(reprt_code)) {
      return NextResponse.json(
        { error: '유효하지 않은 보고서 코드입니다.' },
        { status: 400 }
      );
    }

    const data = await getFinancialData({
      corp_code,
      bsns_year,
      reprt_code,
    });

    return NextResponse.json({
      success: true,
      data: data.list || [],
    });
  } catch (error) {
    console.error('Financial data error:', error);
    const errorMessage = error instanceof Error ? error.message : '재무 데이터 조회 중 오류가 발생했습니다.';
    return NextResponse.json(
      { error: errorMessage },
      { status: 500 }
    );
  }
}

