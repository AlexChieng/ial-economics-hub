import { loadBanks } from "@/lib/loadData";
import PapersClient from "@/components/PapersClient";

export default function PapersPage() {
  const banks = loadBanks();
  return <PapersClient banks={banks} />;
}
