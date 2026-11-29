export function Editorial({ about = false }: { about?: boolean }) {
  return (
    <section className="section shell editorial">
      <section>
        <small className="label">{about ? "OUR COMPANY" : "SERVICE OVERVIEW"}</small>
        <h2>
          {about ? "Practical engineering." : "Restore performance."}
          <br />
          <em>{about ? "Global ambition." : "Extend asset value."}</em>
        </h2>
      </section>
      <section>
        <b>
          TESGL delivers integrated services for rotating equipment and critical industrial
          machinery—from inspection and diagnosis to manufacture, restoration, installation, and
          lifecycle support.
        </b>
        <p>
          We combine engineering judgement, controlled processes, advanced manufacturing, and
          responsive field capability. The result is one accountable technical partner for complex
          requirements across Europe, the Middle East, Asia, and Africa.
        </p>
      </section>
    </section>
  );
}
