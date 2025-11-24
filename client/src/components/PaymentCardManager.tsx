import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CreditCard, Trash2, Star, Plus } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { queryClient, apiRequest } from "@/lib/queryClient";
import type { PaymentCard } from "@shared/schema";

interface PaymentCardManagerProps {
  onAddCard?: () => void;
}

export function PaymentCardManager({ onAddCard }: PaymentCardManagerProps) {
  const { toast } = useToast();
  const [deletingCardId, setDeletingCardId] = useState<string | null>(null);

  const { data: cards, isLoading } = useQuery<PaymentCard[]>({
    queryKey: ["/api/payment/cards"],
  });

  const deleteCardMutation = useMutation({
    mutationFn: async (cardId: string) => {
      return apiRequest("DELETE", `/api/payment/cards/${cardId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/payment/cards"] });
      toast({
        title: "Card Removed",
        description: "Payment card has been removed successfully",
      });
      setDeletingCardId(null);
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to remove card",
        variant: "destructive",
      });
      setDeletingCardId(null);
    },
  });

  const setDefaultMutation = useMutation({
    mutationFn: async (cardId: string) => {
      return apiRequest("POST", `/api/payment/cards/${cardId}/default`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/payment/cards"] });
      toast({
        title: "Default Card Updated",
        description: "Your default payment card has been updated",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to set default card",
        variant: "destructive",
      });
    },
  });

  const handleDeleteCard = (cardId: string) => {
    setDeletingCardId(cardId);
    deleteCardMutation.mutate(cardId);
  };

  const handleSetDefault = (cardId: string) => {
    setDefaultMutation.mutate(cardId);
  };

  const getCardBrandIcon = (brand: string) => {
    return <CreditCard className="h-5 w-5" />;
  };

  if (isLoading) {
    return (
      <div className="space-y-3">
        {[1, 2].map((i) => (
          <Card key={i} className="p-4 animate-pulse">
            <div className="h-16 bg-muted rounded" />
          </Card>
        ))}
      </div>
    );
  }

  if (!cards || cards.length === 0) {
    return (
      <Card className="p-8 text-center">
        <CreditCard className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
        <h3 className="font-semibold mb-2">No Payment Cards</h3>
        <p className="text-sm text-muted-foreground mb-4">
          Add a payment card to make future bookings faster
        </p>
        {onAddCard && (
          <Button onClick={onAddCard} data-testid="button-add-first-card">
            <Plus className="h-4 w-4 mr-2" />
            Add Payment Card
          </Button>
        )}
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold">Saved Payment Cards</h3>
        {onAddCard && (
          <Button 
            variant="outline" 
            size="sm" 
            onClick={onAddCard}
            data-testid="button-add-card"
          >
            <Plus className="h-4 w-4 mr-2" />
            Add Card
          </Button>
        )}
      </div>

      <div className="space-y-3">
        {cards.map((card) => (
          <Card
            key={card.id}
            className={`p-4 ${card.isDefault ? "ring-2 ring-primary" : ""}`}
            data-testid={`card-${card.id}`}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3 flex-1">
                <div className="p-2 bg-primary/10 rounded-md">
                  {getCardBrandIcon(card.cardBrand)}
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <p className="font-medium capitalize">
                      {card.cardBrand}
                    </p>
                    {card.isDefault && (
                      <Badge variant="default" className="text-xs">
                        <Star className="h-3 w-3 mr-1" />
                        Default
                      </Badge>
                    )}
                  </div>
                  <p className="text-sm text-muted-foreground">
                    •••• {card.last4Digits}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Expires {card.expiryMonth}/{card.expiryYear}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {!card.isDefault && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleSetDefault(card.id)}
                    disabled={setDefaultMutation.isPending}
                    data-testid={`button-set-default-${card.id}`}
                  >
                    <Star className="h-4 w-4" />
                  </Button>
                )}
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleDeleteCard(card.id)}
                  disabled={deletingCardId === card.id}
                  data-testid={`button-delete-${card.id}`}
                >
                  <Trash2 className="h-4 w-4 text-destructive" />
                </Button>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
