import React from "react";

const PageHeader = () => {
  return (
    <>
      <div className=" bg-white">
        <div className="mx-auto container  py-3">
          <div className="flex items-center justify-between gap-3">
            <button
              type="button"
              className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              <span aria-hidden>←</span> Back
            </button>

            <div className="flex flex-wrap items-center gap-2 text-sm text-slate-500">
              <span className="hover:text-slate-700 cursor-pointer">Home</span>
              <span>/</span>
              <span className="hover:text-slate-700 cursor-pointer">
                Vehicles
              </span>
              <span>/</span>
              <span className="text-slate-700 font-medium">
                Toyota Land Cruiser Prado
              </span>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default PageHeader;
