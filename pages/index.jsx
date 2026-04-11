import dynamic from "next/dynamic";
import Head from "next/head";

const Universe = dynamic(() => import("../components/Universe"), {
  ssr: false,
  loading: () => (
    <div style={{
      minHeight: "100vh",
      background: "linear-gradient(180deg, #6a7a8a 0%, #a89070 18%, #d8a050 35%, #e89838 50%, #e08030 70%, #d07028 100%)",
      display: "flex", alignItems: "center", justifyContent: "center",
      color: "rgba(255,255,255,0.3)", fontFamily: "Georgia, serif", fontSize: 14, fontStyle: "italic",
    }}>loading universe...</div>
  ),
});

export default function Page() {
  return (
    <>
      <Head>
        <title>my universe</title>
        <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no" />
        <meta name="theme-color" content="#d45820" />
        <link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;0,600;1,300;1,400&display=swap" rel="stylesheet" />
      </Head>
      <Universe />
    </>
  );
}
