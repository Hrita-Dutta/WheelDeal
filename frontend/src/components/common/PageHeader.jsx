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
    <div className="bg-white">
      <div className="mx-auto container py-3">
        <div className="flex items-center justify-between gap-3">
          {/* Breadcrumbs */}
          <div className="flex flex-wrap items-center gap-2 text-sm text-slate-500">
            {crumbs.map((c, idx) => (
              <React.Fragment key={c.label + idx}>
                <span
                  onClick={() => c.to && nav(c.to)}
                  className={`cursor-pointer hover:text-slate-700 ${
                    !c.to ? "cursor-default hover:text-slate-500" : ""
                  }`}
                >
                  {c.label}
                </span>
                <span>/</span>
              </React.Fragment>
            ))}

            <span className="text-slate-700 font-medium">
              {current || "Details"}
            </span>
          </div>

          {/* Back button */}
          {showBack && (
            <button
              type="button"
              onClick={() => nav(-1)}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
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
