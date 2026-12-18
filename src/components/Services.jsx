import { services } from "../content";
export default function Services({ onSelect }) {
  return (
    <section id="services" className="wrap block">
      <div className="eyebrow">Capabilities</div>
      <h2>What we build</h2>
      <div id="cards">
        {services.map((service) => {
          const [title, desc, path] = service;
          return (
            <button
              key={title}
              className="card"
              onClick={() => onSelect(service)}
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.65"
                strokeLinejoin="round"
                strokeLinecap="round"
              >
                <path d={path} />
              </svg>
              <b aria-hidden="true">+</b>
              <h3>{title}</h3>
              <p>{desc}</p>
            </button>
          );
        })}
      </div>
    </section>
  );
}
