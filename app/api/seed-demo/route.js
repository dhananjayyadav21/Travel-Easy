import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";
import Trip from "@/models/Trip";
import Booking from "@/models/Booking";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";

// Only usable in dev
export async function POST(req) {
    if (process.env.NODE_ENV === "production") {
        return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    try {

    const body = await req.json().catch(() => ({}));
    const SECRET = process.env.DEMO_SEED_SECRET || "demo-seed-2024";
    if (body.secret !== SECRET) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectDB();

    const PROVIDER_EMAIL = body.providerEmail || "dhananjay1807d+pr@gmail.com";
    const RIDER_EMAIL    = body.riderEmail    || "dhananjay1807d@gmail.com";
    const ADMIN_EMAIL    = body.adminEmail    || "admin@traveleasyhai.com";
    const ADMIN_PASSWORD = body.adminPassword || "Admin@1234";
    const DEMO_PASSWORD  = "Travel@1234";

    // ── 1. Find demo accounts ─────────────────────────────────────────────────
    const [demoProvider, demoRider] = await Promise.all([
        User.findOne({ email: PROVIDER_EMAIL }),
        User.findOne({ email: RIDER_EMAIL }),
    ]);

    if (!demoProvider) return NextResponse.json({ error: `Provider not found: ${PROVIDER_EMAIL}` }, { status: 404 });
    if (!demoRider)   return NextResponse.json({ error: `Rider not found: ${RIDER_EMAIL}` }, { status: 404 });

    // ── 1b. Reset demo account passwords to Travel@1234 ──────────────────────
    const demoHash = await bcrypt.hash(DEMO_PASSWORD, 10);
    await Promise.all([
        User.updateOne({ _id: demoProvider._id }, { $set: { password: demoHash, isVerified: true } }),
        User.updateOne({ _id: demoRider._id },    { $set: { password: demoHash, isVerified: true } }),
    ]);

    // ── 2. Create / ensure admin account ──────────────────────────────────────
    let admin = await User.findOne({ email: ADMIN_EMAIL });
    if (!admin) {
        const hash = await bcrypt.hash(ADMIN_PASSWORD, 10);
        admin = await User.create({
            name: "Admin",
            email: ADMIN_EMAIL,
            password: hash,
            role: "admin",
            isVerified: true,
        });
    }

    // ── 3. Ghost providers ────────────────────────────────────────────────────
    const ghostProviderDefs = [
        { name: "Rajesh Kumar",   email: "rajesh.kumar.driver@demo.in",   travelName: "Rajesh Travels",    contact: "9811001122", vehicle: "DL01AB1111", city: "Delhi" },
        { name: "Vikram Patel",   email: "vikram.patel.driver@demo.in",   travelName: "Vikram Cabs",        contact: "9922002233", vehicle: "GJ05CD2222", city: "Ahmedabad" },
        { name: "Priya Sharma",   email: "priya.sharma.driver@demo.in",   travelName: "Priya Safe Rides",   contact: "9033003344", vehicle: "MH14EF3333", city: "Pune" },
        { name: "Arjun Nair",     email: "arjun.nair.driver@demo.in",     travelName: "Arjun Express",      contact: "9444004455", vehicle: "KA03GH4444", city: "Bangalore" },
    ];

    const ghostHash = await bcrypt.hash("Ghost@demo1234!", 10);
    const ghostProviders = await Promise.all(
        ghostProviderDefs.map(async (def) => {
            let g = await User.findOne({ email: def.email });
            if (!g) {
                g = await User.create({
                    name: def.name, email: def.email, password: ghostHash,
                    role: "provider", travelName: def.travelName,
                    contact: def.contact, vehicle: def.vehicle, isVerified: true,
                });
            }
            return g;
        })
    );

    const [rajesh, vikram, priya, arjun] = ghostProviders;

    // ── 4. Wipe existing data for demo accounts ───────────────────────────────
    const demoTripIds = (await Trip.find({ creator: { $in: [demoProvider._id, ...ghostProviders.map(g => g._id)] } }).select("_id")).map(t => t._id);
    await Booking.deleteMany({ trip: { $in: demoTripIds } });
    await Booking.deleteMany({ bookedBy: demoRider._id });
    await Trip.deleteMany({ creator: { $in: [demoProvider._id, ...ghostProviders.map(g => g._id)] } });

    // ── 5. Date helpers ───────────────────────────────────────────────────────
    const day = (offset) => {
        const d = new Date();
        d.setDate(d.getDate() + offset);
        return d.toISOString().split("T")[0];
    };
    const daysAgo = (n) => {
        const d = new Date();
        d.setDate(d.getDate() - n);
        return d;
    };

    const COMMON = { panCard: "ABCDE1234F", meetPlace: "Main Gate" };

    // ── 6. Demo Provider trips ────────────────────────────────────────────────
    const providerTrips = await Trip.insertMany([
        // Upcoming active trips
        {
            creator: demoProvider._id, name: "Mumbai → Pune Express",
            source: "Mumbai, Maharashtra, India", destination: "Pune, Maharashtra, India",
            date: day(1), time: "07:30", seats: 4, bookedseats: 2,
            kilometer: 149, vehicle: "MH12XY9876", vehicleType: "SUV",
            contact: "9876543210", status: "Active",
            sourceCoords: { lat: 19.0760, lng: 72.8777 },
            destinationCoords: { lat: 18.5204, lng: 73.8567 },
            ...COMMON,
        },
        {
            creator: demoProvider._id, name: "Mumbai → Nashik Ride",
            source: "Mumbai, Maharashtra, India", destination: "Nashik, Maharashtra, India",
            date: day(2), time: "06:00", seats: 4, bookedseats: 2,
            kilometer: 167, vehicle: "MH12XY9876", vehicleType: "SUV",
            contact: "9876543210", status: "Active",
            sourceCoords: { lat: 19.0760, lng: 72.8777 },
            destinationCoords: { lat: 19.9975, lng: 73.7898 },
            ...COMMON,
        },
        {
            creator: demoProvider._id, name: "Mumbai → Shirdi Yatra",
            source: "Mumbai, Maharashtra, India", destination: "Shirdi, Maharashtra, India",
            date: day(4), time: "05:30", seats: 4, bookedseats: 1,
            kilometer: 240, vehicle: "MH12XY9876", vehicleType: "SUV",
            contact: "9876543210", status: "Active",
            sourceCoords: { lat: 19.0760, lng: 72.8777 },
            destinationCoords: { lat: 19.7657, lng: 74.4775 },
            ...COMMON,
        },
        // Completed past trips (for earnings / history)
        {
            creator: demoProvider._id, name: "Mumbai → Pune (Past)",
            source: "Mumbai, Maharashtra, India", destination: "Pune, Maharashtra, India",
            date: day(-6), time: "08:00", seats: 4, bookedseats: 3,
            kilometer: 149, vehicle: "MH12XY9876", vehicleType: "SUV",
            contact: "9876543210", status: "Completed",
            sourceCoords: { lat: 19.0760, lng: 72.8777 },
            destinationCoords: { lat: 18.5204, lng: 73.8567 },
            ...COMMON,
        },
        {
            creator: demoProvider._id, name: "Mumbai → Aurangabad Trip",
            source: "Mumbai, Maharashtra, India", destination: "Aurangabad, Maharashtra, India",
            date: day(-14), time: "07:00", seats: 4, bookedseats: 4,
            kilometer: 335, vehicle: "MH12XY9876", vehicleType: "SUV",
            contact: "9876543210", status: "Completed",
            sourceCoords: { lat: 19.0760, lng: 72.8777 },
            destinationCoords: { lat: 19.8762, lng: 75.3433 },
            ...COMMON,
        },
        {
            creator: demoProvider._id, name: "Pune → Kolhapur Drive",
            source: "Pune, Maharashtra, India", destination: "Kolhapur, Maharashtra, India",
            date: day(-21), time: "09:00", seats: 3, bookedseats: 2,
            kilometer: 228, vehicle: "MH12XY9876", vehicleType: "SUV",
            contact: "9876543210", status: "Completed",
            sourceCoords: { lat: 18.5204, lng: 73.8567 },
            destinationCoords: { lat: 16.7050, lng: 74.2433 },
            ...COMMON,
        },
    ]);

    // ── 7. Ghost provider trips ───────────────────────────────────────────────
    const ghostTrips = await Trip.insertMany([
        // Rajesh (Delhi)
        {
            creator: rajesh._id, name: "Delhi → Agra Express",
            source: "New Delhi, Delhi, India", destination: "Agra, Uttar Pradesh, India",
            date: day(1), time: "08:00", seats: 4, bookedseats: 1,
            kilometer: 235, vehicle: "DL01AB1111", vehicleType: "Sedan",
            contact: "9811001122", status: "Active",
            sourceCoords: { lat: 28.6139, lng: 77.2090 },
            destinationCoords: { lat: 27.1767, lng: 78.0081 },
            ...COMMON,
        },
        {
            creator: rajesh._id, name: "Delhi → Jaipur Ride",
            source: "New Delhi, Delhi, India", destination: "Jaipur, Rajasthan, India",
            date: day(3), time: "07:00", seats: 4, bookedseats: 2,
            kilometer: 268, vehicle: "DL01AB1111", vehicleType: "Sedan",
            contact: "9811001122", status: "Active",
            sourceCoords: { lat: 28.6139, lng: 77.2090 },
            destinationCoords: { lat: 26.9124, lng: 75.7873 },
            ...COMMON,
        },
        {
            creator: rajesh._id, name: "Delhi → Chandigarh Trip",
            source: "New Delhi, Delhi, India", destination: "Chandigarh, Punjab, India",
            date: day(-8), time: "06:30", seats: 4, bookedseats: 4,
            kilometer: 265, vehicle: "DL01AB1111", vehicleType: "Sedan",
            contact: "9811001122", status: "Completed",
            sourceCoords: { lat: 28.6139, lng: 77.2090 },
            destinationCoords: { lat: 30.7333, lng: 76.7794 },
            ...COMMON,
        },
        // Vikram (Ahmedabad)
        {
            creator: vikram._id, name: "Ahmedabad → Surat",
            source: "Ahmedabad, Gujarat, India", destination: "Surat, Gujarat, India",
            date: day(2), time: "08:30", seats: 4, bookedseats: 2,
            kilometer: 265, vehicle: "GJ05CD2222", vehicleType: "Car",
            contact: "9922002233", status: "Active",
            sourceCoords: { lat: 23.0225, lng: 72.5714 },
            destinationCoords: { lat: 21.1702, lng: 72.8311 },
            ...COMMON,
        },
        {
            creator: vikram._id, name: "Ahmedabad → Vadodara",
            source: "Ahmedabad, Gujarat, India", destination: "Vadodara, Gujarat, India",
            date: day(-10), time: "09:00", seats: 4, bookedseats: 3,
            kilometer: 110, vehicle: "GJ05CD2222", vehicleType: "Car",
            contact: "9922002233", status: "Completed",
            sourceCoords: { lat: 23.0225, lng: 72.5714 },
            destinationCoords: { lat: 22.3072, lng: 73.1812 },
            ...COMMON,
        },
        // Priya (Pune)
        {
            creator: priya._id, name: "Pune → Nashik Drive",
            source: "Pune, Maharashtra, India", destination: "Nashik, Maharashtra, India",
            date: day(3), time: "07:30", seats: 3, bookedseats: 1,
            kilometer: 212, vehicle: "MH14EF3333", vehicleType: "Hatchback",
            contact: "9033003344", status: "Active",
            sourceCoords: { lat: 18.5204, lng: 73.8567 },
            destinationCoords: { lat: 19.9975, lng: 73.7898 },
            ...COMMON,
        },
        {
            creator: priya._id, name: "Pune → Hyderabad Express",
            source: "Pune, Maharashtra, India", destination: "Hyderabad, Telangana, India",
            date: day(-18), time: "06:00", seats: 4, bookedseats: 4,
            kilometer: 559, vehicle: "MH14EF3333", vehicleType: "Hatchback",
            contact: "9033003344", status: "Completed",
            sourceCoords: { lat: 18.5204, lng: 73.8567 },
            destinationCoords: { lat: 17.3850, lng: 78.4867 },
            ...COMMON,
        },
        // Arjun (Bangalore)
        {
            creator: arjun._id, name: "Bangalore → Mysore Ride",
            source: "Bengaluru, Karnataka, India", destination: "Mysuru, Karnataka, India",
            date: day(2), time: "08:00", seats: 4, bookedseats: 2,
            kilometer: 143, vehicle: "KA03GH4444", vehicleType: "SUV",
            contact: "9444004455", status: "Active",
            sourceCoords: { lat: 12.9716, lng: 77.5946 },
            destinationCoords: { lat: 12.2958, lng: 76.6394 },
            ...COMMON,
        },
        {
            creator: arjun._id, name: "Bangalore → Coorg Trip",
            source: "Bengaluru, Karnataka, India", destination: "Coorg, Karnataka, India",
            date: day(5), time: "06:00", seats: 4, bookedseats: 0,
            kilometer: 265, vehicle: "KA03GH4444", vehicleType: "SUV",
            contact: "9444004455", status: "Active",
            sourceCoords: { lat: 12.9716, lng: 77.5946 },
            destinationCoords: { lat: 12.3375, lng: 75.8069 },
            ...COMMON,
        },
        {
            creator: arjun._id, name: "Bangalore → Chennai Express",
            source: "Bengaluru, Karnataka, India", destination: "Chennai, Tamil Nadu, India",
            date: day(-25), time: "05:30", seats: 4, bookedseats: 3,
            kilometer: 346, vehicle: "KA03GH4444", vehicleType: "SUV",
            contact: "9444004455", status: "Completed",
            sourceCoords: { lat: 12.9716, lng: 77.5946 },
            destinationCoords: { lat: 13.0827, lng: 80.2707 },
            ...COMMON,
        },
    ]);

    const [
        pTrip1, pTrip2, pTrip3, pTrip4, pTrip5, pTrip6,  // provider trips 0-5
    ] = providerTrips;

    const [
        gRajesh1, gRajesh2, gRajesh3,          // ghost Rajesh 0-2
        gVikram1, gVikram2,                     // ghost Vikram 3-4
        gPriya1, gPriya2,                       // ghost Priya 5-6
        gArjun1, gArjun2, gArjun3,             // ghost Arjun 7-9
    ] = ghostTrips;

    // ── 8. Bookings ───────────────────────────────────────────────────────────
    // Demo rider's bookings (connected to various trips)
    const riderBookings = [
        // On demo provider's upcoming trip (Active)
        {
            trip: pTrip1._id, bookedBy: demoRider._id,
            source: pTrip1.source, destination: pTrip1.destination,
            contact: pTrip1.contact, travelerName: demoRider.name || "Dhananjay",
            travelerNumber: "9876543210",
            seatsBooked: ["S1"], numberOfSeats: 1,
            kilometers: pTrip1.kilometer, ratePerKm: 4,
            totalPrice: pTrip1.kilometer * 4 + 20, date: pTrip1.date,
            status: "Active", paymentMethod: "online",
        },
        // On demo provider's past completed trip
        {
            trip: pTrip4._id, bookedBy: demoRider._id,
            source: pTrip4.source, destination: pTrip4.destination,
            contact: pTrip4.contact, travelerName: demoRider.name || "Dhananjay",
            travelerNumber: "9876543210",
            seatsBooked: ["S1"], numberOfSeats: 1,
            kilometers: pTrip4.kilometer, ratePerKm: 4,
            totalPrice: pTrip4.kilometer * 4 + 20, date: pTrip4.date,
            status: "Completed", paymentMethod: "online",
        },
        // On Rajesh's Delhi → Agra
        {
            trip: gRajesh1._id, bookedBy: demoRider._id,
            source: gRajesh1.source, destination: gRajesh1.destination,
            contact: gRajesh1.contact, travelerName: demoRider.name || "Dhananjay",
            travelerNumber: "9876543210",
            seatsBooked: ["S1"], numberOfSeats: 1,
            kilometers: gRajesh1.kilometer, ratePerKm: 4,
            totalPrice: gRajesh1.kilometer * 4 + 20, date: gRajesh1.date,
            status: "Active", paymentMethod: "online",
        },
        // On Arjun's Bangalore → Chennai (completed)
        {
            trip: gArjun3._id, bookedBy: demoRider._id,
            source: gArjun3.source, destination: gArjun3.destination,
            contact: gArjun3.contact, travelerName: demoRider.name || "Dhananjay",
            travelerNumber: "9876543210",
            seatsBooked: ["S2"], numberOfSeats: 1,
            kilometers: gArjun3.kilometer, ratePerKm: 4,
            totalPrice: gArjun3.kilometer * 4 + 20, date: gArjun3.date,
            status: "Completed", paymentMethod: "online",
        },
    ];

    // Fake traveler bookings (make provider's trips look busy)
    const fakeBookings = [
        // pTrip1 (Mumbai → Pune tomorrow): 2 booked — demo rider + Rahul
        {
            trip: pTrip1._id, bookedBy: demoRider._id,
            source: pTrip1.source, destination: pTrip1.destination,
            contact: pTrip1.contact, travelerName: "Rahul Sharma", travelerNumber: "9811234567",
            seatsBooked: ["S2"], numberOfSeats: 1,
            kilometers: pTrip1.kilometer, ratePerKm: 4,
            totalPrice: pTrip1.kilometer * 4 + 20, date: pTrip1.date,
            status: "Active", paymentMethod: "cash",
            bookedBy: new mongoose.Types.ObjectId(),
        },
        // pTrip1 — Pending request from Sneha
        {
            trip: pTrip1._id,
            source: pTrip1.source, destination: pTrip1.destination,
            contact: pTrip1.contact, travelerName: "Sneha Gupta", travelerNumber: "9844567890",
            seatsBooked: ["S3"], numberOfSeats: 1,
            kilometers: pTrip1.kilometer, ratePerKm: 4,
            totalPrice: pTrip1.kilometer * 4 + 20, date: pTrip1.date,
            status: "Pending", paymentMethod: "online",
            bookedBy: new mongoose.Types.ObjectId(),
        },
        // pTrip2 (Mumbai → Nashik): 2 booked
        {
            trip: pTrip2._id,
            source: pTrip2.source, destination: pTrip2.destination,
            contact: pTrip2.contact, travelerName: "Priya Patel", travelerNumber: "9822345678",
            seatsBooked: ["S1"], numberOfSeats: 1,
            kilometers: pTrip2.kilometer, ratePerKm: 4,
            totalPrice: pTrip2.kilometer * 4 + 20, date: pTrip2.date,
            status: "Active", paymentMethod: "online",
            bookedBy: new mongoose.Types.ObjectId(),
        },
        {
            trip: pTrip2._id,
            source: pTrip2.source, destination: pTrip2.destination,
            contact: pTrip2.contact, travelerName: "Amit Kumar", travelerNumber: "9833456789",
            seatsBooked: ["S2"], numberOfSeats: 1,
            kilometers: pTrip2.kilometer, ratePerKm: 4,
            totalPrice: pTrip2.kilometer * 4 + 20, date: pTrip2.date,
            status: "Active", paymentMethod: "cash",
            bookedBy: new mongoose.Types.ObjectId(),
        },
        // pTrip2 — Pending request
        {
            trip: pTrip2._id,
            source: pTrip2.source, destination: pTrip2.destination,
            contact: pTrip2.contact, travelerName: "Vikram Singh", travelerNumber: "9855678901",
            seatsBooked: ["S3"], numberOfSeats: 1,
            kilometers: pTrip2.kilometer, ratePerKm: 4,
            totalPrice: pTrip2.kilometer * 4 + 20, date: pTrip2.date,
            status: "Pending", paymentMethod: "online",
            bookedBy: new mongoose.Types.ObjectId(),
        },
        // pTrip3 (Mumbai → Shirdi): 1 booked
        {
            trip: pTrip3._id,
            source: pTrip3.source, destination: pTrip3.destination,
            contact: pTrip3.contact, travelerName: "Meera Joshi", travelerNumber: "9866789012",
            seatsBooked: ["S1"], numberOfSeats: 1,
            kilometers: pTrip3.kilometer, ratePerKm: 4,
            totalPrice: pTrip3.kilometer * 4 + 20, date: pTrip3.date,
            status: "Active", paymentMethod: "online",
            bookedBy: new mongoose.Types.ObjectId(),
        },
        // pTrip4 (past completed): 2 more bookings
        {
            trip: pTrip4._id,
            source: pTrip4.source, destination: pTrip4.destination,
            contact: pTrip4.contact, travelerName: "Rohit Verma", travelerNumber: "9877890123",
            seatsBooked: ["S2"], numberOfSeats: 1,
            kilometers: pTrip4.kilometer, ratePerKm: 4,
            totalPrice: pTrip4.kilometer * 4 + 20, date: pTrip4.date,
            status: "Completed", paymentMethod: "online",
            bookedBy: new mongoose.Types.ObjectId(),
        },
        {
            trip: pTrip4._id,
            source: pTrip4.source, destination: pTrip4.destination,
            contact: pTrip4.contact, travelerName: "Kavita Reddy", travelerNumber: "9888901234",
            seatsBooked: ["S3"], numberOfSeats: 1,
            kilometers: pTrip4.kilometer, ratePerKm: 4,
            totalPrice: pTrip4.kilometer * 4 + 20, date: pTrip4.date,
            status: "Completed", paymentMethod: "cash",
            bookedBy: new mongoose.Types.ObjectId(),
        },
        // pTrip5 (past Aurangabad): 4 bookings
        {
            trip: pTrip5._id,
            source: pTrip5.source, destination: pTrip5.destination,
            contact: pTrip5.contact, travelerName: "Suresh Nair", travelerNumber: "9899012345",
            seatsBooked: ["S1", "S2"], numberOfSeats: 2,
            kilometers: pTrip5.kilometer, ratePerKm: 4,
            totalPrice: pTrip5.kilometer * 4 * 2 + 20, date: pTrip5.date,
            status: "Completed", paymentMethod: "online",
            bookedBy: new mongoose.Types.ObjectId(),
        },
        {
            trip: pTrip5._id,
            source: pTrip5.source, destination: pTrip5.destination,
            contact: pTrip5.contact, travelerName: "Anita Shah", travelerNumber: "9800123456",
            seatsBooked: ["S3", "S4"], numberOfSeats: 2,
            kilometers: pTrip5.kilometer, ratePerKm: 4,
            totalPrice: pTrip5.kilometer * 4 * 2 + 20, date: pTrip5.date,
            status: "Completed", paymentMethod: "cash",
            bookedBy: new mongoose.Types.ObjectId(),
        },
        // pTrip6 (Pune → Kolhapur): 2 bookings
        {
            trip: pTrip6._id,
            source: pTrip6.source, destination: pTrip6.destination,
            contact: pTrip6.contact, travelerName: "Deepak Mishra", travelerNumber: "9800234567",
            seatsBooked: ["S1"], numberOfSeats: 1,
            kilometers: pTrip6.kilometer, ratePerKm: 4,
            totalPrice: pTrip6.kilometer * 4 + 20, date: pTrip6.date,
            status: "Completed", paymentMethod: "online",
            bookedBy: new mongoose.Types.ObjectId(),
        },
        {
            trip: pTrip6._id,
            source: pTrip6.source, destination: pTrip6.destination,
            contact: pTrip6.contact, travelerName: "Sunita Pillai", travelerNumber: "9800345678",
            seatsBooked: ["S2"], numberOfSeats: 1,
            kilometers: pTrip6.kilometer, ratePerKm: 4,
            totalPrice: pTrip6.kilometer * 4 + 20, date: pTrip6.date,
            status: "Completed", paymentMethod: "cash",
            bookedBy: new mongoose.Types.ObjectId(),
        },
        // Ghost provider bookings (Rajesh, Vikram, Priya, Arjun)
        {
            trip: gRajesh2._id,
            source: gRajesh2.source, destination: gRajesh2.destination,
            contact: gRajesh2.contact, travelerName: "Mohit Agarwal", travelerNumber: "9800456789",
            seatsBooked: ["S1", "S2"], numberOfSeats: 2,
            kilometers: gRajesh2.kilometer, ratePerKm: 4,
            totalPrice: gRajesh2.kilometer * 4 * 2 + 20, date: gRajesh2.date,
            status: "Active", paymentMethod: "online",
            bookedBy: new mongoose.Types.ObjectId(),
        },
        {
            trip: gRajesh3._id,
            source: gRajesh3.source, destination: gRajesh3.destination,
            contact: gRajesh3.contact, travelerName: "Neha Chaudhary", travelerNumber: "9800567890",
            seatsBooked: ["S1", "S2", "S3", "S4"], numberOfSeats: 4,
            kilometers: gRajesh3.kilometer, ratePerKm: 4,
            totalPrice: gRajesh3.kilometer * 4 * 4 + 20, date: gRajesh3.date,
            status: "Completed", paymentMethod: "online",
            bookedBy: new mongoose.Types.ObjectId(),
        },
        {
            trip: gVikram1._id,
            source: gVikram1.source, destination: gVikram1.destination,
            contact: gVikram1.contact, travelerName: "Gaurav Pandey", travelerNumber: "9800678901",
            seatsBooked: ["S1", "S2"], numberOfSeats: 2,
            kilometers: gVikram1.kilometer, ratePerKm: 4,
            totalPrice: gVikram1.kilometer * 4 * 2 + 20, date: gVikram1.date,
            status: "Active", paymentMethod: "cash",
            bookedBy: new mongoose.Types.ObjectId(),
        },
        {
            trip: gVikram2._id,
            source: gVikram2.source, destination: gVikram2.destination,
            contact: gVikram2.contact, travelerName: "Riya Jain", travelerNumber: "9800789012",
            seatsBooked: ["S1", "S2", "S3"], numberOfSeats: 3,
            kilometers: gVikram2.kilometer, ratePerKm: 4,
            totalPrice: gVikram2.kilometer * 4 * 3 + 20, date: gVikram2.date,
            status: "Completed", paymentMethod: "online",
            bookedBy: new mongoose.Types.ObjectId(),
        },
        {
            trip: gPriya1._id,
            source: gPriya1.source, destination: gPriya1.destination,
            contact: gPriya1.contact, travelerName: "Aakash Mehta", travelerNumber: "9800890123",
            seatsBooked: ["S1"], numberOfSeats: 1,
            kilometers: gPriya1.kilometer, ratePerKm: 4,
            totalPrice: gPriya1.kilometer * 4 + 20, date: gPriya1.date,
            status: "Active", paymentMethod: "online",
            bookedBy: new mongoose.Types.ObjectId(),
        },
        {
            trip: gPriya2._id,
            source: gPriya2.source, destination: gPriya2.destination,
            contact: gPriya2.contact, travelerName: "Tanvi Desai", travelerNumber: "9800901234",
            seatsBooked: ["S1", "S2", "S3", "S4"], numberOfSeats: 4,
            kilometers: gPriya2.kilometer, ratePerKm: 4,
            totalPrice: gPriya2.kilometer * 4 * 4 + 20, date: gPriya2.date,
            status: "Completed", paymentMethod: "online",
            bookedBy: new mongoose.Types.ObjectId(),
        },
        {
            trip: gArjun1._id,
            source: gArjun1.source, destination: gArjun1.destination,
            contact: gArjun1.contact, travelerName: "Yash Kapoor", travelerNumber: "9801012345",
            seatsBooked: ["S1", "S2"], numberOfSeats: 2,
            kilometers: gArjun1.kilometer, ratePerKm: 4,
            totalPrice: gArjun1.kilometer * 4 * 2 + 20, date: gArjun1.date,
            status: "Active", paymentMethod: "cash",
            bookedBy: new mongoose.Types.ObjectId(),
        },
        {
            trip: gArjun3._id,
            source: gArjun3.source, destination: gArjun3.destination,
            contact: gArjun3.contact, travelerName: "Pooja Sinha", travelerNumber: "9801123456",
            seatsBooked: ["S1", "S3"], numberOfSeats: 2,
            kilometers: gArjun3.kilometer, ratePerKm: 4,
            totalPrice: gArjun3.kilometer * 4 * 2 + 20, date: gArjun3.date,
            status: "Completed", paymentMethod: "online",
            bookedBy: new mongoose.Types.ObjectId(),
        },
    ];

    await Booking.insertMany(riderBookings);

    // Insert fake bookings with specific createdAt dates for revenue chart
    const historicalCreatedAts = [
        daysAgo(1),  daysAgo(2),  daysAgo(2),  daysAgo(3),
        daysAgo(4),  daysAgo(5),  daysAgo(6),  daysAgo(7),
        daysAgo(8),  daysAgo(9),  daysAgo(10), daysAgo(11),
        daysAgo(13), daysAgo(14), daysAgo(16), daysAgo(18),
        daysAgo(20), daysAgo(22), daysAgo(24), daysAgo(26),
        daysAgo(27), daysAgo(28), daysAgo(29),
    ];
    const fakeDocsWithDates = fakeBookings.map((b, i) => ({
        _id: new mongoose.Types.ObjectId(),
        ...b,
        createdAt: historicalCreatedAts[i] || daysAgo(i % 29 + 1),
        updatedAt: historicalCreatedAts[i] || daysAgo(i % 29 + 1),
    }));

    // Use raw MongoDB collection to bypass Mongoose's auto-timestamp (preserve our createdAt)
    await Booking.collection.insertMany(fakeDocsWithDates);

    const totalTrips    = providerTrips.length + ghostTrips.length;
    const totalBookings = riderBookings.length + fakeBookings.length;

    return NextResponse.json({
        success: true,
        message: `Demo data seeded!`,
        summary: {
            admin:          admin.email,
            demoProvider:   demoProvider.email,
            demoRider:      demoRider.email,
            ghostProviders: ghostProviderDefs.map(g => g.name),
            trips:          totalTrips,
            bookings:       totalBookings,
            riderBookings:  riderBookings.length,
        },
    });

    } catch (err) {
        console.error("[seed-demo] Error:", err);
        return NextResponse.json({ error: err.message, stack: err.stack }, { status: 500 });
    }
}
