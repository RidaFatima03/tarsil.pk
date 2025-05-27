'use client';

import { ThemeProvider } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import theme from '../theme/theme';
import Layout from '@/components/Layout';

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {

  const sessionId = typeof window !== "undefined" ? localStorage.getItem("sessionId") || undefined : undefined;
  return (
    <html lang="en">
      <body>
        <ThemeProvider theme={theme}>
          <CssBaseline />
          <Layout sessionId={sessionId}>
            {children}
          </Layout>
        </ThemeProvider>
      </body>
    </html>
  );
}
