import type { ReactNode } from "react";

export function Heading({
  label,
  title,
  copy,
  dark = false,
}: {
  label: string;
  title: ReactNode;
  copy?: string;
  dark?: boolean;
}) {
  return (
    <div className={"heading " + (dark ? "dark" : "")}>
      <div>
        <small>{label}</small>
        <h2>{title}</h2>
      </div>
      {copy && <p>{copy}</p>}
    </div>
  );
}
