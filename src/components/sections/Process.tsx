import { Heading } from "../ui/Heading";

export function Process() {
  const a = [
    ["Understand", "Technical requirement capture and assessment."],
    ["Engineer", "Inspection, diagnostics, and engineering planning."],
    ["Execute", "Precision manufacturing, repair, or refurbishment."],
    ["Validate", "Quality inspection, testing, and verification."],
    ["Deliver", "Commissioning and lifecycle assistance."],
  ];
  return (
    <section className="section shell">
      <Heading
        label="OUR ENGINEERING APPROACH"
        title={
          <>
            Rigor at every step.
            <br />
            <em>Confidence at handover.</em>
          </>
        }
      />
      <div className="process">
        {a.map((x, i) => (
          <article>
            <small>0{i + 1}</small>
            <i />
            <h3>{x[0]}</h3>
            <p>{x[1]}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
