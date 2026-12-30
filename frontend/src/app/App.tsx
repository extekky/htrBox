import { Router } from "wouter";
import { pageTransition } from "./pageTransition";
import { AppShell } from "@/components/layout/AppShell";
import { createPortal } from "react-dom";
import { AppRouter } from "@/app/AppRouter";
import { Toaster } from "@/components/ui/Toaster";

export function App() {
  return (
    <Router aroundNav={pageTransition}>
      <AppShell>
        <AppRouter />
      </AppShell>
      {createPortal(<Toaster />, document.body)}
    </Router>
  );
}
