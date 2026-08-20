"use client";

import { useState } from "react";
import { submitMemberRegistration } from "@/app/admin/members/actions";
import { CheckCircle, SpinnerGap } from "@phosphor-icons/react";
import CustomDropdown from "@/components/ui/CustomDropdown";

export default function RegisterForm({
  token,
  churchName,
}: {
  token: string;
  churchName: string;
}) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [studentId, setStudentId] = useState("");
  const [department, setDepartment] = useState("");
  const [levelYear, setLevelYear] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const result = await submitMemberRegistration(token, {
        name,
        email: email || undefined,
        phone: phone || undefined,
        studentId: studentId || undefined,
        department: department || undefined,
        levelYear: levelYear || undefined,
      });

      if (!result.success) {
        setError(result.error || "Something went wrong");
        setLoading(false);
        return;
      }

      setSuccess(true);
    } catch {
      setError("Something went wrong. Please try again.");
      setLoading(false);
    }
  }

  if (success) {
    return (
      <div className="card-premium p-8 sm:p-10 text-center">
        <div className="w-16 h-16 rounded-full bg-emerald-100 flex items-center justify-center mx-auto mb-5">
          <CheckCircle size={32} weight="fill" className="text-emerald-500" />
        </div>
        <h1 className="text-2xl font-black text-[#0F172A] tracking-tight mb-2">
          Welcome to CASA!
        </h1>
        <p className="text-sm font-semibold text-[#475569] leading-relaxed">
          You have been successfully registered as a member of{" "}
          <span className="font-black text-[#0F172A]">{churchName}</span>.
          We look forward to seeing you!
        </p>
      </div>
    );
  }

  return (
    <div className="card-premium p-8 sm:p-10">
      <div className="text-center mb-8">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/logo.png"
          alt="CASA UENR"
          className="w-14 h-14 rounded-[18px] object-cover mx-auto mb-4 border border-[#E2E8F0] bg-white"
        />
        <span className="premium-badge-glass">Member Registration</span>
        <h1 className="title-rich !text-2xl mt-2">Join {churchName}</h1>
        <p className="subtitle-rich !text-sm !mt-2">
          Fill in your details to become a registered member.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="rounded-[var(--radius-lg)] border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-600">
            {error}
          </div>
        )}

        <div>
          <label className="block text-xs font-black uppercase tracking-widest text-[#475569] mb-1.5">
            Full Name *
          </label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. John Mensah"
            className="w-full rounded-[var(--radius-md)] border border-[#E2E8F0] bg-white px-4 py-3 text-sm font-semibold text-[#0F172A] placeholder:text-[#94A3B8] outline-none transition focus:border-[#1E67FC] focus:ring-4 focus:ring-[#1E67FC]/10"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-black uppercase tracking-widest text-[#475569] mb-1.5">
              Email
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="john@example.com"
              className="w-full rounded-[var(--radius-md)] border border-[#E2E8F0] bg-white px-4 py-3 text-sm font-semibold text-[#0F172A] placeholder:text-[#94A3B8] outline-none transition focus:border-[#1E67FC] focus:ring-4 focus:ring-[#1E67FC]/10"
            />
          </div>
          <div>
            <label className="block text-xs font-black uppercase tracking-widest text-[#475569] mb-1.5">
              Phone
            </label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+233 24 000 0000"
              className="w-full rounded-[var(--radius-md)] border border-[#E2E8F0] bg-white px-4 py-3 text-sm font-semibold text-[#0F172A] placeholder:text-[#94A3B8] outline-none transition focus:border-[#1E67FC] focus:ring-4 focus:ring-[#1E67FC]/10"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-black uppercase tracking-widest text-[#475569] mb-1.5">
              Student ID
            </label>
            <input
              type="text"
              value={studentId}
              onChange={(e) => setStudentId(e.target.value)}
              placeholder="e.g. UEB3227523"
              className="w-full rounded-[var(--radius-md)] border border-[#E2E8F0] bg-white px-4 py-3 text-sm font-semibold text-[#0F172A] placeholder:text-[#94A3B8] outline-none transition focus:border-[#1E67FC] focus:ring-4 focus:ring-[#1E67FC]/10"
            />
          </div>
          <div>
            <label className="block text-xs font-black uppercase tracking-widest text-[#475569] mb-1.5">
              Department
            </label>
            <input
              type="text"
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              placeholder="e.g. Computer Science"
              className="w-full rounded-[var(--radius-md)] border border-[#E2E8F0] bg-white px-4 py-3 text-sm font-semibold text-[#0F172A] placeholder:text-[#94A3B8] outline-none transition focus:border-[#1E67FC] focus:ring-4 focus:ring-[#1E67FC]/10"
            />
          </div>
        </div>

        <CustomDropdown
          label="Level / Year"
          value={levelYear}
          onChange={setLevelYear}
          options={[
            { label: "Select Level", value: "" },
            { label: "Level 100", value: "100" },
            { label: "Level 200", value: "200" },
            { label: "Level 300", value: "300" },
            { label: "Level 400", value: "400" },
          ]}
        />

        <button
          type="submit"
          disabled={loading}
          className="w-full h-12 bg-[#1E67FC] hover:bg-[#0F53D6] text-white rounded-[var(--radius-lg)] font-black text-sm uppercase tracking-widest border border-[#0F53D6] transition-all disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          {loading ? (
            <SpinnerGap size={18} weight="bold" className="animate-spin" />
          ) : (
            <CheckCircle size={18} weight="bold" />
          )}
          <span>{loading ? "Registering…" : "Register"}</span>
        </button>
      </form>

      <p className="text-center text-[10px] font-bold text-[#94A3B8] mt-5 uppercase tracking-widest">
        CASA UENR — Christ Apostolic Students &amp; Associates
      </p>
    </div>
  );
}
