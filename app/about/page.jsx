import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, Shield, MapPin, Users, Star, CheckCircle, ArrowRight } from "lucide-react";
import Footer from "@/components/Footer";

export const metadata = {
  title: "About Us | TravelEasyHai — Affordable Carpooling in India",
  description:
    "TravelEasyHai is India's most affordable intercity carpooling platform. We connect drivers who have empty seats with travellers going the same way — at just ₹4/km.",
  openGraph: {
    title: "About TravelEasyHai",
    description: "India's most affordable carpooling platform. ₹4/km flat. No surge. No hidden fees.",
  },
  alternates: { canonical: "https://traveleasyhai.vercel.app/about" },
};

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-white">

      {/* Sticky header */}
      <div className="bg-white sticky top-0 md:top-14 z-20 border-b border-gray-100 shadow-sm">
        <div className="w-full max-w-3xl mx-auto px-4 h-14 flex items-center gap-3">
          <Link
            href="/"
            className="w-9 h-9 rounded-xl bg-gray-50 border border-gray-200 flex items-center justify-center hover:bg-violet-50 hover:border-violet-200 transition flex-shrink-0"
          >
            <ArrowLeft size={16} className="text-gray-600" />
          </Link>
          <h1 className="text-base font-extrabold text-gray-900">About Us</h1>
        </div>
      </div>

      {/* ── HERO ─────────────────────────────────────────────────────────────── */}
      <div className="relative w-full h-[320px] md:h-[420px] overflow-hidden">
        <Image
          src="/home-crousal1.jpg"
          alt="Indian travellers on the road"
          fill
          className="object-cover object-center"
          priority
        />
        {/* gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#1e0a4a]/90 via-[#3b0d8a]/70 to-transparent" />
        <div className="absolute inset-0 flex flex-col justify-end px-6 pb-10 md:px-10 md:pb-14 max-w-3xl mx-auto w-full left-0 right-0">
          <span className="inline-flex items-center gap-2 mb-4">
            <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
            <span className="text-xs font-bold text-green-300 uppercase tracking-widest">Live in India · Beta</span>
          </span>
          <h2 className="text-3xl md:text-4xl font-black text-white leading-[1.1] mb-4">
            India's empty car seats<br />
            are a <span className="text-violet-300">₹1.2 lakh crore</span> problem.<br />
            <span className="text-white/90">We're the solution.</span>
          </h2>
          <p className="text-sm md:text-base text-violet-100 leading-relaxed max-w-sm">
            Peer-to-peer intercity seat sharing at ₹4/km flat —
            no surge, no empty seats, no overpaying.
          </p>
        </div>
      </div>

      {/* ── STATS BAR ─────────────────────────────────────────────────────────── */}
      <div className="bg-[#7c3aed] text-white">
        <div className="max-w-3xl mx-auto px-4 py-5 grid grid-cols-4 divide-x divide-violet-500/40">
          {[
            { value: "₹4/km",   label: "Flat Rate"      },
            { value: "50+",     label: "Cities"          },
            { value: "10K+",    label: "Seats Booked"    },
            { value: "4.8 ★",   label: "Avg. Rating"     },
          ].map(({ value, label }) => (
            <div key={label} className="text-center px-2">
              <p className="text-xl md:text-2xl font-black leading-none">{value}</p>
              <p className="text-xs text-violet-200 mt-1 font-medium">{label}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-4 md:px-6 pb-12">

        {/* ── PROBLEM / MARKET ─────────────────────────────────────────────────── */}
        <section className="pt-10 pb-8 border-b border-gray-100">
          <div className="grid md:grid-cols-2 gap-6 items-start">
            <div>
              <p className="text-xs font-bold text-[#7c3aed] uppercase tracking-widest mb-2">The Problem</p>
              <h3 className="text-2xl font-extrabold text-gray-900 mb-4 leading-tight">
                300 million Indians travel intercity every month.
                <span className="text-[#7c3aed]"> Most overpay.</span>
              </h3>
              <p className="text-gray-600 leading-relaxed text-sm">
                A solo cab from Mumbai to Pune costs ₹1,800–₹2,400. Trains are sold out weeks in advance.
                Buses are slow. Meanwhile, millions of private cars make the same trip every day — with
                empty seats going to waste.
              </p>
            </div>
            <div className="space-y-3">
              {[
                { stat: "₹1.2L Cr",   label: "Indian intercity travel market (2024)" },
                { stat: "68%",         label: "Intercity trips made by private car"   },
                { stat: "2.7 seats",   label: "Average empty per intercity car trip"  },
                { stat: "0 platforms", label: "Solving this for India — until now"    },
              ].map(({ stat, label }) => (
                <div key={label} className="flex items-center gap-3 bg-gray-50 rounded-xl px-4 py-3">
                  <span className="text-lg font-black text-[#7c3aed] flex-shrink-0 min-w-[80px]">{stat}</span>
                  <span className="text-xs text-gray-600 font-medium leading-snug">{label}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── WHAT WE DO ───────────────────────────────────────────────────────── */}
        <section className="py-8 border-b border-gray-100">
          <p className="text-xs font-bold text-[#7c3aed] uppercase tracking-widest mb-2">The Solution</p>
          <h3 className="text-2xl font-extrabold text-gray-900 mb-4 leading-tight">
            Carpooling done right — for real India.
          </h3>
          <p className="text-gray-600 leading-relaxed mb-4">
            Unlike Ola or Rapido which are point-to-point taxi services, TravelEasyHai is a
            <strong className="text-gray-800"> true carpooling marketplace</strong>. Drivers who are already
            making a trip between cities list their empty seats. Travellers heading the same way book a
            seat and split the actual cost — no driver profit margin, no surge pricing, no waiting for
            a cab that may never arrive.
          </p>
          <p className="text-gray-600 leading-relaxed">
            Think of it like BlaBlaCar — but built specifically for Indian intercity routes, with
            UPI-first payments, real-time GPS tracking, and a driver verification flow designed for India.
          </p>
        </section>

        {/* ── BUSINESS MODEL ───────────────────────────────────────────────────── */}
        <section className="py-8 border-b border-gray-100">
          <p className="text-xs font-bold text-[#7c3aed] uppercase tracking-widest mb-2">Business Model</p>
          <h3 className="text-2xl font-extrabold text-gray-900 mb-5 leading-tight">
            Simple, scalable, proven.
          </h3>
          <div className="grid grid-cols-3 gap-4">
            {[
              {
                label: "Per-Booking Fee",
                value: "₹20",
                desc: "Platform fee collected on every confirmed booking. Zero friction for drivers.",
                highlight: true,
              },
              {
                label: "Driver Revenue Share",
                value: "0%",
                desc: "Zero commission on the first 10 trips. After that, 5% on completed rides.",
                highlight: false,
              },
              {
                label: "Target GMV (Yr 1)",
                value: "₹5 Cr",
                desc: "Based on 2,500 rides/month at avg ₹600/ride across 50 cities.",
                highlight: false,
              },
            ].map(({ label, value, desc, highlight }) => (
              <div
                key={label}
                className={`rounded-2xl p-4 ${highlight ? "bg-[#7c3aed] text-white" : "bg-gray-50 border border-gray-100"}`}
              >
                <p className={`text-xs font-bold uppercase tracking-wider mb-2 ${highlight ? "text-violet-200" : "text-gray-500"}`}>
                  {label}
                </p>
                <p className={`text-2xl font-black mb-2 ${highlight ? "text-white" : "text-[#7c3aed]"}`}>
                  {value}
                </p>
                <p className={`text-xs leading-relaxed ${highlight ? "text-violet-200" : "text-gray-500"}`}>
                  {desc}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* ── VEHICLE TYPES ────────────────────────────────────────────────────── */}
        <section className="py-8 border-b border-gray-100">
          <p className="text-xs font-bold text-[#7c3aed] uppercase tracking-widest mb-2">Fleet Types</p>
          <h3 className="text-2xl font-extrabold text-gray-900 mb-6 leading-tight">
            Any vehicle. Every route.
          </h3>
          <div className="grid grid-cols-3 gap-4">
            {[
              {
                img: "/suv-car.png",
                label: "SUV / Sedan",
                desc: "Most popular. Ideal for 2–4 passengers on intercity routes.",
                seats: "Up to 4 seats",
                bg: "bg-violet-50",
              },
              {
                img: "/van.png",
                label: "Van / Tempo",
                desc: "Perfect for groups or family travel across long distances.",
                seats: "Up to 7 seats",
                bg: "bg-indigo-50",
              },
              {
                img: "/bus.png",
                label: "Mini Bus",
                desc: "For large groups and corporate travel between cities.",
                seats: "Up to 20 seats",
                bg: "bg-blue-50",
              },
            ].map(({ img, label, desc, seats, bg }) => (
              <div key={label} className={`${bg} rounded-2xl p-4 flex flex-col items-center text-center`}>
                <div className="w-20 h-16 relative mb-3 flex items-center justify-center">
                  <Image src={img} alt={label} width={72} height={52} className="object-contain opacity-75" />
                </div>
                <p className="text-sm font-extrabold text-gray-900 mb-1">{label}</p>
                <p className="text-xs text-gray-500 leading-relaxed mb-2">{desc}</p>
                <span className="inline-block text-xs font-bold text-[#7c3aed] bg-white border border-violet-100 rounded-full px-2.5 py-0.5">
                  {seats}
                </span>
              </div>
            ))}
          </div>
        </section>

        {/* ── HOW IT WORKS ─────────────────────────────────────────────────────── */}
        <section className="py-8 border-b border-gray-100">
          <p className="text-xs font-bold text-[#7c3aed] uppercase tracking-widest mb-2">How It Works</p>
          <h3 className="text-2xl font-extrabold text-gray-900 mb-6 leading-tight">
            Book a seat in under 2 minutes.
          </h3>
          <div className="space-y-6">
            {[
              {
                step: "01",
                title: "Search Your Route",
                desc: "Enter your source and destination city. See all available rides for your date — with seat count, departure time, driver name, vehicle type, and the exact fare upfront. No surprises.",
              },
              {
                step: "02",
                title: "Book & Confirm",
                desc: "Pick your seats on the seat map. Review the fare (₹4/km × seats + ₹20 platform fee). Confirm your booking — the driver gets notified instantly. No advance payment needed.",
              },
              {
                step: "03",
                title: "Meet, Ride & Pay",
                desc: "Show up at the pickup point at the scheduled time. Track the driver on live GPS. Pay in cash or UPI at the end of the ride. Rate your experience to keep the community safe.",
              },
            ].map(({ step, title, desc }) => (
              <div key={step} className="flex gap-5">
                <div className="flex-shrink-0 w-11 h-11 rounded-2xl bg-[#7c3aed] flex items-center justify-center">
                  <span className="text-sm font-black text-white">{step}</span>
                </div>
                <div className="pt-1">
                  <p className="text-base font-extrabold text-gray-900 mb-1">{title}</p>
                  <p className="text-sm text-gray-500 leading-relaxed">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* ── WHY NOT OLA/RAPIDO ───────────────────────────────────────────────── */}
        <section className="py-8 border-b border-gray-100">
          <p className="text-xs font-bold text-[#7c3aed] uppercase tracking-widest mb-2">Our Difference</p>
          <h3 className="text-2xl font-extrabold text-gray-900 mb-2 leading-tight">
            Not another cab app.
          </h3>
          <p className="text-sm text-gray-500 mb-6 leading-relaxed">
            Ola and Rapido hire professional drivers as a transportation service.
            We are a <strong className="text-gray-700">peer-to-peer ride-sharing marketplace</strong> —
            closer to Airbnb than a taxi company.
          </p>
          <div className="rounded-2xl border border-gray-100 overflow-hidden">
            <div className="grid grid-cols-3 bg-gray-50 border-b border-gray-100 text-xs font-bold text-gray-500 uppercase tracking-wider">
              <div className="p-3">Feature</div>
              <div className="p-3 text-center text-[#7c3aed]">TravelEasyHai</div>
              <div className="p-3 text-center">Ola / Rapido</div>
            </div>
            {[
              ["Driver Type",          "Private car owners",    "Professional drivers"],
              ["Pricing",              "₹4/km, no surge",       "Dynamic, surge pricing"],
              ["Routes",               "Intercity (100–600km)", "City-to-city & local"],
              ["Payment",              "On arrival",            "Advance / in-app"],
              ["Advance Booking",      "Yes, days ahead",       "Minutes before"],
              ["Avg. Savings vs Taxi", "50–60% cheaper",        "—"],
            ].map(([feature, ours, theirs], i) => (
              <div
                key={feature}
                className={`grid grid-cols-3 text-sm ${i % 2 === 0 ? "bg-white" : "bg-gray-50/60"}`}
              >
                <div className="p-3 text-gray-600 font-medium">{feature}</div>
                <div className="p-3 text-center font-semibold text-[#7c3aed]">{ours}</div>
                <div className="p-3 text-center text-gray-500">{theirs}</div>
              </div>
            ))}
          </div>
        </section>

        {/* ── TRUST & SAFETY ────────────────────────────────────────────────────── */}
        <section className="py-8 border-b border-gray-100">
          <p className="text-xs font-bold text-[#7c3aed] uppercase tracking-widest mb-2">Safety First</p>
          <h3 className="text-2xl font-extrabold text-gray-900 mb-6 leading-tight">
            Verified drivers. Real-time tracking.
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[
              {
                icon: Shield,
                title: "Driver Verification",
                desc: "Every driver submits their PAN card, vehicle registration number, and phone number before listing a trip. Unverified accounts cannot publish rides.",
              },
              {
                icon: MapPin,
                title: "Live GPS Tracking",
                desc: "Track your ride in real time on the map. Share your live trip link with family or friends so they always know where you are.",
              },
              {
                icon: Star,
                title: "Two-Way Ratings",
                desc: "Both travellers and drivers rate each other after every trip. Low-rated accounts are reviewed and can be suspended.",
              },
              {
                icon: Users,
                title: "Community Standards",
                desc: "No smoking, no harassment, no detours. Clear community guidelines that every user agrees to before booking their first ride.",
              },
            ].map(({ icon: Icon, title, desc }) => (
              <div key={title} className="flex gap-4 p-4 bg-gray-50 rounded-2xl">
                <div className="w-10 h-10 rounded-xl bg-white border border-gray-200 shadow-sm flex items-center justify-center flex-shrink-0">
                  <Icon size={18} className="text-[#7c3aed]" />
                </div>
                <div>
                  <p className="text-sm font-extrabold text-gray-900 mb-1">{title}</p>
                  <p className="text-xs text-gray-500 leading-relaxed">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* ── STORY with image ─────────────────────────────────────────────────── */}
        <section className="py-8 border-b border-gray-100">
          <div className="relative rounded-2xl overflow-hidden h-48 mb-5">
            <Image
              src="/home-crousal3.jpg"
              alt="People sharing a ride"
              fill
              className="object-cover object-center"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#1e0a4a]/80 via-transparent to-transparent" />
            <div className="absolute bottom-0 left-0 right-0 p-5">
              <p className="text-white font-extrabold text-lg leading-tight">
                Built for Bharat's roads.
              </p>
            </div>
          </div>
          <h3 className="text-xl font-extrabold text-gray-900 mb-3">Our Story</h3>
          <p className="text-sm text-gray-600 leading-relaxed mb-3">
            TravelEasyHai was born from a simple frustration — paying ₹1,200 for a solo cab from Mumbai
            to Pune while three seats sat empty. That math never made sense.
          </p>
          <p className="text-sm text-gray-600 leading-relaxed mb-3">
            We built a platform where drivers already making the trip can list their empty seats and
            charge a fair share of the actual fuel + toll cost. No driver profit markup. No platform surge.
            Just honest, affordable, intercity travel.
          </p>
          <p className="text-sm text-gray-600 leading-relaxed">
            We're currently in <strong className="text-gray-800">beta across Maharashtra and neighbouring states</strong>,
            and expanding rapidly. If you're a frequent intercity traveller or a driver who regularly makes
            the same route — TravelEasyHai was built for you.
          </p>
        </section>

        {/* ── PROVIDER CTA ─────────────────────────────────────────────────────── */}
        <section className="py-8 border-b border-gray-100">
          <div className="bg-gradient-to-br from-[#4c1d95] to-[#7c3aed] rounded-2xl p-6 text-white">
            <p className="text-xs font-bold text-violet-300 uppercase tracking-widest mb-2">For Drivers</p>
            <h3 className="text-xl font-extrabold mb-2">Already driving between cities?</h3>
            <p className="text-sm text-violet-200 leading-relaxed mb-5">
              List your empty seats and earn ₹4/km per passenger — just for a trip you were already making.
              100% free to list. No commission on your first 10 trips.
            </p>
            <div className="flex flex-col sm:flex-row gap-3">
              {[
                { label: "Become a Provider", href: "/register", primary: true  },
                { label: "Learn More",         href: "/help",     primary: false },
              ].map(({ label, href, primary }) => (
                <Link
                  key={label}
                  href={href}
                  className={`flex items-center justify-center gap-2 px-5 py-3 rounded-xl font-bold text-sm transition ${
                    primary
                      ? "bg-white text-[#7c3aed] hover:bg-violet-50"
                      : "bg-white/15 text-white border border-white/30 hover:bg-white/25"
                  }`}
                >
                  {label}
                  {primary && <ArrowRight size={15} />}
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* ── WHAT WE BELIEVE ─────────────────────────────────────────────────── */}
        <section className="pt-8">
          <p className="text-xs font-bold text-[#7c3aed] uppercase tracking-widest mb-2">Our Values</p>
          <h3 className="text-2xl font-extrabold text-gray-900 mb-6 leading-tight">
            What we stand for.
          </h3>
          <div className="space-y-4">
            {[
              {
                title: "Transparency over tricks",
                desc: "The price you see is the price you pay. No hidden platform fees buried in checkout, no surge at 7pm, no price difference between app and website.",
              },
              {
                title: "Community over commerce",
                desc: "We're building a community of responsible travellers and conscientious drivers — not a taxi dispatch system. Every rating, every review keeps that community healthy.",
              },
              {
                title: "Access over exclusivity",
                desc: "Intercity travel shouldn't be a luxury. A student going home for Diwali, a daily worker commuting to the next city, a family on a weekend trip — all deserve affordable options.",
              },
            ].map(({ title, desc }) => (
              <div key={title} className="flex gap-3">
                <CheckCircle size={18} className="text-[#7c3aed] flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-extrabold text-gray-900 mb-0.5">{title}</p>
                  <p className="text-sm text-gray-500 leading-relaxed">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* ── FINAL CTA ─────────────────────────────────────────────────────────── */}
        <div className="mt-10 rounded-2xl overflow-hidden relative">
          <div
            className="p-8 text-center"
            style={{ background: "linear-gradient(135deg, #1e0a4a 0%, #4c1d95 50%, #7c3aed 100%)" }}
          >
            <p className="text-xs font-bold text-violet-300 uppercase tracking-widest mb-3">Join the Movement</p>
            <h3 className="text-2xl font-black text-white mb-3 leading-tight">
              The road is long.<br />The fare doesn't have to be.
            </h3>
            <p className="text-sm text-violet-200 mb-6 max-w-xs mx-auto leading-relaxed">
              Whether you drive or ride — be part of India's most affordable travel community.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Link
                href="/register"
                className="px-8 py-3.5 bg-white text-[#7c3aed] font-extrabold rounded-2xl text-sm transition hover:bg-violet-50 shadow-lg"
              >
                Start for Free →
              </Link>
              <Link
                href="/contact"
                className="px-8 py-3.5 border-2 border-white/30 text-white font-bold rounded-2xl text-sm transition hover:bg-white/10"
              >
                Contact Us
              </Link>
            </div>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}
