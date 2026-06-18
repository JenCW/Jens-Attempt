import { Nav } from "@/components/nav/Nav";
import { Footer } from "@/components/footer/Footer";

export function PageShell({ children }: { children: React.ReactNode }) {
  return (
    <div
      className="flex min-h-screen flex-col"
      style={{ background: "var(--bg-primary)" }}
    >
      <Nav />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}
