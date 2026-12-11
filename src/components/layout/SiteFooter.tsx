import { DATA_SOURCE_URL, REPOSITORY_URL } from '@/constants/navigation';

/**
 * 푸터. 데이터 출처를 밝히고 공식 서비스가 아님을 적는다
 * (PRODUCT.md Brand Commitments — 공식 서비스처럼 보이게 하지 않는다).
 */
export function SiteFooter() {
  return (
    <footer className="border-border/70 mt-auto border-t">
      <div className="text-muted-foreground mx-auto flex w-full max-w-2xl flex-col gap-1.5 px-4 py-6 text-[13px] leading-relaxed">
        <p>
          데이터 출처:{' '}
          <a
            href={DATA_SOURCE_URL}
            target="_blank"
            rel="noreferrer"
            className="hover:text-foreground underline underline-offset-4"
          >
            서울시 청년안심주택 모집공고
          </a>
        </p>
        <p>
          청안은 서울시·SH의 공식 서비스가 아닙니다. 신청 전 원본 공고를 꼭
          확인해 주세요. ·{' '}
          <a
            href={REPOSITORY_URL}
            target="_blank"
            rel="noreferrer"
            className="hover:text-foreground underline underline-offset-4"
          >
            GitHub
          </a>
        </p>
      </div>
    </footer>
  );
}
