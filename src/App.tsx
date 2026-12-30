import { lazy, Suspense, useEffect } from "react";
import { Nav, Footer } from "./components/layout/Nav";
import { Hero } from "./features/hero/Hero";
import { Portfolio } from "./features/portfolio/Portfolio";
import { Artists } from "./features/artists/Artists";
import { Location } from "./features/location/Location";
import { Booking } from "./features/booking/Booking";
import { Chat } from "./features/chatbot/Chat";
import { animate } from "./animations/scroll";
const Quote = lazy(() => import("./features/quotation/Quote"));
const Reviews = lazy(() => import("./features/reviews/Reviews"));
export default function App() {
  useEffect(animate, []);
  return (
    <>
      <Nav />
      <main>
        <Hero />
        <Portfolio />
        <Artists />
        <Suspense fallback={<div className="min-h-screen" />}>
          <Quote />
          <Reviews />
        </Suspense>
        <Location />
        <Booking />
      </main>
      <Footer />
      <Chat />
    </>
  );
}
