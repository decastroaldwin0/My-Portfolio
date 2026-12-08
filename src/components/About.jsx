const CHECKS = [
  'Laravel MVC',
  'React and Vite',
  'MySQL and PostgreSQL',
  'Groq AI and RAG',
];

const JOURNEY = [
  {
    year: '2023',
    title: 'Started BS Information Technology',
    detail:
      'CCDI Sorsogon Campus. Began formal IT education, mastering programming fundamentals in C++ and database basics.',
  },
  {
    year: '2024–2025',
    title: 'Built web applications and systems',
    detail:
      'Academic and local projects. Developed complete CRUD systems with Laravel, MySQL, and REST APIs, including Residencia for Barangay San Francisco.',
  },
  {
    year: '2026',
    title: 'React, backend and AI integration',
    detail:
      'QuizForge and an advanced stack. Expanded into React with Vite, Express.js, PostgreSQL on Neon, and a Groq AI and RAG pipeline for assessment generation.',
  },
  {
    year: '2027',
    title: 'Expected BSIT graduation',
    detail:
      'Completing degree requirements while preparing for industry roles as a junior web or backend developer.',
  },
];

/** About section covering personal story, hands-on stack, timeline, and education. */
export default function About() {
  return (
    <section className="s-sec alt" id="about">
      <div className="s-wrap s-about">
        <div>
          <h2 className="s-h2">About me</h2>
          <p className="s-q" style={{ fontSize: '1.6rem' }}>
            Turning ideas into real solutions.
          </p>
          <p>
            I’m a BS Information Technology student at CCDI Sorsogon Campus. Most of my development
            experience comes from building academic and personal projects with Laravel, React,
            Node.js, relational databases, REST APIs, and AI APIs.
          </p>
          <p className="s-label" style={{ marginTop: '2rem' }}>
            Practical experience over theory
          </p>
          <p>
            While I don't have formal corporate experience yet, I've built end-to-end web applications through my academic projects. In team projects like my capstone, I focus on the React frontend and collaborate with a backend partner through Git. In my solo projects, I handle the full workflow, from database schema and API design to the UI. My goal is to move from my academic foundation into an On-the-Job Training (OJT) position where I can contribute to real software products and learn alongside experienced engineering teams.
          </p>
          <ul className="s-ticks">
            {CHECKS.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>

        <div>
          <p className="s-label">Academic and development journey</p>
          <ol className="s-time">
            {JOURNEY.map((entry) => (
              <li key={entry.year}>
                <time>{entry.year}</time>
                <b>{entry.title}</b>
                <span>{entry.detail}</span>
              </li>
            ))}
          </ol>
          <p className="s-label">Education</p>
          <p>
            <b>Bachelor of Science in Information Technology</b>
            <br />
            CCDI Sorsogon Campus, 2023 to present. Expected graduation: 2027. A comprehensive IT
            education focused on software development, database architecture, network fundamentals,
            and full-stack web applications.
          </p>
          <p>
            <b>Currently focused on:</b> frontend development, React, JavaScript, responsive web applications,
            API integration, interactive user interfaces, and software engineering.
          </p>
        </div>
      </div>
    </section>
  );
}
