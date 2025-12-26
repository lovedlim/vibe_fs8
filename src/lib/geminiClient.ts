import { GoogleGenerativeAI } from '@google/generative-ai';
import { FinancialDataItem } from '@/types/financial';

/**
 * Gemini AI를 사용하여 재무 데이터를 분석합니다.
 */
export async function analyzeFinancialData(
  companyName: string,
  financialData: FinancialDataItem[]
): Promise<string> {
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    throw new Error('Gemini API 키가 설정되지 않았습니다.');
  }

  const genAI = new GoogleGenerativeAI(apiKey);
  
  // gemini-2.0-flash-exp 또는 gemini-1.5-flash 사용
  // gemini-2.0-flash-exp가 없을 경우 gemini-1.5-flash로 대체
  let model;
  try {
    // 최신 모델 시도
    model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash-exp' });
  } catch (error) {
    try {
      // 대체 모델 1
      model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
    } catch (error2) {
      // 최종 대체 모델
      model = genAI.getGenerativeModel({ model: 'gemini-pro' });
    }
  }

  // 재무 데이터 요약
  const summary = summarizeFinancialData(financialData);

  const prompt = `
당신은 재무 분석 전문가입니다. 아래의 재무 데이터를 분석하여 일반인도 쉽게 이해할 수 있도록 설명해주세요.

회사명: ${companyName}

재무 데이터:
${summary}

다음 항목들을 포함하여 분석해주세요:
1. 주요 재무 지표 요약 (자산, 부채, 자본, 매출, 영업이익, 순이익)
2. 전년 대비 변화율 및 추세 분석
3. 재무 건전성 평가 (간단히)
4. 투자자 관점에서의 주요 포인트

분석은 한글로 작성하고, 전문 용어를 사용할 때는 쉬운 설명을 함께 제공해주세요.
분량은 300-500자 정도로 작성해주세요.
`;

  try {
    const result = await model.generateContent(prompt);
    const response = await result.response;
    return response.text();
  } catch (error) {
    console.error('Gemini API error:', error);
    throw new Error('AI 분석 중 오류가 발생했습니다. 잠시 후 다시 시도해주세요.');
  }
}

/**
 * 재무 데이터를 요약하여 프롬프트에 포함할 수 있는 형태로 변환합니다.
 */
function summarizeFinancialData(data: FinancialDataItem[]): string {
  const bsData = data.filter((item) => item.sj_div === 'BS');
  const isData = data.filter((item) => item.sj_div === 'IS');

  const summary: string[] = [];

  // 재무상태표 주요 항목
  const bsAccounts = ['자산총계', '부채총계', '자본총계', '유동자산', '비유동자산', '유동부채', '비유동부채'];
  bsAccounts.forEach((account) => {
    const item = bsData.find((d) => d.account_nm === account);
    if (item) {
      summary.push(
        `${account}: 당기 ${formatAmount(item.thstrm_amount)}, 전기 ${formatAmount(item.frmtrm_amount)}`
      );
    }
  });

  // 손익계산서 주요 항목
  const isAccounts = ['매출액', '영업이익', '법인세차감전 순이익', '당기순이익(손실)'];
  isAccounts.forEach((account) => {
    const item = isData.find((d) => d.account_nm === account);
    if (item) {
      summary.push(
        `${account}: 당기 ${formatAmount(item.thstrm_amount)}, 전기 ${formatAmount(item.frmtrm_amount)}`
      );
    }
  });

  return summary.join('\n');
}

function formatAmount(amount: string): string {
  const num = parseInt(amount.replace(/,/g, '')) || 0;
  if (num >= 1_000_000_000_000) {
    return `${(num / 1_000_000_000_000).toFixed(1)}조원`;
  } else if (num >= 1_000_000_000) {
    return `${(num / 1_000_000_000).toFixed(1)}억원`;
  }
  return `${num.toLocaleString()}원`;
}

