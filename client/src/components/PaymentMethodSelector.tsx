import { Card } from "@/components/ui/card";
import { CreditCard, Banknote } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface PaymentMethodSelectorProps {
  selectedMethod: "cash" | "card";
  onSelect: (method: "cash" | "card") => void;
}

export function PaymentMethodSelector({
  selectedMethod,
  onSelect,
}: PaymentMethodSelectorProps) {
  return (
    <div className="space-y-3">
      <h3 className="font-semibold">Payment Method</h3>
      <div className="grid grid-cols-2 gap-3">
        <Card
          className={`p-4 cursor-pointer hover-elevate active-elevate-2 ${
            selectedMethod === "cash" ? "ring-2 ring-primary" : ""
          }`}
          onClick={() => onSelect("cash")}
          data-testid="payment-method-cash"
        >
          <div className="flex flex-col items-center text-center space-y-2">
            <Banknote className="h-8 w-8 text-primary" />
            <p className="font-medium">Cash</p>
            {selectedMethod === "cash" && (
              <Badge variant="default" className="text-xs">
                Selected
              </Badge>
            )}
          </div>
        </Card>
        <Card
          className={`p-4 cursor-pointer hover-elevate active-elevate-2 ${
            selectedMethod === "card" ? "ring-2 ring-primary" : ""
          }`}
          onClick={() => onSelect("card")}
          data-testid="payment-method-card"
        >
          <div className="flex flex-col items-center text-center space-y-2">
            <CreditCard className="h-8 w-8 text-primary" />
            <p className="font-medium">Card</p>
            {selectedMethod === "card" && (
              <Badge variant="default" className="text-xs">
                Selected
              </Badge>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}
