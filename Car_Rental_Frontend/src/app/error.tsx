'use client';

export default function RootError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', padding: 24, fontFamily: 'Roboto, sans-serif', background: '#F8FAFC' }}>
      <section style={{ maxWidth: 440, textAlign: 'center' }}>
        <h1 style={{ color: '#0F172A' }}>Something went wrong</h1>
        <p style={{ color: '#64748B', lineHeight: 1.6 }}>An unexpected error occurred. Please try again.</p>
        <button onClick={reset} style={{ background: '#0F172A', color: '#FFF', border: 0, borderRadius: 8, padding: '10px 24px', fontWeight: 700, cursor: 'pointer' }}>Try again</button>
      </section>
    </main>
  );
}
