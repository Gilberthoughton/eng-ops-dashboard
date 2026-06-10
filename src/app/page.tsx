import { DashboardView } from "@/components/DashboardView";
import { Header } from "@/components/layout/Header";
import { Sidebar } from "@/components/layout/Sidebar";

export default function DashboardPage() {
  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <Header />
        <main className="flex-1 overflow-y-auto p-5 lg:p-6">
          <DashboardView />
        </main>
      </div>
    </div>
  );
}
