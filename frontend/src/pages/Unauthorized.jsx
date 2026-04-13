import React from "react";
import { useNavigate } from "react-router-dom";

const Unauthorized = () => {
  const navigate = useNavigate();

  return (
    <div className="wd-auth-shell items-center justify-center px-4">
      <div className="wd-auth-panel w-full max-w-md p-10 text-center">
        <h1 className="text-6xl font-bold text-red-600 mb-4">403</h1>
        <h2 className="mb-2 text-2xl font-semibold text-[var(--wd-primary)]">
          Access Denied
        </h2>
        <p className="mb-6 text-[var(--wd-text-muted)]">
          You do not have permission to access this page.
        </p>

        <button
          onClick={() => navigate("/")}
          className="wd-btn-primary px-6 py-3 text-sm"
        >
          Go Back Home
        </button>
      </div>
    </div>
  );
};

export default Unauthorized;
