
export const metadata = {
  title: 'AI Agent Builder POC',
  description: 'Drag, connect, and run a tiny AI agent graph',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body style={{ margin:0, fontFamily: 'Inter, system-ui, Arial, sans-serif' }}>
        {children}
      </body>
    </html>
  );
}
