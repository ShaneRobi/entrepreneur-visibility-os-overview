import { Link, NavLink, Outlet } from "react-router-dom";
import clsx from "clsx";
import { usePlatform } from "../context/platform-context";

export function ShellLayout() {
  const { data } = usePlatform();
  const nav = [
    ["/", "Agent Workspace"],
    ["/home", "Home Dashboard"],
    ["/workflow-builder", "Workflow Builder"],
    ["/thought-vault", "Thought Vault"],
    ["/content-opportunities", "Content Opportunities"],
    ["/draft-studio", "Draft Studio"],
    ["/media-library", "Media Library"],
    ["/publishing-center", "Publishing Center"],
    ["/accountability-center", "Accountability Center"],
    ["/analytics", "Analytics"],
    ["/integrations", "Integrations"],
  ] as const;

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[280px_1fr]">
      <aside className="border-b border-white/10 bg-slate-950/70 p-5 lg:border-r lg:border-b-0">
        <Link to="/" className="block">
          <p className="kicker">Entrepreneur Visibility OS</p>
          <h1 className="mt-1 text-xl font-extrabold text-white">Founder Mission Control</h1>
          <p className="mt-2 text-sm text-slate-300">Agent orchestration for authentic visibility and accountability.</p>
        </Link>
        <nav className="mt-6 grid gap-1">
          {nav.map(([to, label]) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                clsx(
                  "rounded-xl px-3 py-2 text-sm transition",
                  isActive ? "bg-sky-500/20 text-sky-200" : "text-slate-300 hover:bg-white/5 hover:text-white"
                )
              }
            >
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="panel mt-6 p-4 text-sm">
          <p className="font-semibold text-white">Workspace</p>
          <p className="mt-1 text-slate-300">{data.workspaceConnected ? "Connected" : "Not connected"}</p>
          <p className="mt-2 text-slate-300">Telegram: {data.telegramConnected ? "Connected" : "Not connected"}</p>
        </div>
      </aside>
      <main className="p-4 md:p-8">
        <Outlet />
      </main>
    </div>
  );
}

export function PageHeader({ title, description, action }: { title: string; description: string; action?: React.ReactNode }) {
  return (
    <header className="mb-6 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
      <div>
        <p className="kicker">Mission Control</p>
        <h2 className="mt-1 text-2xl font-bold text-white md:text-3xl">{title}</h2>
        <p className="mt-2 text-sm text-slate-300 md:text-base">{description}</p>
      </div>
      {action}
    </header>
  );
}

export function StatePanel({ title, description, cta }: { title: string; description: string; cta?: React.ReactNode }) {
  return (
    <div className="panel animate-fade-in p-8 text-center">
      <h3 className="text-lg font-semibold text-white">{title}</h3>
      <p className="mx-auto mt-2 max-w-xl text-slate-300">{description}</p>
      {cta && <div className="mt-5">{cta}</div>}
    </div>
  );
}

export function StatusChip({ label }: { label: string }) {
  const color =
    label === "connected"
      ? "bg-emerald-500/20 text-emerald-200"
      : label === "disabled"
      ? "bg-rose-500/20 text-rose-200"
      : "bg-amber-500/20 text-amber-200";
  return <span className={clsx("rounded-full px-3 py-1 text-xs font-semibold capitalize", color)}>{label.replaceAll("_", " ")}</span>;
}

export function ActionButton(props: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      {...props}
      className={clsx(
        "rounded-xl border border-white/20 bg-white/10 px-3 py-2 text-sm font-medium text-white transition hover:bg-white/20 disabled:cursor-not-allowed disabled:opacity-40",
        props.className
      )}
    />
  );
}
