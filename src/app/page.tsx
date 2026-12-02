import type { Metadata } from "next";
import { ReactHomePage } from "@/features/home/react-home-page";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

export default function HomePage() {
  return <ReactHomePage />;
}
