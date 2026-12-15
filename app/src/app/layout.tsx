import { ReactNode } from 'react';

import '@/styles/globals.css';

export const metadata = {
  title: 'QUALIX | 생산 품질 대시보드',
  description: '생산 배치 품질과 시정조치 관리',
};

const RootLayout = ({ children }: { children: ReactNode }) => {
  return (
    <html lang="ko">
      <body>
        {children}
      </body>
    </html>
  );
};

export default RootLayout;
