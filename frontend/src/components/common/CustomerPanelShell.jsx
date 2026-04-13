import React from "react";

export const CustomerPanelShell = ({
  title,
  description,
  eyebrow = "Customer Panel",
  actions,
  stats,
  children,
}) => {
  return (
    <div className="flex-1 min-h-screen bg-[var(--wd-bg)] p-5 md:p-8">
      <div className="mx-auto max-w-7xl space-y-6">
        <section className="wd-hero-banner rounded-[28px] p-6 shadow-sm">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <div className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-300">
                {eyebrow}
              </div>
              <h1 className="mt-2 text-3xl font-bold">{title}</h1>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-200">
                {description}
              </p>
            </div>

            {actions ? (
              <div className="flex flex-wrap items-center gap-3">{actions}</div>
            ) : null}
          </div>

          {stats?.length ? (
            <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
              {stats.map((stat) => (
                <SummaryCard
                  key={stat.label}
                  label={stat.label}
                  value={stat.value}
                />
              ))}
            </div>
          ) : null}
        </section>

        {children}
      </div>
    </div>
  );
};

export const CustomerSurface = ({
  title,
  description,
  actions,
  children,
  className = "",
}) => {
  return (
    <section
      className={`wd-card-lg overflow-hidden ${className}`.trim()}
    >
      {(title || description || actions) && (
        <div className="flex flex-col items-start justify-between gap-3 border-b border-slate-200 px-6 py-5 md:flex-row md:items-center">
          <div>
            {title ? (
              <h2 className="text-xl font-bold text-slate-800">{title}</h2>
            ) : null}
            {description ? (
              <p className="mt-1 text-sm text-slate-500">{description}</p>
            ) : null}
          </div>
          {actions ? <div>{actions}</div> : null}
        </div>
      )}
      {children}
    </section>
  );
};

export const CustomerMetricCard = ({ label, value, detail }) => {
  return (
    <div className="wd-card p-5">
      <p className="text-sm text-slate-500">{label}</p>
      <p className="mt-2 text-2xl font-bold text-slate-800">{value}</p>
      {detail ? <p className="mt-2 text-sm text-slate-500">{detail}</p> : null}
    </div>
  );
};

const SummaryCard = ({ label, value }) => {
  return (
    <div className="rounded-2xl bg-white/10 p-4 backdrop-blur-sm ring-1 ring-white/8">
      <div className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-300">
        {label}
      </div>
      <div className="mt-2 text-2xl font-bold text-white">{value}</div>
    </div>
  );
};

export default CustomerPanelShell;
