export default function StaticPage({ type }) {
  if (type === 'blog') {
    const posts = [
      {
        title: 'How to compress PDFs without losing quality',
        date: 'Jan 2026',
        body: 'Most PDFs are large because images inside them are not optimized. Re-saving with object streams and using image compression on the source files gives the best results. Our PDF Compressor runs entirely in your browser using pdf-lib.',
      },
      {
        title: 'Why client-side tools are better for privacy',
        date: 'Feb 2026',
        body: 'When a tool runs in your browser, your files never leave your device. Canvas, WebAssembly and modern PDF APIs make it possible to do real work locally — no uploads, no waiting, no server storage.',
      },
      {
        title: 'The complete guide to QR codes',
        date: 'Mar 2026',
        body: 'QR codes store text, URLs, WiFi credentials and contact details. Keep contrast high and size reasonable. NonaFile generates QR codes locally and lets you scan them with your camera.',
      },
    ];
    return (
      <div className="container" style={{ padding: '44px 22px 64px', maxWidth: 820 }}>
        <h1 className="tool-title">Blog</h1>
        {posts.map((p) => (
          <article className="card" key={p.title}>
            <h2 style={{ margin: '0 0 4px', fontSize: 20 }}>{p.title}</h2>
            <p className="muted" style={{ margin: '0 0 10px' }}>{p.date}</p>
            <p style={{ color: '#475569', margin: 0, lineHeight: 1.7 }}>{p.body}</p>
          </article>
        ))}
      </div>
    );
  }

  const isPrivacy = type === 'privacy';
  return (
    <div className="container" style={{ padding: '44px 22px 64px', maxWidth: 820 }}>
      <h1 className="tool-title">{isPrivacy ? 'Privacy Policy' : 'Terms of Service'}</h1>
      <p className="muted">
        {isPrivacy
          ? 'Most tools process files locally in your browser. Optional account data (email, favorites, history) is stored in MongoDB solely to provide those features. We do not sell personal data.'
          : 'NonaFile tools are provided “as is” without warranties. You are responsible for the content you process. Do not use the service for unlawful activity.'}
      </p>
    </div>
  );
}