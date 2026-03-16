import React from 'react';

/**
 * Root layout component
 */
export const metadata = {
  title: 'XCurator - Video Discovery Platform',
  description: 'Discover and watch videos from partner sites',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}): JSX.Element {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
