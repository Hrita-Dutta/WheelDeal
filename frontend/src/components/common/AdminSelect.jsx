import React from "react";
import { ChevronDown } from "lucide-react";

const AdminSelect = ({
  className = "",
  wrapperClassName = "",
  children,
  ...props
}) => {
  return (
    <div className={`relative ${wrapperClassName}`.trim()}>
      <select
        {...props}
        className={`w-full appearance-none rounded-xl border border-slate-300 bg-white px-4 py-3 pr-10 text-sm font-medium text-slate-700 shadow-sm outline-none transition focus:border-[#FF6D3A] focus:ring-2 focus:ring-[#FF6D3A]/10 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400 disabled:opacity-70 ${className}`.trim()}
      >
        {children}
      </select>
      <ChevronDown
        size={16}
        className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
      />
    </div>
  );
};

export default AdminSelect;
