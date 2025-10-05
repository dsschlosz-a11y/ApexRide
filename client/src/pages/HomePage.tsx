import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Link } from "wouter";
import heroImg from "@assets/generated_images/Cape_Town_ride-hailing_hero_d7bb8604.png";
import { Car, Shield, DollarSign, MapPin, Clock, Star, Menu } from "lucide-react";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-background">
      <header className="border-b sticky top-0 bg-background z-50">
        <div className="container mx-auto px-4 py-3 flex items-center justify-between">
          <h1 className="text-xl md:text-2xl font-bold">ApexRide</h1>
          
          <div className="hidden md:flex items-center gap-3">
            <ThemeToggle />
            <Link href="/login">
              <Button variant="outline" size="sm" data-testid="link-login">
                Login
              </Button>
            </Link>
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
            <ThemeToggle />
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="outline" size="icon" data-testid="button-mobile-menu">
                  <Menu className="h-5 w-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-64">
                <div className="flex flex-col gap-4 mt-8">
                  <Link href="/login">
                    <Button variant="outline" className="w-full" data-testid="link-login-mobile">
                      Login
                    </Button>
                  </Link>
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
                Get Started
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

      <section className="container mx-auto px-4 py-20">
        <h2 className="text-3xl font-bold text-center mb-12">Why Choose ApexRide?</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <Card className="p-6 space-y-4">
            <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
              <Shield className="h-6 w-6 text-primary" />
            </div>
            <h3 className="text-xl font-semibold">Safe & Secure</h3>
            <p className="text-muted-foreground">
              All drivers are verified and background-checked for your safety
            </p>
          </Card>
          <Card className="p-6 space-y-4">
            <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
              <DollarSign className="h-6 w-6 text-primary" />
            </div>
            <h3 className="text-xl font-semibold">Transparent Pricing</h3>
            <p className="text-muted-foreground">
              Know your fare upfront with no hidden charges
            </p>
          </Card>
          <Card className="p-6 space-y-4">
            <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
              <Clock className="h-6 w-6 text-primary" />
            </div>
            <h3 className="text-xl font-semibold">Available 24/7</h3>
            <p className="text-muted-foreground">
              Rides whenever you need them, day or night
            </p>
          </Card>
        </div>
      </section>

      <section className="bg-muted py-20">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-12">Our Service Areas</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
            {[
              { name: "Johannesburg", embed: "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d228765.39720255426!2d27.852382!3d-26.195246!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x1e950c68f0406a51%3A0x238ac9d9b1d34041!2sJohannesburg%2C%20South%20Africa!5e0!3m2!1sen!2s!4v1733414921234!5m2!1sen!2s" },
              { name: "Pretoria", embed: "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d115324.66685655!2d28.188084!3d-25.746111!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x1e9560dfa5522d95%3A0x6f4fb58da6617b5e!2sPretoria%2C%20South%20Africa!5e0!3m2!1sen!2s!4v1733414921234!5m2!1sen!2s" },
              { name: "Durban", embed: "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d109874.55643392982!2d30.959465!3d-29.858679!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x1ef7a423ad5de2ef%3A0x3e0b2fdd4c7a4e5!2sDurban%2C%20South%20Africa!5e0!3m2!1sen!2s!4v1733414921234!5m2!1sen!2s" },
              { name: "Cape Town", embed: "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d211094.61665265044!2d18.424055!3d-33.924869!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x1dcc500f8826eed7%3A0x687fe1fc2828aa87!2sCape%20Town%2C%20South%20Africa!5e0!3m2!1sen!2s!4v1733414921234!5m2!1sen!2s" },
              { name: "Port Elizabeth", embed: "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d106062.58987836!2d25.570425!3d-33.958252!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x1e7ab00b4c5f8607%3A0xa93b35ed4f137a1f!2sGqeberha%2C%20South%20Africa!5e0!3m2!1sen!2s!4v1733414921234!5m2!1sen!2s" },
              { name: "Bloemfontein", embed: "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d113982.54873344!2d26.208521!3d-29.121167!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x1e8fc32f59d2cf35%3A0x3a7af1f1234e5e8!2sBloemfontein%2C%20South%20Africa!5e0!3m2!1sen!2s!4v1733414921234!5m2!1sen!2s" },
            ].map((city) => (
              <Card
                key={city.name}
                className="p-4 space-y-3 hover-elevate"
                data-testid={`card-city-${city.name.toLowerCase().replace(/\s+/g, '-')}`}
              >
                <div className="flex items-center gap-2">
                  <MapPin className="h-5 w-5 text-primary" />
                  <p className="font-semibold text-lg">{city.name}</p>
                </div>
                <div className="w-full h-48 rounded-md overflow-hidden">
                  <iframe
                    src={city.embed}
                    width="100%"
                    height="100%"
                    style={{ border: 0 }}
                    allowFullScreen
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                    title={`Map of ${city.name}`}
                  />
                </div>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section className="container mx-auto px-4 py-20">
        <h2 className="text-3xl font-bold text-center mb-12">Choose Your Ride</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <Card className="p-6 space-y-4">
            <div className="flex items-center gap-3">
              <Car className="h-8 w-8 text-primary" />
              <h3 className="text-xl font-semibold">ApexGo</h3>
            </div>
            <p className="text-muted-foreground">
              Affordable everyday rides for 1-4 passengers
            </p>
            <p className="text-2xl font-bold">From R45</p>
          </Card>
          <Card className="p-6 space-y-4">
            <div className="flex items-center gap-3">
              <Car className="h-8 w-8 text-primary" />
              <h3 className="text-xl font-semibold">ApexXL</h3>
            </div>
            <p className="text-muted-foreground">
              Extra space for groups up to 6 passengers
            </p>
            <p className="text-2xl font-bold">From R65</p>
          </Card>
          <Card className="p-6 space-y-4">
            <div className="flex items-center gap-3">
              <Star className="h-8 w-8 text-primary" />
              <h3 className="text-xl font-semibold">ApexComfort</h3>
            </div>
            <p className="text-muted-foreground">
              Premium vehicles for a luxury experience
            </p>
            <p className="text-2xl font-bold">From R85</p>
          </Card>
        </div>
      </section>

      <footer className="border-t py-8">
        <div className="container mx-auto px-4 text-center text-muted-foreground">
          <p>&copy; 2025 ApexRide. All rights reserved.</p>
          <p className="mt-2">Serving major cities across South Africa</p>
        </div>
      </footer>
    </div>
  );
}
