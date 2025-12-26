// 회사 정보 타입
export interface Company {
  corp_code: string;
  corp_name: string;
  corp_eng_name: string;
  stock_code?: string;
  modify_date?: string;
}

// OpenDart API 응답 타입
export interface FinancialDataItem {
  rcept_no: string;
  reprt_code: string;
  bsns_year: string;
  corp_code: string;
  stock_code?: string;
  fs_div: 'OFS' | 'CFS'; // OFS: 재무제표, CFS: 연결재무제표
  fs_nm: string;
  sj_div: 'BS' | 'IS'; // BS: 재무상태표, IS: 손익계산서
  sj_nm: string;
  account_nm: string; // 계정명
  thstrm_nm: string; // 당기명
  thstrm_dt: string; // 당기일자
  thstrm_amount: string; // 당기금액
  thstrm_add_amount?: string; // 당기누적금액
  frmtrm_nm: string; // 전기명
  frmtrm_dt: string; // 전기일자
  frmtrm_amount: string; // 전기금액
  frmtrm_add_amount?: string; // 전기누적금액
  bfefrmtrm_nm?: string; // 전전기명
  bfefrmtrm_dt?: string; // 전전기일자
  bfefrmtrm_amount?: string; // 전전기금액
  ord: string;
  currency: string;
}

export interface OpenDartResponse {
  status: string;
  message: string;
  list?: FinancialDataItem[];
}

// 보고서 코드 타입
export type ReportCode = '11011' | '11012' | '11013' | '11014'; // 사업보고서, 반기보고서, 1분기보고서, 3분기보고서

export interface FinancialDataParams {
  corp_code: string;
  bsns_year: string;
  reprt_code: ReportCode;
}

