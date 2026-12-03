import type { Metadata } from "next";
import "./globals.css";
import { CartProvider } from "@/context/CartContext";
import { WishlistProvider } from "@/context/WishlistContext";
import NavigationProgress from "@/components/NavigationProgress";

export const metadata: Metadata = {
  title: "Zlaviya Store | Premium Home Appliances & Electronics",
  description:
  "Official online store for Inverter Air Conditioners, Air Coolers, Refrigerators, 4K LED TVs, Freezers, Washing Machines, and Kitchen Appliances at Zlaviya Store.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen flex flex-col bg-[#eaede8] text-slate-900 antialiased selection:bg-blue-600 selection:text-white">
        <NavigationProgress />
        <CartProvider>
          <WishlistProvider>{children}</WishlistProvider>
        </CartProvider>
      </body>
    </html>
  );
}
