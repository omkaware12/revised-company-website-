import { useState } from "react";
import { industries } from "../content";
const examples = [
  [
    "Production board",
    "Batches released",
    "Release batch",
    "Released",
    ["Mixing · B-204", "Filling · B-205", "Packing · B-206"],
  ],
  [
    "Clinic schedule",
    "Visits confirmed",
    "Confirm visit",
    "Confirmed",
    ["09:30 · Consultation", "10:15 · Follow-up", "11:00 · Consultation"],
  ],
  [
    "Order fulfilment",
    "Orders packed",
    "Pack order",
    "Packed",
    [
      "Order #1042 · Store pickup",
      "Order #1043 · Delivery",
      "Order #1044 · Delivery",
    ],
  ],
  [
    "Course dashboard",
    "Assignments reviewed",
    "Review work",
    "Reviewed",
    [
      "Module A · Design brief",
      "Module B · Prototype",
      "Module C · Final report",
    ],
  ],
];
export default function Industries({ contact }) {
  const [selected, select] = useState(0),
    [done, setDone] = useState({});
  const [, title, description] = industries[selected];
  const [name, metric, action, status, rows] = examples[selected],
    checked = done[selected] || [],
    count = checked.length;
  function toggle(i) {
    setDone({
      ...done,
      [selected]: checked.includes(i)
        ? checked.filter((n) => n !== i)
        : [...checked, i],
    });
  }
  return (
    <section id="industries">
      <div className="wrap block">
        <div className="eyebrow">Interactive industry demos</div>
        <h2>Try a workflow in your industry</h2>
        <div className="tabs" role="group" aria-label="Industry examples">
          {industries.map(([label], i) => (
            <button
              key={label}
              aria-pressed={selected === i}
              onClick={() => select(i)}
            >
              {label}
            </button>
          ))}
        </div>
        <article className="demo" key={selected}>
          <div>
            <h3>{title}</h3>
            <p>{description}</p>
            <button
              className="primary"
              onClick={() => contact(industries[selected][0])}
            >
              Plan a similar project
            </button>
          </div>
          <div className="console">
            <div className="consoleHead">
              <strong>{name}</strong>
              <small>Sample data</small>
            </div>
            <div className="metric" aria-live="polite">
              {metric}{" "}
              <b>
                {count} of {rows.length}
              </b>
            </div>
            <progress value={count} max={rows.length} aria-label={metric} />
            {rows.map((row, i) => (
              <div className="task" key={row}>
                <span>{row}</span>
                <button
                  aria-pressed={checked.includes(i)}
                  aria-label={action + " — " + row}
                  onClick={() => toggle(i)}
                >
                  {checked.includes(i) ? "✓ " + status : action}
                </button>
              </div>
            ))}
            <button
              className="reset"
              disabled={!count}
              onClick={() => setDone({ ...done, [selected]: [] })}
            >
              Reset demo
            </button>
          </div>
        </article>
      </div>
    </section>
  );
}
