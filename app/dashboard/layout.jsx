import { Suspense } from "react";
import AppShell from "../../src/components/AppShell";

export default function DashboardLayout({ children }) {
  return (
    <Suspense fallback={null}>
      <AppShell>
        <div className="apx-page">{children}</div>
      </AppShell>
    </Suspense>
  );
}
