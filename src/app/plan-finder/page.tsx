import type { Metadata } from "next";
import { servedStates } from "@/config/firm";
import PlanFinder from "./PlanFinder";

export const metadata: Metadata = {
  alternates: { canonical: "/plan-finder" },
  title: "Plan finder | See what people in your situation discuss with an attorney",
};

export default function PlanFinderPage() {
  return (
    <div className="plan-finder">
      <PlanFinder servedStates={servedStates()} />
    </div>
  );
}
