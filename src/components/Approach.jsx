const PRINCIPLES = [
  {
    title: 'Build to learn',
    quote: '“I learn best by turning concepts into working applications.”',
    body: 'Instead of just reading documentation, I create CRUD projects, design database tables, and wire up APIs to solidify my technical understanding.',
  },
  {
    title: 'Solve real problems',
    quote: '“I focus on building software that has a practical purpose.”',
    body: 'Whether automating barangay resident records or simplifying teacher exam generation, I prioritize tools that solve genuine administrative and academic needs.',
  },
  {
    title: 'Keep improving',
    quote: '“I actively refine my understanding of frontend, backend, and system architecture.”',
    body: 'I continually refine my patterns, progressing from structured Laravel MVC and PHP to React components, cloud databases, and AI integration.',
  },
];

const SOFT_SKILLS = [
  'Communication',
  'Teamwork',
  'Problem solving',
  'Adaptability',
  'Time management',
  'Fast learning',
];

/** Engineering principles and soft skills section. */
export default function Approach() {
  return (
    <section className="s-sec alt" id="approach">
      <div className="s-wrap">
        <h2 className="s-h2">How I approach development</h2>
        <p className="s-lead">Core engineering principles guiding every line of code I write.</p>

        <div className="s-three">
          {PRINCIPLES.map((item) => (
            <div key={item.title}>
              <h3>{item.title}</h3>
              <p className="s-q">{item.quote}</p>
              <p>{item.body}</p>
            </div>
          ))}
        </div>

        <p className="s-label" style={{ marginTop: '3rem' }}>
          Soft skills and core strengths
        </p>
        <ul className="s-soft">
          {SOFT_SKILLS.map((skill) => (
            <li key={skill}>{skill}</li>
          ))}
        </ul>
        <p className="s-built">
          <b>Fast learning:</b> eagerly researching documentation and building practical projects to
          master new technologies efficiently.
        </p>
      </div>
    </section>
  );
}
