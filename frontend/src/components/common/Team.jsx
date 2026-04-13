import React from "react";

const Team = () => {
  return (
    <section className="px-4 py-16">
      <div className="mx-auto w-full px-6 lg:w-295">
        <div className="mx-auto max-w-3xl text-center">
          <h2 className="text-4xl font-bold text-[#1E3A5F]">Meet the Developer</h2>
          <p className="mx-auto mt-4 max-w-2xl text-sm leading-7 text-slate-600">
            WheelDeal was designed and built as a full-stack academic project with
            a focus on practical rental workflows, clear user roles, and a modern
            digital experience for vehicle owners and customers in Nepal.
          </p>
        </div>

        <div className="mt-12 flex justify-center">
          <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm">
            <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-[linear-gradient(135deg,#1E3A5F_0%,#355b86_70%,#FF6D3A_100%)] text-3xl font-bold text-white shadow-md">
              HD
            </div>

            <h3 className="mt-6 text-2xl font-bold text-[#1E3A5F]">Hrita Dutta</h3>
            <p className="mt-1 text-sm font-semibold tracking-[0.12em] text-[#FF6D3A] uppercase">
              Full-Stack Developer
            </p>
            <p className="mt-2 text-sm text-slate-500">3rd Year Student</p>

            <div className="mx-auto mt-5 h-1 w-12 rounded-full bg-[#FF6D3A]" />

            <p className="mt-5 text-sm leading-7 text-slate-600">
              Focused on building a reliable vehicle rental platform that brings
              together listing management, booking workflows, payments, and
              role-based dashboards in one complete system.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Team;
