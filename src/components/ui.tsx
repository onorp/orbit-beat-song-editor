import type { ButtonHTMLAttributes, ReactNode } from "react";

type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";

const BUTTON_VARIANTS: Record<ButtonVariant, string> = {
  primary: "bg-cyan-500 text-zinc-950 hover:bg-cyan-400 font-semibold",
  secondary:
    "bg-zinc-800 text-zinc-100 hover:bg-zinc-700 border border-zinc-700",
  ghost: "text-zinc-300 hover:bg-zinc-800 hover:text-white",
  danger:
    "bg-red-500/10 text-red-300 hover:bg-red-500/20 border border-red-500/40",
};

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: "sm" | "md";
}

export const Button = ({
  variant = "secondary",
  size = "md",
  className = "",
  type = "button",
  ...props
}: ButtonProps) => (
  <button
    type={type}
    className={`inline-flex items-center justify-center gap-1.5 rounded-md transition-colors disabled:opacity-40 disabled:pointer-events-none ${
      size === "sm" ? "h-7 px-2 text-xs" : "h-9 px-3 text-sm"
    } ${BUTTON_VARIANTS[variant]} ${className}`}
    {...props}
  />
);

export const Kbd = ({ children }: { children: ReactNode }) => (
  <kbd className="inline-flex min-w-5 h-5 items-center justify-center rounded border border-zinc-700 bg-zinc-800 px-1 font-mono text-[10px] text-zinc-300">
    {children}
  </kbd>
);

export const SectionTitle = ({
  children,
  aside,
}: {
  children: ReactNode;
  aside?: ReactNode;
}) => (
  <div className="flex items-center justify-between mb-2">
    <h2 className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
      {children}
    </h2>
    {aside}
  </div>
);

export const ToolGroup = ({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) => (
  <div className="flex items-center gap-2">
    <span className="text-xs text-zinc-500">{label}</span>
    {children}
  </div>
);

export const Divider = () => <div className="h-6 w-px bg-zinc-800" />;

export const inputClass =
  "w-full h-9 px-3 bg-zinc-950 rounded-md border border-zinc-800 text-sm text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500/40";
