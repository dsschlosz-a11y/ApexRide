import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/ThemeToggle";
import { InstallButton } from "@/components/InstallButton";
import { Link } from "wouter";
import heroImg from "@assets/generated_images/Cape_Town_ride-hailing_hero_d7bb8604.png";
import { Menu, Phone } from "lucide-react";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-background">
      <header className="border-b sticky top-0 bg-background z-50">
        <div className="container mx-auto px-4 py-3 flex items-center justify-between">
          <h1 className="text-xl md:text-2xl font-bold">ApexRide</h1>
          
          <div className="hidden md:flex items-center gap-3">
            <InstallButton />
            <ThemeToggle />
            <Link href="/rider">
              <Button variant="outline" size="sm" data-testid="link-rider">
                Rider App
              </Button>
            </Link>
            <Link href="/driver">
              <Button variant="outline" size="sm" data-testid="link-driver">
                Driver App
              </Button>
            </Link>
            <Link href="/admin">
              <Button size="sm" data-testid="link-admin">Admin Panel</Button>
            </Link>
          </div>

          <div className="flex md:hidden items-center gap-2">
            <InstallButton />
            <ThemeToggle />
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="outline" size="icon" data-testid="button-mobile-menu">
                  <Menu className="h-5 w-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-64">
                <div className="flex flex-col gap-4 mt-8">
                  <Button 
                    variant="destructive" 
                    className="w-full gap-2" 
                    data-testid="button-sos"
                    asChild
                  >
                    <a href="tel:0214807700">
                      <Phone className="h-4 w-4" />
                      SOS: 021 480 7700
                    </a>
                  </Button>
                  
                  <div className="border-t pt-4 space-y-4">
                    <Link href="/rider">
                      <Button variant="outline" className="w-full" data-testid="link-rider-mobile">
                        Rider App
                      </Button>
                    </Link>
                    <Link href="/driver">
                      <Button variant="outline" className="w-full" data-testid="link-driver-mobile">
                        Driver App
                      </Button>
                    </Link>
                    <Link href="/admin">
                      <Button className="w-full" data-testid="link-admin-mobile">Admin Panel</Button>
                    </Link>
                  </div>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </header>

      <section className="relative h-[400px] md:h-[600px] flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0">
          <img
            src={heroImg}
            alt="South Africa"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-black/70 to-black/40" />
        </div>
        <div className="relative z-10 container mx-auto px-4 text-center text-white space-y-4 md:space-y-6">
          <h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold leading-tight">
            Premium E-Hailing in South Africa
          </h2>
          <p className="text-base sm:text-lg md:text-xl lg:text-2xl max-w-2xl mx-auto px-4">
            Safe, reliable, and affordable rides across South Africa
          </p>
          <div className="flex gap-3 md:gap-4 justify-center flex-wrap px-4">
            <Link href="/rider">
              <Button size="lg" variant="default" data-testid="button-get-started">
                Book Ride
              </Button>
            </Link>
            <Link href="/driver">
              <Button
                size="lg"
                variant="outline"
                className="bg-background/10 backdrop-blur-sm border-white/30 text-white hover:bg-background/20"
                data-testid="button-become-driver"
              >
                Become a Driver
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
