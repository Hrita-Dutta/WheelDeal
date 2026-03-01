import React from "react";

const FullPageLoading = ({ text = "Loading..." }) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-50">
      <div className="flex flex-col items-center gap-4">
        {/* Spinner */}
        <div className="w-14 h-14 animate-spin rounded-full border-4 border-slate-200 border-t-[#FF6D3A]" />

        {/* Text */}
        {text && <p className="text-sm font-semibold text-slate-600">{text}</p>}
      </div>
    </div>
  );
};

export default FullPageLoading;
