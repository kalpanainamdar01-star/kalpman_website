import { ResetPassword } from "@/components/account/PasswordPages";

export const metadata = { title: "Reset password | Kalpaman Fashion", robots: { index: false } };
export const dynamic = "force-dynamic";

export default function ResetPasswordPage({ searchParams }) {
  const token = typeof searchParams.token === "string" ? searchParams.token.slice(0, 2000) : "";
  return <ResetPassword token={token} />;
}
