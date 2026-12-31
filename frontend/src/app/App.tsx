import { createPortal } from "react-dom";
import { AppShell } from "@/components/layout/AppShell";
import { AppRouter } from "@/app/AppRouter";
import { Toaster } from "@/components/ui/Toaster";

export function App() {
  return (
    <>
      <AppShell>{(location) => <AppRouter location={location} />}</AppShell>
      {createPortal(<Toaster />, document.body)}
    </>
  );
}
