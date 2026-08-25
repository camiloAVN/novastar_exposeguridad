import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { DashboardSidebar } from "@/components/dashboard/sidebar";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();

  // Doble candado: el middleware ya protege /dashboard, esto cubre el caso
  // de que el matcher cambie o falle.
  if (!session?.user) redirect("/login");

  return (
    <div className="flex min-h-screen bg-night-950">
      <DashboardSidebar
        user={{
          name: session.user.name ?? "Administrador",
          email: session.user.email ?? "",
          role: session.user.role ?? "ADMIN",
        }}
      />
      <div className="flex-1 lg:pl-64">{children}</div>
    </div>
  );
}
