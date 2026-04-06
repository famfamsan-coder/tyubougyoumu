import type { Metadata } from "next";
import { Noto_Sans_JP } from "next/font/google";
import "./globals.css";
import Navigation from "@/components/layout/Navigation";
import StickyTopBar from "@/components/layout/StickyTopBar";
import StickyBottomBar from "@/components/layout/StickyBottomBar";
import { createClient } from "@/lib/supabase/server";

const notoSansJP = Noto_Sans_JP({
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "厨房管理システム",
  description: "飲食店向け業務管理Webアプリ",
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const isAuthenticated = !!user;

  return (
    <html lang="ja" className="h-full">
      <body className={`${notoSansJP.className} min-h-full bg-slate-50`}>
        {isAuthenticated ? (
          <>
            <StickyTopBar />
            <div className="flex min-h-screen">
              <Navigation />
              <main className="flex-1 pb-20 md:pb-0 overflow-x-hidden">
                {children}
              </main>
            </div>
            <StickyBottomBar />
          </>
        ) : (
          <>{children}</>
        )}
      </body>
    </html>
  );
}
