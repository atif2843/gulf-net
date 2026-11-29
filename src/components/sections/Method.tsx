import { Heading } from "../ui/Heading";

export function Method() {
  return (
    <section className="section shell">
      <Heading
        label="WORK METHODOLOGY"
        title={
          <>
            Traceable from assessment
            <br />
            <em>to final release.</em>
          </>
        }
      />
      <div className="method">
        {[
          "Receive & document",
          "Inspect & diagnose",
          "Engineer the scope",
          "Execute & control",
          "Verify & release",
        ].map((x, i) => (
          <article>
            <small>0{i + 1}</small>
            <h3>{x}</h3>
            <p>
              Qualified teams follow documented controls, acceptance criteria, and technical hold
              points.
            </p>
          </article>
        ))}
      </div>
    </section>
  );
}
