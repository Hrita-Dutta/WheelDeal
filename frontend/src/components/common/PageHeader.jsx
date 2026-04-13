import React from "react";
import { useNavigate } from "react-router-dom";

const PageHeader = ({
  crumbs = [
    { label: "Home", to: "/" },
    { label: "Vehicles", to: "/vehicles" },
  ],
  current = "",
  showBack = true,
}) => {
  const nav = useNavigate();

  return (
    <div className="wd-page-header">
      <div className="mx-auto container py-3">
        <div className="flex items-center justify-between gap-3">
          {/* Breadcrumbs */}
          <div className="flex flex-wrap items-center gap-2 text-sm text-[var(--wd-text-muted)]">
            {crumbs.map((c, idx) => (
              <React.Fragment key={c.label + idx}>
                <span
                  onClick={() => c.to && nav(c.to)}
                  className={`cursor-pointer hover:text-[var(--wd-primary)] ${
                    !c.to
                      ? "cursor-default hover:text-[var(--wd-text-muted)]"
                      : ""
                  }`}
                >
                  {c.label}
                </span>
                <span>/</span>
              </React.Fragment>
            ))}

            <span className="font-medium text-[var(--wd-primary)]">
              {current || "Details"}
            </span>
          </div>

          {/* Back button */}
          {showBack && (
            <button
              type="button"
              onClick={() => nav(-1)}
              className="wd-btn-ghost inline-flex items-center gap-2 px-3 py-2 text-sm"
            >
              <span aria-hidden>←</span> Back
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default PageHeader;
