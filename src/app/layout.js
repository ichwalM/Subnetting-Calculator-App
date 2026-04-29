import "./globals.css";
import TabNav from "@/components/TabNav";

export const metadata = {
  title: "Subnetting Calculator",
  description: "Kalkulator CIDR dan VLSM berbasis web"
};

export default function RootLayout({ children }) {
  return (
    <html lang="id">
      <body>
        <main className="container">
          <header className="header">
            <h1>Subnetting Calculator</h1>
            <p>Alat kalkulasi jaringan presisi untuk CIDR dan VLSM.</p>
          </header>
          <TabNav />
          {children}
          <footer className="footer">
            <p>
              &copy; {new Date().getFullYear()} —{" "}
              <a href="https://walldev.my.id" target="_blank" rel="noopener noreferrer">
                Ichwal dev
              </a>
            </p>
          </footer>
        </main>
      </body>
    </html>
  );
}
