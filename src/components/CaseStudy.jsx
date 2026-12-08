/** Reusable project case study layout with sticky overview and right-hand visual stages. */
export default function CaseStudy({ study }) {
  return (
    <section
      className={study.altSection ? 's-sec alt' : 's-sec'}
      id={study.id}
    >
      <div className="s-wrap s-case">
        <div className="s-info">
          <span className="s-status">{study.status}</span>
          <h2>{study.name}</h2>
          <p className="s-q">{study.subtitle}</p>
          <p className="s-lead">{study.description}</p>
          <ul className="s-list">
            {study.features.map((feature) => (
              <li key={feature}>{feature}</li>
            ))}
          </ul>
          <p className="s-built">
            <b>Built with</b> {study.builtWith}
          </p>
        </div>

        <div className="s-stack">
          {study.stages.map((stage, index) => {
            if (stage.type === 'flow') {
              return (
                <div className="s-flow" key={`${study.id}-flow-${index}`}>
                  <p className="s-label">{stage.label}</p>
                  <ol>
                    {stage.steps.map((step) => (
                      <li key={step.title}>
                        <b>{step.title}</b>
                        <span>{step.detail}</span>
                      </li>
                    ))}
                  </ol>
                  <p className="s-built" style={{ marginTop: '1rem' }}>
                    {stage.caption}
                  </p>
                </div>
              );
            }

            return (
              <div className="s-stage" key={`${study.id}-shot-${index}`}>
                <img
                  src={stage.src}
                  alt={stage.alt}
                  width={stage.width}
                  height={stage.height}
                />
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
