import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Download, Share } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

export function InstallButton() {
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [showDialog, setShowDialog] = useState(false);
  const [isIOS, setIsIOS] = useState(false);
  const [isStandalone, setIsStandalone] = useState(false);

  useEffect(() => {
    const isIOSDevice = /iPad|iPhone|iPod/.test(navigator.userAgent);
    const isInStandaloneMode = window.matchMedia('(display-mode: standalone)').matches;
    
    setIsIOS(isIOSDevice);
    setIsStandalone(isInStandaloneMode);

    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);

    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
    };
  }, []);

  const handleInstallClick = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;

      if (outcome === "accepted") {
        setDeferredPrompt(null);
      }
    } else {
      setShowDialog(true);
    }
  };

  if (isStandalone) {
    return null;
  }

  return (
    <Dialog open={showDialog} onOpenChange={setShowDialog}>
      <DialogTrigger asChild>
        <Button
          variant="default"
          size="sm"
          onClick={deferredPrompt ? handleInstallClick : undefined}
          data-testid="button-install-app"
        >
          <Download className="h-4 w-4" />
          <span className="hidden sm:inline">Install App</span>
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Install ApexRide</DialogTitle>
          <DialogDescription className="space-y-4 pt-4">
            {isIOS ? (
              <>
                <p>To install ApexRide on your iPhone or iPad:</p>
                <ol className="list-decimal list-inside space-y-2 text-sm">
                  <li>Tap the <Share className="inline h-4 w-4 mx-1" /> Share button in Safari</li>
                  <li>Scroll down and tap "Add to Home Screen"</li>
                  <li>Tap "Add" to confirm</li>
                </ol>
              </>
            ) : (
              <>
                <p>To install ApexRide on your device:</p>
                <ol className="list-decimal list-inside space-y-2 text-sm">
                  <li>Open this website in Chrome or Edge browser</li>
                  <li>Look for the install icon in the address bar</li>
                  <li>Or use your browser's menu and select "Install app"</li>
                </ol>
              </>
            )}
          </DialogDescription>
        </DialogHeader>
      </DialogContent>
    </Dialog>
  );
}
