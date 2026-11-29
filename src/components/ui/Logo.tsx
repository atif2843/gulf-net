import { go } from "../../utils/navigation";

export function Logo({ light = false }: { light?: boolean }) {
  return (
    <button className={"logo " + (light ? "light" : "")} onClick={() => go("home")}>
      <i>
        <b />
        <b />
        <b />
      </i>
      <span>
        <strong>TESGL</strong>
        <small>TURBO ENGINEERING</small>
      </span>
    </button>
  );
}
