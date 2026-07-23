import { Link } from 'react-router-dom';

interface InfoSection {
  heading: string;
  body: string;
}

interface InfoPageProps {
  title: string;
  intro: string;
  sections: InfoSection[];
}

export default function InfoPage({ title, intro, sections }: InfoPageProps) {
  return (
    <div style={{ minHeight: '100vh', background: '#050D1A', color: '#FFFFFF' }}>
      <div style={{ maxWidth: 920, margin: '0 auto', padding: '32px 24px 64px' }}>
        <Link
          to="/"
          style={{
            display: 'inline-block',
            marginBottom: 24,
            color: '#0FFCBE',
            textDecoration: 'none',
            fontSize: 14,
            fontWeight: 600,
          }}
        >
          Back to Home
        </Link>

        <div
          style={{
            padding: 28,
            borderRadius: 20,
            background: '#0A1628',
            border: '1px solid rgba(255,255,255,0.08)',
          }}
        >
          <h1
            style={{
              fontFamily: 'Sora, sans-serif',
              fontSize: 'clamp(30px, 5vw, 44px)',
              marginBottom: 16,
            }}
          >
            {title}
          </h1>
          <p style={{ color: '#94A3B8', lineHeight: 1.7, marginBottom: 28 }}>{intro}</p>

          <div style={{ display: 'grid', gap: 16 }}>
            {sections.map((section) => (
              <section
                key={section.heading}
                style={{
                  padding: 20,
                  borderRadius: 16,
                  background: 'rgba(255,255,255,0.025)',
                  border: '1px solid rgba(255,255,255,0.06)',
                }}
              >
                <h2
                  style={{
                    fontFamily: 'Sora, sans-serif',
                    fontSize: 18,
                    marginBottom: 8,
                    color: '#FFFFFF',
                  }}
                >
                  {section.heading}
                </h2>
                <p style={{ color: '#CBD5E1', lineHeight: 1.7 }}>{section.body}</p>
              </section>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
