import { redirect } from "next/navigation";
import { getAdminUser } from "../../../lib/auth";
import AdminNav from "../../../components/AdminNav";

export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await getAdminUser();
  if (!user) redirect("/admin/login?next=/admin");

  return (
    <main className="shell">
      <AdminNav email={user.email} />
      {children}
    </main>
  );
}

