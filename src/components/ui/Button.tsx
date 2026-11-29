import type { ReactNode } from "react";
import { Icon } from "./Icon";

export function Button({
  children,
  kind = "",
  onClick,
  type = "button",
}: {
  children: ReactNode;
  kind?: string;
  onClick?: () => void;
  type?: "button" | "submit";
}) {
  return (
    <button type={type} onClick={onClick} className={"btn " + kind}>
      {children}
      <Icon />
    </button>
  );
}
