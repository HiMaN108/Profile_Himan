import type { Metadata } from "next";
import RiveLab from "./RiveLab";

export const metadata: Metadata = { title: "Rive Lab", robots: { index: false } };

export default async function Page({ searchParams }: { searchParams: Promise<{ src?: string }> }) {
  const { src } = await searchParams;
  return (
    <div className="paper min-h-dvh">
      <RiveLab initialSrc={src || "/rive/avatar-pack.riv"} />
    </div>
  );
}
