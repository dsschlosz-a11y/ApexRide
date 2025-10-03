import { PaymentMethodSelector } from "../PaymentMethodSelector";
import { useState } from "react";

export default function PaymentMethodSelectorExample() {
  const [method, setMethod] = useState<"cash" | "card">("cash");

  return (
    <div className="p-4 max-w-md">
      <PaymentMethodSelector selectedMethod={method} onSelect={setMethod} />
    </div>
  );
}
