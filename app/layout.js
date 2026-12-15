/* =====================================================================
   ROOT LAYOUT — Hotel Lazzat & Family Restaurant (Parsodi, Umred)
   Biryani · Kafsa · Saoji & Gavrani · Handi · Tandoor · Open 24 Hours
   ===================================================================== */

export const metadata = {
  title: "Hotel Lazzat & Family Restaurant | AI Review Generator",
  description:
    "Share your experience with Hotel Lazzat & Family Restaurant on Bhiwapur Rd, Chichghare Layout, Parsodi, Umred, Maharashtra — Mutton Lazzat Special Biryani, Kafsa Biryani, Gavrani Chicken & Mutton Saoji, Handi specials, Tandoor & Chinese starters, Lazzat Paneer and 1Kg Banvai (Open 24 Hours).",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          padding: 0,
          backgroundColor: "#871019",
        }}
      >
        {children}
      </body>
    </html>
  );
}
