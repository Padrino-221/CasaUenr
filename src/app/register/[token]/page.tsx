import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { validateRegistrationToken } from "@/app/admin/members/actions";
import RegisterForm from "./RegisterForm";

export const metadata: Metadata = {
  title: "Register — CASA UENR",
  description: "Register as a member of CASA UENR",
};

export default async function RegisterPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  const result = await validateRegistrationToken(token);

  if (!result.valid) {
    notFound();
  }

  return (
    <main className="min-h-screen flex items-center justify-center px-4 py-12 bg-[#F4F7FC]">
      <div className="w-full max-w-lg">
        <RegisterForm token={token} churchName={result.churchName!} />
      </div>
    </main>
  );
}
