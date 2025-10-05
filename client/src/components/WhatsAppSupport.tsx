import { MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

export function WhatsAppSupport() {
  const whatsappNumber = "27787301746";
  const whatsappUrl = `https://wa.me/${whatsappNumber}`;

  const handleClick = () => {
    window.open(whatsappUrl, "_blank", "noopener,noreferrer");
  };

  return (
    <div className="fixed top-20 right-4 z-[9999]">
      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            size="icon"
            className="h-14 w-14 rounded-full shadow-lg bg-[#25D366] hover:bg-[#20BA5A] border-0"
            onClick={handleClick}
            data-testid="button-whatsapp-support"
            aria-label="Contact support on WhatsApp"
          >
            <MessageCircle className="h-7 w-7 text-white" />
          </Button>
        </TooltipTrigger>
        <TooltipContent side="left" className="mb-2">
          <p>Chat with us on WhatsApp</p>
        </TooltipContent>
      </Tooltip>
    </div>
  );
}
