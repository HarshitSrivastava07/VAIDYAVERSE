import { Link } from 'react-router-dom';

const HEALTH_DISCLAIMER =
  'All content on VaidyaVerse is for Ayurveda education only. It is not a substitute for professional medical advice, diagnosis, or treatment. Always consult a qualified healthcare provider.';

const features = [
  {
    badge: 'DOC',
    title: 'Verified Doctors Only',
    desc: 'Every doctor is manually verified with council registration proof before posting.',
  },
  {
    badge: 'CASE',
    title: 'Structured Case Posts',
    desc: 'Symptoms, causes, Dosha analysis, treatment, and responsibility checks follow a consistent format.',
  },
  {
    badge: 'QUIZ',
    title: 'Daily Quizzes and Streaks',
    desc: 'Year-wise BAMS and MD quizzes support daily learning without negative marking.',
  },
  {
    badge: 'SAFE',
    title: 'Privacy First',
    desc: 'Patient identity stays protected and sensitive content is governed by reporting and moderation controls.',
  },
  {
    badge: 'CHAT',
    title: 'Premium Messaging',
    desc: 'Premium students can message verified doctors they follow inside a monitored education-first channel.',
  },
  {
    badge: 'LANG',
    title: 'English and Hindi',
    desc: 'Doctors and learners can use the platform in both launch languages from day one.',
  },
];

const stats = [
  { value: '186+', label: 'Verified Doctors' },
  { value: '2,800+', label: 'Verified Students' },
  { value: '1,400+', label: 'Case Posts' },
  { value: '95K+', label: 'Quiz Sessions' },
];

const internalLinks = [
  ['Privacy Policy', '/privacy'],
  ['Terms and Conditions', '/terms'],
  ['Community Guidelines', '/guidelines'],
  ['Data Deletion', '/data-deletion'],
] as const;

export default function LandingPage() {
  return (
    <div style={{ minHeight: '100vh', background: '#050D1A', color: '#fff' }}>
      <header
        style={{
          position: 'sticky',
          top: 0,
          zIndex: 100,
          borderBottom: '1px solid rgba(255,255,255,0.08)',
          background: 'rgba(5,13,26,0.85)',
          backdropFilter: 'blur(16px)',
        }}
      >
        <div
          style={{
            maxWidth: 1200,
            margin: '0 auto',
            padding: '16px 24px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 16,
            flexWrap: 'wrap',
          }}
        >
          <div style={{ fontFamily: 'Sora, sans-serif', fontWeight: 700, fontSize: 22 }}>
            <span
              style={{
                background: 'linear-gradient(135deg, #0FFCBE, #00E676)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
              }}
            >
              VaidyaVerse
            </span>
          </div>
          <a
            href="https://play.google.com/store/apps/details?id=in.vaidyaverse.app"
            className="btn-primary"
            style={{ padding: '10px 20px', fontSize: 14, borderRadius: 10 }}
          >
            Download App
          </a>
        </div>
      </header>

      <div
        style={{
          background: 'rgba(255,179,0,0.08)',
          borderBottom: '1px solid rgba(255,179,0,0.15)',
          padding: '10px 24px',
          textAlign: 'center',
          fontSize: 12,
          color: '#FFB300',
        }}
      >
        Health Notice: {HEALTH_DISCLAIMER}
      </div>

      <section
        style={{
          position: 'relative',
          maxWidth: 1200,
          margin: '0 auto',
          padding: '80px 24px 60px',
          textAlign: 'center',
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            position: 'absolute',
            top: 80,
            left: '50%',
            transform: 'translateX(-50%)',
            width: 640,
            height: 320,
            background: '#0FFCBE',
            opacity: 0.04,
            filter: 'blur(100px)',
            borderRadius: '50%',
            pointerEvents: 'none',
          }}
        />

        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 8,
            padding: '8px 16px',
            borderRadius: 50,
            marginBottom: 24,
            background: 'rgba(15,252,190,0.08)',
            border: '1px solid rgba(15,252,190,0.2)',
            fontSize: 13,
            color: '#0FFCBE',
          }}
        >
          INDIA FIRST LAUNCH
        </div>

        <h1
          style={{
            fontFamily: 'Sora, sans-serif',
            fontWeight: 700,
            fontSize: 'clamp(36px, 6vw, 64px)',
            lineHeight: 1.1,
            marginBottom: 20,
          }}
        >
          Learn Ayurveda from{' '}
          <span
            style={{
              background: 'linear-gradient(135deg, #0FFCBE, #00E676)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
            }}
          >
            Verified Doctors
          </span>
        </h1>

        <p
          style={{
            fontSize: 18,
            color: '#94A3B8',
            maxWidth: 620,
            margin: '0 auto 36px',
            lineHeight: 1.7,
          }}
        >
          Clinical cases, structured teaching, daily quizzes, and premium doctor access on a platform built for serious Ayurveda learners.
        </p>

        <div
          style={{
            display: 'flex',
            gap: 16,
            justifyContent: 'center',
            flexWrap: 'wrap',
            marginBottom: 16,
          }}
        >
          <a
            href="https://play.google.com/store/apps/details?id=in.vaidyaverse.app"
            className="btn-primary"
          >
            Download for Android
          </a>
          <a href="#features" className="btn-outline">
            Explore Features
          </a>
        </div>

        <p style={{ fontSize: 13, color: '#475569' }}>
          Limited web browsing is available here. The full experience is on Android.
        </p>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
            gap: 16,
            maxWidth: 720,
            margin: '60px auto 0',
          }}
        >
          {stats.map((stat) => (
            <div key={stat.label} style={{ textAlign: 'center' }}>
              <div
                style={{
                  fontFamily: 'Sora, sans-serif',
                  fontWeight: 700,
                  fontSize: 28,
                  background: 'linear-gradient(135deg, #0FFCBE, #00E676)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                }}
              >
                {stat.value}
              </div>
              <div style={{ fontSize: 12, color: '#475569', marginTop: 4 }}>{stat.label}</div>
            </div>
          ))}
        </div>
      </section>

      <section id="features" style={{ maxWidth: 1200, margin: '0 auto', padding: '60px 24px' }}>
        <h2
          style={{
            fontFamily: 'Sora, sans-serif',
            fontWeight: 700,
            fontSize: 32,
            textAlign: 'center',
            marginBottom: 48,
          }}
        >
          Built for Ayurveda Education
        </h2>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
            gap: 20,
          }}
        >
          {features.map((feature) => (
            <div
              key={feature.title}
              style={{
                padding: 24,
                borderRadius: 16,
                background: '#0A1628',
                border: '1px solid rgba(255,255,255,0.08)',
              }}
            >
              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  minWidth: 58,
                  padding: '6px 10px',
                  borderRadius: 999,
                  marginBottom: 14,
                  background: 'rgba(15,252,190,0.08)',
                  border: '1px solid rgba(15,252,190,0.18)',
                  color: '#0FFCBE',
                  fontSize: 11,
                  fontWeight: 700,
                  letterSpacing: '0.08em',
                }}
              >
                {feature.badge}
              </div>
              <h3
                style={{
                  fontFamily: 'Sora, sans-serif',
                  fontWeight: 600,
                  fontSize: 17,
                  marginBottom: 8,
                }}
              >
                {feature.title}
              </h3>
              <p style={{ fontSize: 14, color: '#94A3B8', lineHeight: 1.6 }}>{feature.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section style={{ padding: '60px 24px', textAlign: 'center' }}>
        <div
          style={{
            maxWidth: 620,
            margin: '0 auto',
            padding: 48,
            borderRadius: 24,
            background: 'linear-gradient(135deg, rgba(15,252,190,0.06), rgba(68,138,255,0.06))',
            border: '1px solid rgba(15,252,190,0.15)',
          }}
        >
          <h2
            style={{
              fontFamily: 'Sora, sans-serif',
              fontWeight: 700,
              fontSize: 28,
              marginBottom: 16,
            }}
          >
            Start Learning on VaidyaVerse
          </h2>
          <p style={{ color: '#94A3B8', fontSize: 15, marginBottom: 28, lineHeight: 1.6 }}>
            Verified doctor posts, daily quiz practice, streak motivation, and safety-first discussion all live in the Android experience.
          </p>
          <a
            href="https://play.google.com/store/apps/details?id=in.vaidyaverse.app"
            className="btn-primary"
            style={{ fontSize: 16, padding: '16px 40px' }}
          >
            Download Free on Android
          </a>
        </div>
      </section>

      <footer
        style={{
          borderTop: '1px solid rgba(255,255,255,0.08)',
          padding: '40px 24px',
          textAlign: 'center',
        }}
      >
        <div style={{ fontFamily: 'Sora, sans-serif', fontWeight: 700, fontSize: 18, marginBottom: 16 }}>
          <span
            style={{
              background: 'linear-gradient(135deg, #0FFCBE, #00E676)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
            }}
          >
            VaidyaVerse
          </span>
        </div>
        <p style={{ fontSize: 12, color: '#475569', maxWidth: 560, margin: '0 auto 16px', lineHeight: 1.7 }}>
          {HEALTH_DISCLAIMER}
        </p>
        <div
          style={{
            display: 'flex',
            gap: 20,
            justifyContent: 'center',
            flexWrap: 'wrap',
            marginBottom: 16,
          }}
        >
          {internalLinks.map(([label, href]) => (
            <Link
              key={label}
              to={href}
              style={{ fontSize: 13, color: '#475569', textDecoration: 'none' }}
            >
              {label}
            </Link>
          ))}
        </div>
        <p style={{ fontSize: 12, color: '#2D3F55' }}>
          Copyright {new Date().getFullYear()} VaidyaVerse. All rights reserved.
        </p>
      </footer>
    </div>
  );
}
