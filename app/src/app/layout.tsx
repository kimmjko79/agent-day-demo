import { ReactNode } from 'react';

import '@/styles/globals.css';

export const metadata = {
  title: '앱',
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
