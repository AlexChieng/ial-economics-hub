import { loadUnits } from "@/lib/loadData";
import BookletClient from "@/components/BookletClient";

export default function BookletPage() {
  const units = loadUnits();
  return <BookletClient units={units} />;
}
