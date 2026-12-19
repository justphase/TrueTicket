import { useState } from "react";
import { Link } from "react-router-dom";

import {
  Search,
  ArrowUpRight,
  ArrowRight,
  MapPin,
  ShieldCheck,
  Music,
  Mic,
  Trophy,
  GraduationCap,
  LayoutGrid,
  BriefcaseBusiness,
} from "lucide-react";

import { motion } from "framer-motion";

const details = {
  1: {
    category: "College Fest",
    date: "FEB 14",
    venue: "Anand ICE, Jaipur",
    image:
      "https://images.unsplash.com/photo-1501386761578-eac5c94b800a?w=1200&auto=format&fit=crop",
  },
  2: {
    category: "Music",
    date: "FEB 21",
    venue: "JECC, Jaipur",
    image:
      "https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?w=1200&auto=format&fit=crop",
  },
  3: {
    category: "Music",
    date: "MAR 06",
    venue: "Jawahar Kala Kendra",
    image:
      "https://images.unsplash.com/photo-1506157786151-b8491531f063?w=1200&auto=format&fit=crop",
  },
  4: {
    category: "Comedy",
    date: "MAR 12",
    venue: "Birla Auditorium",
    image:
      "https://images.unsplash.com/photo-1524368535928-5b5e00ddc76b?w=1200&auto=format&fit=crop",
  },
  5: {
    category: "Sports",
    date: "MAR 18",
    venue: "SMS Stadium",
    image:
      "https://images.unsplash.com/photo-1531415074968-036ba1b575da?w=1200&auto=format&fit=crop",
  },
  6: {
    category: "Business",
    date: "MAR 25",
    venue: "Jaipur Exhibition Centre",
    image:
      "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=1200&auto=format&fit=crop",
  },
};

const categories = [
  { name: "All Events", icon: LayoutGrid },
  { name: "Music", icon: Music },
  { name: "Comedy", icon: Mic },
  { name: "Sports", icon: Trophy },
  { name: "College Fest", icon: GraduationCap },
  { name: "Business", icon: BriefcaseBusiness },
];

export default function Home({ events, loading, error }) {
  const [category, setCategory] = useState("All Events");
  const [search, setSearch] = useState("");

  const filtered = events.filter((event) => {
    const info = details[event.id];

    return (
      (category === "All Events" ||
        category === info?.category) &&
      event.name.toLowerCase().includes(search.toLowerCase())
    );
  });

  return (
    <main className="container">

      <section className="intro">
        <div>
          <p className="eyebrow">EXPLORE JAIPUR</p>

          <h1>
            Find your next <em>plan.</em>
          </h1>
        </div>

        <div className="search-box">
          <Search size={20} />

          <input
            placeholder="Search for events"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </section>

      <motion.section
        className="hero"
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="hero-content">

          <div className="featured">
            FEATURED EVENT
          </div>

          <h2>ECHONA<br />2027</h2>

          <p>
            Music, culture and a campus coming alive.
          </p>

          <div className="hero-meta">
            14 FEB 2027 &nbsp; / &nbsp; ANAND ICE, JAIPUR
          </div>

          <Link to="/event/1" className="hero-button">
            Explore event
            <ArrowUpRight size={20} />
          </Link>
        </div>

        <div className="hero-number">01 / 06</div>
      </motion.section>

      <section className="categories">
        {categories.map(({ name, icon: Icon }) => (
          <button
            key={name}
            className={
              category === name
                ? "category selected"
                : "category"
            }
            onClick={() => setCategory(name)}
          >
            <Icon size={18} />
            {name}
          </button>
        ))}
      </section>

      <section className="event-section">

        <div className="section-title">
          <h2>Upcoming events</h2>
          <span>{filtered.length} events</span>
        </div>

        {loading && (
          <p className="status">
            Loading events from blockchain...
          </p>
        )}

        {error && (
          <p className="error">{error}</p>
        )}

        {!loading && !error && filtered.length === 0 && (
          <p className="status">No matching events found.</p>
        )}

        <div className="event-grid">
          {filtered.map((event, index) => {
            const info = details[event.id] || details[1];

            return (
              <motion.article
                key={event.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.06 }}
              >
                <Link
                  to={`/event/${event.id}`}
                  className="event-card"
                >
                  <div className="event-image">
                    <img
                      src={info.image}
                      alt={event.name}
                    />

                    <div className="date-tag">
                      <span>{info.date.split(" ")[0]}</span>
                      <strong>{info.date.split(" ")[1]}</strong>
                    </div>
                  </div>

                  <div className="card-body">
                    <p className="event-category">
                      {info.category}
                    </p>

                    <h3>{event.name}</h3>

                    <p className="venue">
                      <MapPin size={15} />
                      {info.venue}
                    </p>

                    <div className="card-footer">
                      <div>
                        <strong>{event.price} ETH</strong>

                        <p>
                          {event.totalSeats - event.soldSeats}
                          {" "}seats left
                        </p>
                      </div>

                      <div className="arrow">
                        <ArrowRight size={20} />
                      </div>
                    </div>
                  </div>
                </Link>
              </motion.article>
            );
          })}
        </div>
      </section>

      <section className="trust-section">
        <ShieldCheck size={35} />

        <div>
          <h3>Your ticket. Your ownership.</h3>

          <p>
            Blockchain-recorded ownership, protected resale
            prices and single-use entry verification.
          </p>
        </div>
      </section>

      <footer>
        <strong>TrueTicket</strong>
        <span>Built by Aaditya Mishra</span>
        <span>Local Ethereum Demo</span>
      </footer>

    </main>
  );
}