import "@fontsource/cormorant-garamond/500.css";
import "@fontsource/cormorant-garamond/600.css";
import "@fontsource/parisienne/400.css";
import "@fontsource/poppins/400.css";
import "@fontsource/poppins/500.css";
import "@fontsource/poppins/600.css";
import "@fontsource/amiri/400.css";
import "./globals.css";
import Credit from "@/components/Credit";
import Decor from "@/components/Decor";
import { COUPLE } from "@/lib/config";

export const metadata = { title: `${COUPLE} · Wedding Album`, description: "Share your photos and videos from the celebrations", robots: { index: false, follow: false } };
export const viewport = { width: "device-width", initialScale: 1, themeColor: "#10443a" };

export default function Layout({ children }) {
  return (
    <html lang="en">
      <body>
        <Decor />
        {children}
        <Credit />
      </body>
    </html>
  );
}
