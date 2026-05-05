import type { Metadata } from "next";
import Link from "next/link";
import QueryProvider from "./providers/query-provider";
import { SocketProvider } from "./providers/socket-provider";
import "./globals.css";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

export const metadata: Metadata = {
  title: "Pokédex",
  description: "Browse Pokémon and manage your favorites",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="h-full">
      <body className="bg-bg h-full overflow-hidden flex flex-col">
        <header className="bg-navbar border-b border-navbar-border px-6 py-4">
          <div className="max-w-6xl mx-auto px-4 py-3 flex items-center gap-4">
            <div className="flex items-center gap-1.5">
              <div className="w-5 h-5 rounded-full bg-sky-300 border-2 border-white shadow-inner" />
              <div className="w-3 h-3 rounded-full bg-red-300 border border-white" />
              <div className="w-3 h-3 rounded-full bg-yellow-400 border border-white" />
              <div className="w-3 h-3 rounded-full bg-green-400 border border-white" />
            </div>

            <Link
              href="/"
              className="text-white text-xl font-bold tracking-widest uppercase hover:opacity-90 transition-opacity"
            >
              Pokédex
            </Link>

            <nav className="ml-auto flex items-center gap-6">
              <Link
                href="/favorites"
                className="text-white/80 hover:text-white text-sm font-medium flex items-center gap-1.5 transition-colors"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  className="w-4 h-4 text-star-active"
                >
                  <path
                    fillRule="evenodd"
                    d="M10.788 3.21c.448-1.077 1.976-1.077 2.424 0l2.082 5.006 5.404.434c1.164.093 1.636 1.545.749 2.305l-4.117 3.527 1.257 5.273c.271 1.136-.964 2.033-1.96 1.425L12 18.354 7.373 21.18c-.996.608-2.231-.29-1.96-1.425l1.257-5.273-4.117-3.527c-.887-.76-.415-2.212.749-2.305l5.404-.434 2.082-5.005Z"
                    clipRule="evenodd"
                  />
                </svg>
                Favorites
              </Link>
            </nav>
          </div>
        </header>

        <QueryProvider>
          <SocketProvider>{children}</SocketProvider>
          <ToastContainer theme="dark" position="bottom-right" />
        </QueryProvider>
      </body>
    </html>
  );
}
