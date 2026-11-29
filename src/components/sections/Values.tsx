import { Heading } from "../ui/Heading";

export function Values() {
  return (
    <section className="section values">
      <div className="shell">
        <Heading
          dark
          label="WHAT GUIDES US"
          title={
            <>
              Values expressed
              <br />
              <em>through action.</em>
            </>
          }
        />
        <div>
          {["Engineering integrity", "Precision", "Accountability", "Safety", "Progress"].map(
            (x, i) => (
              <article>
                <small>0{i + 1}</small>
                <h3>{x}</h3>
                <p>
                  Evidence, standards, sound judgement, and clear ownership guide every decision.
                </p>
              </article>
            ),
          )}
        </div>
      </div>
    </section>
  );
}
