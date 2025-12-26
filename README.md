# 재무 데이터 시각화 분석 서비스

회사 재무 정보를 쉽게 검색하고 분석할 수 있는 웹 애플리케이션입니다.

## 주요 기능

1. **회사 검색**: corp.xml 데이터베이스를 활용한 회사명 검색 (한글/영문 지원)
2. **재무 데이터 조회**: OpenDart API를 통한 실시간 재무 정보 조회
3. **데이터 시각화**: Recharts를 활용한 직관적인 차트 표현
   - 재무상태표 (자산, 부채, 자본)
   - 손익계산서 (매출, 영업이익, 순이익)
   - 연도별 추이 분석
4. **AI 분석**: Google Gemini AI를 활용한 재무 데이터 분석 및 해석

## 기술 스택

- **프레임워크**: Next.js 14 (App Router)
- **언어**: TypeScript
- **스타일링**: Tailwind CSS
- **차트**: Recharts
- **AI**: Google Gemini API
- **배포**: Vercel

## 설치 및 실행

### 1. 프로젝트 클론 및 의존성 설치

```bash
npm install
```

### 2. 환경 변수 설정

`.env.local` 파일을 생성하고 다음 내용을 추가하세요:

```env
OPENDART_API_KEY=your_opendart_api_key_here
GEMINI_API_KEY=your_gemini_api_key_here
```

**API 키 발급 방법:**
- OpenDart API 키: https://opendart.fss.or.kr/uss/umt/EidDoOpenAPI.do
- Gemini API 키: https://makersuite.google.com/app/apikey

### 3. corp.xml 파일 준비

`public/corp.xml` 파일을 준비하세요. 이 파일은 OpenDart에서 제공하는 회사 고유번호 목록입니다.

### 4. 개발 서버 실행

```bash
npm run dev
```

브라우저에서 [http://localhost:3000](http://localhost:3000)을 열어 확인하세요.

## 프로젝트 구조

```
vibe_fs8/
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── search-company/route.ts    # 회사 검색 API
│   │   │   ├── financial-data/route.ts    # OpenDart 데이터 조회
│   │   │   └── ai-analysis/route.ts       # Gemini AI 분석
│   │   ├── page.tsx                       # 메인 페이지
│   │   └── layout.tsx
│   ├── components/
│   │   ├── CompanySearch.tsx              # 회사 검색 컴포넌트
│   │   ├── FinancialCharts.tsx            # 차트 시각화
│   │   └── AIAnalysis.tsx                 # AI 분석 결과
│   ├── lib/
│   │   ├── corpDatabase.ts                # corp.xml 파싱 및 검색
│   │   ├── opendartClient.ts              # OpenDart API 클라이언트
│   │   └── geminiClient.ts                # Gemini AI 클라이언트
│   └── types/
│       └── financial.ts                   # 타입 정의
├── public/
│   └── corp.xml                           # 회사 코드 데이터
└── .env.local                             # API 키 (gitignore)
```

## Vercel 배포

### 1. GitHub에 프로젝트 푸시

```bash
git init
git add .
git commit -m "Initial commit"
git remote add origin your-repository-url
git push -u origin main
```

### 2. Vercel에서 프로젝트 연결

1. [Vercel](https://vercel.com)에 로그인
2. "New Project" 클릭
3. GitHub 저장소 선택
4. 환경 변수 설정:
   - `OPENDART_API_KEY`: OpenDart API 키
   - `GEMINI_API_KEY`: Gemini API 키
5. "Deploy" 클릭

### 3. 환경 변수 설정 (Vercel 대시보드)

Vercel 프로젝트 설정 > Environment Variables에서 다음 변수를 추가하세요:

- `OPENDART_API_KEY`
- `GEMINI_API_KEY`

## 사용 방법

1. **회사 검색**: 상단 검색창에 회사명을 입력하세요 (최소 2글자)
2. **회사 선택**: 검색 결과에서 원하는 회사를 클릭하세요
3. **연도 및 보고서 선택**: 사업연도와 보고서 유형을 선택하세요
   - 사업보고서 (11011)
   - 반기보고서 (11012)
   - 1분기보고서 (11013)
   - 3분기보고서 (11014)
4. **데이터 조회**: "재무 데이터 조회" 버튼을 클릭하세요
5. **차트 확인**: 재무상태표와 손익계산서 차트를 확인하세요
6. **AI 분석**: "AI 분석 시작" 버튼을 클릭하여 AI 분석 결과를 확인하세요

## API 참고

### OpenDart API

- **단일회사 주요계정**: https://opendart.fss.or.kr/api/fnlttSinglAcnt.json
- **에러 코드**: 
  - 000: 정상
  - 013: 조회된 데이터가 없습니다
  - 020: 요청 제한을 초과하였습니다

### Gemini API

- **모델**: gemini-2.0-flash-exp (없을 경우 gemini-1.5-flash로 대체)
- **용도**: 재무 데이터 분석 및 해석

## 주의사항

- OpenDart API는 일일 요청 제한이 있습니다 (일반적으로 20,000건)
- Gemini API는 사용량에 따라 비용이 발생할 수 있습니다
- corp.xml 파일은 최신 버전을 사용하는 것을 권장합니다
- 배포 시 환경 변수는 반드시 Vercel 대시보드에서 설정해야 합니다

## 라이선스

MIT

## 데이터 출처

- **재무 데이터**: OpenDart (금융감독원 전자공시시스템)
- **AI 분석**: Google Gemini
