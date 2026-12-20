import type { Metadata } from "next";
import { MemoryTagPortal } from "@/components/memory/MemoryTagPortal";

export const metadata: Metadata = { title: "Your Memory Tag", referrer: "no-referrer", robots: { index: false, follow: false } };

export default async function MemoryTagPage({ params }: { params: Promise<{ tagId: string }> }) {
  const { tagId } = await params;
  return <MemoryTagPortal tagId={tagId} />;
}
