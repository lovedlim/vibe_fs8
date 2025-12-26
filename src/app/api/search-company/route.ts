import { NextRequest, NextResponse } from 'next/server';
import { searchCompanies } from '@/lib/corpDatabase';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const query = searchParams.get('q');

    if (!query) {
      return NextResponse.json(
        { error: '검색어를 입력해주세요.' },
        { status: 400 }
      );
    }

    const companies = await searchCompanies(query);

    return NextResponse.json({
      success: true,
      data: companies,
      count: companies.length,
    });
  } catch (error) {
    console.error('Search company error:', error);
    const errorMessage = error instanceof Error ? error.message : '회사 검색 중 오류가 발생했습니다.';
    return NextResponse.json(
      { error: errorMessage },
      { status: 500 }
    );
  }
}

