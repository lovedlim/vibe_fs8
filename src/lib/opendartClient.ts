import { OpenDartResponse, FinancialDataParams } from '@/types/financial';

const OPENDART_API_BASE = 'https://opendart.fss.or.kr/api';

/**
 * OpenDart API 에러 메시지 매핑
 */
const ERROR_MESSAGES: Record<string, string> = {
  '000': '정상',
  '010': '등록되지 않은 키입니다.',
  '011': '사용할 수 없는 키입니다.',
  '012': '접근할 수 없는 IP입니다.',
  '013': '조회된 데이터가 없습니다.',
  '014': '파일이 존재하지 않습니다.',
  '020': '요청 제한을 초과하였습니다.',
  '021': '조회 가능한 회사 개수가 초과하였습니다. (최대 100건)',
  '100': '필드의 부적절한 값입니다.',
  '101': '부적절한 접근입니다.',
  '800': '시스템 점검으로 인한 서비스가 중지 중입니다.',
  '900': '정의되지 않은 오류가 발생하였습니다.',
  '901': '사용자 계정의 개인정보 보유기간이 만료되어 사용할 수 없는 키입니다.',
};

/**
 * 단일회사 주요계정 정보를 조회합니다.
 */
export async function getFinancialData(
  params: FinancialDataParams
): Promise<OpenDartResponse> {
  const apiKey = process.env.OPENDART_API_KEY;

  if (!apiKey) {
    throw new Error('OpenDart API 키가 설정되지 않았습니다.');
  }

  const url = new URL(`${OPENDART_API_BASE}/fnlttSinglAcnt.json`);
  url.searchParams.append('crtfc_key', apiKey);
  url.searchParams.append('corp_code', params.corp_code);
  url.searchParams.append('bsns_year', params.bsns_year);
  url.searchParams.append('reprt_code', params.reprt_code);

  try {
    const response = await fetch(url.toString(), {
      next: { revalidate: 3600 }, // 1시간 캐싱
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data: OpenDartResponse = await response.json();

    // OpenDart API는 에러를 status 필드로 반환합니다
    if (data.status !== '000') {
      const errorMessage = ERROR_MESSAGES[data.status] || data.message || '알 수 없는 오류가 발생했습니다.';
      throw new Error(errorMessage);
    }

    return data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    }
    throw new Error('재무 데이터를 조회하는 중 오류가 발생했습니다.');
  }
}

