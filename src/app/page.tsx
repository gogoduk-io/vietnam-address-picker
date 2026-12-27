import { AddressPickerWorkspace } from "@/components/address-picker-workspace";
import { isLiveMode } from "@/lib/gogoduk";

export const dynamic = "force-dynamic";

export default function HomePage() {
  return <AddressPickerWorkspace initialMode={isLiveMode() ? "live" : "demo"} />;
}
