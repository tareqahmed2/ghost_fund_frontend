import ThemeNavbar from "./components/ThemeNavbar";
import "./globals.css";

export const metadata = {
  title: "Ghost Fund",
  description: "WhatsApp Fund Tracker",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" data-theme="corporate" id="theme-root">
      <ThemeNavbar></ThemeNavbar>
      <body>{children}</body>
    </html>
  );
}
