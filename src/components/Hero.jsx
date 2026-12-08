import aldwinImg from '../assets/aldwin.png';

/** Hero section introducing Aldwin F. De Castro Jr. with portrait and OJT status. */
export default function Hero() {
  return (
    <section className="s-sec s-hero" id="hero">
      <div className="s-wrap">
        <div>
          <h1 data-in="">
            <span className="nb">Aldwin F.</span>
            <span className="nb">De Castro Jr.</span>
          </h1>
          <p>Frontend Developer</p>

          <p className="s-lead" data-in="" style={{ animationDelay: '.14s' }}>
            I build modern web applications that solve real problems, combining Laravel, React,
            relational databases, and AI integration.
          </p>
          <div className="s-btns" data-in="" style={{ animationDelay: '.2s' }}>
            <a className="s-btn p" href="#quizforge">
              View projects
            </a>{' '}
            <a className="s-btn" href="mailto:decastroaldwin0@gmail.com">
              Email Aldwin
            </a>
          </div>
          <ul className="s-facts" data-in="" style={{ animationDelay: '.26s' }}>
            <li>
              <span>Studying</span>
              <b>BSIT, CCDI Sorsogon Campus</b>
            </li>
            <li>
              <span>Graduating</span>
              <b>2027</b>
            </li>
            <li>
              <span>Stack</span>
              <b>Laravel, React, MySQL</b>
            </li>
          </ul>
        </div>

        <div className="s-photowrap" data-in="" style={{ animationDelay: '.12s' }}>
          <img
            className="s-photo"
            src={aldwinImg}
            alt="Portrait of Aldwin De Castro Jr."
            width={460}
            height={460}
          />
          <div className="s-chip">
            <b>Open for OJT</b>Sorsogon, Philippines
          </div>
        </div>
      </div>
    </section>
  );
}
