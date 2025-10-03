import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Link } from "wouter";
import heroImg from "@assets/generated_images/Cape_Town_ride-hailing_hero_d7bb8604.png";
import { Car, Shield, DollarSign, MapPin, Clock, Star } from "lucide-react";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-background">
      <header className="border-b">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <h1 className="text-2xl font-bold">ApexRide</h1>
          <div className="flex items-center gap-4">
            <ThemeToggle />
            <Link href="/login">
              <Button variant="outline" data-testid="link-login">
                Login
              </Button>
            </Link>
            <Link href="/rider">
              <Button variant="outline" data-testid="link-rider">
                Rider App
              </Button>
            </Link>
            <Link href="/driver">
              <Button variant="outline" data-testid="link-driver">
                Driver App
              </Button>
            </Link>
            <Link href="/admin">
              <Button data-testid="link-admin">Admin Panel</Button>
            </Link>
          </div>
        </div>
      </header>

      <section className="relative h-[600px] flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0">
          <img
            src={heroImg}
            alt="Cape Town"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-black/70 to-black/40" />
        </div>
        <div className="relative z-10 container mx-auto px-4 text-center text-white space-y-6">
          <h2 className="text-5xl md:text-6xl font-bold">
            Premium E-Hailing in Cape Town
          </h2>
          <p className="text-xl md:text-2xl max-w-2xl mx-auto">
            Safe, reliable, and affordable rides across Cape Town's major cities
          </p>
          <div className="flex gap-4 justify-center flex-wrap">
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
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4 max-w-4xl mx-auto">
            {[
              "Cape Town CBD",
              "Stellenbosch",
              "Paarl",
              "Somerset West",
              "Bellville",
            ].map((city) => (
              <Card
                key={city}
                className="p-4 text-center hover-elevate cursor-pointer"
              >
                <MapPin className="h-6 w-6 text-primary mx-auto mb-2" />
                <p className="font-medium">{city}</p>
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
          <p className="mt-2">Serving Cape Town, South Africa</p>
        </div>
      </footer>
    </div>
  );
}
