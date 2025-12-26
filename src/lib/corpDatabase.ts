import { parseString } from 'xml2js';
import { promises as fs } from 'fs';
import path from 'path';
import { Company } from '@/types/financial';

let companiesCache: Company[] | null = null;

/**
 * corp.xml 파일을 파싱하여 회사 목록을 반환합니다.
 * 결과는 메모리에 캐싱됩니다.
 */
export async function loadCompanies(): Promise<Company[]> {
  if (companiesCache) {
    return companiesCache;
  }

  try {
    const xmlPath = path.join(process.cwd(), 'public', 'corp.xml');
    
    // 파일 존재 여부 확인
    try {
      await fs.access(xmlPath);
    } catch {
      throw new Error('corp.xml 파일을 찾을 수 없습니다. public/corp.xml 파일을 확인해주세요.');
    }
    
    const xmlContent = await fs.readFile(xmlPath, 'utf-8');

    return new Promise((resolve, reject) => {
      parseString(xmlContent, (err, result) => {
        if (err) {
          reject(err);
          return;
        }

        const companies: Company[] = [];
        if (result?.result?.list) {
          const list = Array.isArray(result.result.list) 
            ? result.result.list 
            : [result.result.list];

          for (const item of list) {
            companies.push({
              corp_code: item.corp_code?.[0] || '',
              corp_name: item.corp_name?.[0] || '',
              corp_eng_name: item.corp_eng_name?.[0] || '',
              stock_code: item.stock_code?.[0] || undefined,
              modify_date: item.modify_date?.[0] || undefined,
            });
          }
        }

        companiesCache = companies;
        resolve(companies);
      });
    });
  } catch (error) {
    console.error('Failed to load companies:', error);
    throw new Error('회사 데이터를 불러오는데 실패했습니다.');
  }
}

/**
 * 회사명으로 회사를 검색합니다.
 * 한글, 영문 모두 지원하며 부분 일치 검색을 수행합니다.
 */
export async function searchCompanies(query: string): Promise<Company[]> {
  if (!query || query.trim().length === 0) {
    return [];
  }

  const companies = await loadCompanies();
  const searchQuery = query.toLowerCase().trim();

  return companies.filter((company) => {
    const korName = company.corp_name.toLowerCase();
    const engName = (company.corp_eng_name || '').toLowerCase();
    
    return korName.includes(searchQuery) || engName.includes(searchQuery);
  }).slice(0, 50); // 최대 50개 결과만 반환
}

/**
 * corp_code로 회사를 찾습니다.
 */
export async function findCompanyByCode(corp_code: string): Promise<Company | null> {
  const companies = await loadCompanies();
  return companies.find((c) => c.corp_code === corp_code) || null;
}

