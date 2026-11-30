require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');
const Package = require('./models/Package');
const Booking = require('./models/Booking');
const Review = require('./models/Review');

const days = (n) => new Date(Date.now() + n * 86400000);

(async () => {
  await mongoose.connect(process.env.MONGO_URI);
  await Promise.all([User.deleteMany(), Package.deleteMany(), Booking.deleteMany(), Review.deleteMany()]);

  const admin = await User.create({ name: 'Admin', email: 'admin@travelmate.com', password: 'admin123', role: 'admin' });
  const a1 = await User.create({ name: 'Rohit Sharma', email: 'agency1@travelmate.com', password: 'agency123', role: 'agency', agencyName: 'Himalaya Trails' });
  const a2 = await User.create({ name: 'Priya Nair', email: 'agency2@travelmate.com', password: 'agency123', role: 'agency', agencyName: 'Backwater Escapes' });
  const t1 = await User.create({ name: 'Amit Verma', email: 'traveller1@travelmate.com', password: 'travel123' });
  const t2 = await User.create({ name: 'Sneha Kapoor', email: 'traveller2@travelmate.com', password: 'travel123' });

  const it = (...t) => t.map((x, i) => ({ day: i + 1, title: x[0], description: x[1] }));
  const defs = [
    [a1, 'Manali Snow Adventure', 'Manali', 'Snow activities, Solang Valley and Rohtang views.', 14500, 20, 24, 20, it(['Arrival', 'Check in and Mall Road walk'], ['Solang Valley', 'Skiing and paragliding'], ['Rohtang Pass', 'Snow point visit'], ['Departure', 'Breakfast and drop'])],
    [a1, 'Leh Ladakh Road Trip', 'Leh', 'High-altitude lakes, monasteries and Khardung La.', 38000, 35, 42, 12, it(['Arrival Leh', 'Acclimatise'], ['Local sightseeing', 'Shey, Thiksey, Hemis'], ['Nubra Valley', 'Khardung La crossing'], ['Pangong', 'Lake stay'], ['Return', 'Back to Leh'], ['Departure', 'Airport drop'])],
    [a2, 'Kerala Backwaters Bliss', 'Alleppey', 'Houseboat stay, Munnar tea gardens and Ayurveda.', 22000, 25, 29, 16, it(['Kochi', 'Fort Kochi tour'], ['Munnar', 'Tea garden walk'], ['Thekkady', 'Spice plantation'], ['Alleppey', 'Houseboat night'], ['Departure', 'Kochi drop'])],
    [a2, 'Goa Beach Getaway', 'Goa', 'Beaches, nightlife and heritage churches.', 12000, 15, 17, 25, it(['Arrival', 'Baga beach'], ['South Goa', 'Palolem and Colva'], ['Departure', 'Old Goa and drop'])],
    [a1, 'Rishikesh Rafting Retreat', 'Rishikesh', 'River rafting, yoga and Ganga aarti.', 9500, 30, 32, 20, it(['Arrival', 'Yoga session'], ['Rafting', '16 km rafting'], ['Departure', 'Ganga aarti and drop'])],
    [a2, 'Jaipur Heritage Tour', 'Jaipur', 'Forts, palaces and bazaars of the Pink City.', 8000, 40, 42, 30, it(['Amber Fort', 'Fort and palace visit'], ['City Palace', 'Hawa Mahal and bazaars'], ['Departure', 'Shopping and drop'])]
  ];
  const pkgs = [];
  for (const [agency, title, destination, description, price, s, e, seatLimit, itinerary] of defs)
    pkgs.push(await Package.create({ agency: agency._id, title, destination, description, price, startDate: days(s), endDate: days(e), seatLimit, itinerary }));

  const book = async (t, p, seats) => {
    await Package.updateOne({ _id: p._id }, { $inc: { bookedSeats: seats } });
    return Booking.create({ traveller: t._id, package: p._id, seats, totalPrice: seats * p.price });
  };
  await book(t1, pkgs[0], 2); await book(t1, pkgs[2], 3); await book(t2, pkgs[0], 1); await book(t2, pkgs[3], 4);
  await Review.create([
    { user: t1._id, package: pkgs[0]._id, rating: 5, comment: 'Amazing trip, well organised!' },
    { user: t2._id, package: pkgs[0]._id, rating: 4, comment: 'Great views, a bit cold.' },
    { user: t1._id, package: pkgs[2]._id, rating: 5, comment: 'Houseboat was the highlight.' },
    { user: t2._id, package: pkgs[3]._id, rating: 3, comment: 'Good, but crowded beaches.' }
  ]);

  console.log('Seed complete.\nLogins:\n admin@travelmate.com / admin123\n agency1@travelmate.com / agency123\n agency2@travelmate.com / agency123\n traveller1@travelmate.com / travel123\n traveller2@travelmate.com / travel123');
  await mongoose.disconnect();
})();
