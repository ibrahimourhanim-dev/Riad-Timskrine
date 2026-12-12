import { AboutSection } from "@/components/site/about-section"
import { ActivitiesSection } from "@/components/site/activities-section"
import { AmenitiesSection } from "@/components/site/amenities-section"
import { BookingSection } from "@/components/site/booking-section"
import { GallerySection } from "@/components/site/gallery-section"
import { DiningSection } from "@/components/site/dining-section"
import { DemandsSection } from "@/components/site/demands-section"
import { Hero } from "@/components/site/hero"
import { RoomsSection } from "@/components/site/rooms-section"
import { SiteFooter } from "@/components/site/site-footer"
import { SiteHeader } from "@/components/site/site-header"
import { TestimonialsSection } from "@/components/site/testimonials-section"

export default function HomePage() {
  return (
    <main className="min-h-screen bg-background">
      <SiteHeader />
      <Hero />
      <AboutSection />
      <RoomsSection />
      <AmenitiesSection />
      <ActivitiesSection />
      <DiningSection />
      <DemandsSection />
      <GallerySection />
      <TestimonialsSection />
      <BookingSection />
      <SiteFooter />
    </main>
  )
}
