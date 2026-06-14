import { useEffect, useState } from 'react';
import './SplashScreen.css';

const SplashScreen = ({ onDone }) => {
  const [phase, setPhase] = useState('spin'); // 'spin' → 'settle' → 'fadeout'

  useEffect(() => {
    // Phase 1: spinning (1.6s)
    const t1 = setTimeout(() => setPhase('settle'), 1600);
    // Phase 2: settled — hold and show tagline (900ms)
    const t2 = setTimeout(() => setPhase('fadeout'), 2500);
    // Phase 3: fully gone — call parent
    const t3 = setTimeout(() => onDone(), 3200);
    return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); };
  }, [onDone]);

  return (
    <div className={`splash-screen ${phase === 'fadeout' ? 'splash-fadeout' : ''}`}>
      {/* Star particles */}
      <div className="splash-stars">
        {[...Array(60)].map((_, i) => (
          <div key={i} className="splash-star" style={{
            left: `${Math.random() * 100}%`,
            top: `${Math.random() * 100}%`,
            animationDelay: `${Math.random() * 3}s`,
            width: `${Math.random() * 2 + 1}px`,
            height: `${Math.random() * 2 + 1}px`,
            opacity: Math.random() * 0.7 + 0.3,
          }} />
        ))}
      </div>

      {/* Logo container */}
      <div className="splash-content">
        <div className={`splash-logo-wrap ${phase === 'spin' ? 'logo-spinning' : 'logo-settled'}`}>
          <div className="splash-oval">
            <span className="splash-text">BRUKiE</span>
          </div>
        </div>

        {/* Tagline fades in after spin */}
        <p className={`splash-tagline ${phase !== 'spin' ? 'tagline-visible' : ''}`}>
          Premium Wall Art — For The Culture
        </p>

        {/* Loading bar */}
        <div className="splash-bar-wrap">
          <div className={`splash-bar ${phase !== 'spin' ? 'bar-full' : ''}`} />
        </div>
      </div>

      {/* Radial glow behind logo */}
      <div className="splash-glow" />
    </div>
  );
};

export default SplashScreen;
