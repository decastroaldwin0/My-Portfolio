
import { useEffect, useRef, useState } from 'react';
import { Copy, Check } from 'lucide-react';

const EMAIL = 'decastroaldwin0@gmail.com';

/** Dark closing OJT contact band with email copy control, CV request link, and footer details. */
export default function Contact() {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const handleCopy = () => {
    const markCopied = () => {
      setCopied(true);
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => setCopied(false), 2000);
    };

    try {
      if (navigator.clipboard?.writeText) {
        navigator.clipboard.writeText(EMAIL).then(markCopied, markCopied);
      } else {
        markCopied();
      }
    } catch {
      markCopied();
    }
  };

  return (
    <section className="s-sec s-contact" id="contact">
      <div className="s-wrap s-cgrid">
        <div>
          <p className="s-label" style={{ color: '#B6BFD2' }}>
            OJT and internship opportunities
          </p>

          <h2 className="s-h2" style={{ fontSize: 'clamp(2.4rem,5.4vw,4.4rem)' }}>
            Let’s build something useful.
          </h2>

          <p className="s-lead">
            I’m currently looking for an On-the-Job Training (OJT) opportunity where I can
            contribute my technical skills, learn from an experienced team, and gain real-world
            development experience.
          </p>

          <div className="s-email-copy">
            <a className="s-mail" href={`mailto:${EMAIL}`}>
              {EMAIL}
            </a>

            <button
              className="s-copy-icon"
              type="button"
              onClick={handleCopy}
              aria-label={copied ? 'Email copied' : 'Copy email'}
              title={copied ? 'Copied!' : 'Copy email'}
            >
              {copied ? <Check size={20} /> : <Copy size={20} />}
            </button>
          </div>

          <div className="s-btns">
            <a className="s-btn p" href={`mailto:${EMAIL}`}>
              Email me directly
            </a>

            <a className="s-btn" href={`mailto:${EMAIL}?subject=CV%20request`}>
              Request my CV
            </a>
          </div>
        </div>

        <dl className="s-details">
          <div>
            <dt>GitHub</dt>
            <dd>
              <a href="https://github.com/decastroaldwin0">
                github.com/decastroaldwin0
              </a>
            </dd>
          </div>

          <div>
            <dt>Location</dt>
            <dd>Poctol,Bulusan,Sorsogon, Bicol Region, Philippines</dd>
          </div>

          <div>
            <dt>Availability</dt>
            <dd>Open for OJT and internships</dd>
          </div>
        </dl>

        <div className="s-foot">
          <span>Aldwin F. De Castro Jr. Frontend Developer · BSIT student</span>
          <span>
            © 2026 Aldwin F. De Castro Jr. All rights reserved. Sorsogon, Philippines
          </span>
        </div>
      </div>
    </section>
  );
}
