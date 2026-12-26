import { AppShell } from "@/components/layout/AppShell";
import { createPortal } from "react-dom";
import { AppRouter } from "@/app/AppRouter";
import { Toaster } from "@/components/ui/Toaster";

export function App() {
  return (
    <>
      <AppShell>
        <AppRouter />
      </AppShell>
      {createPortal(<Toaster />, document.body)}
    </>
  );
}
