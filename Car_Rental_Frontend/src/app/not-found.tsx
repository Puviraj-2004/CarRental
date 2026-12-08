export default function NotFound() {
  return (
    <main style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', padding: 24, fontFamily: 'Roboto, sans-serif' }}>
      <section style={{ textAlign: 'center' }}>
        <h1>404</h1>
        <p>Page not found.</p>
        <a href="/">Return home</a>
      </section>
    </main>
  );
}
