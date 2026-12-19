import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ethers } from "ethers";
import { getContract } from "../blockchain/blockchain";
import { ArrowLeft, ShieldCheck } from "lucide-react";

export default function EventDetails({ account, refresh }) {
  const { id } = useParams();
  const navigate = useNavigate();

  const [event, setEvent] = useState(null);
  const [booked, setBooked] = useState([]);
  const [seat, setSeat] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function loadEvent() {
    try {
      const contract = await getContract(account);
      const data = await contract.events(id);

      if (!data.name) {
        setError("Event not found");
        return;
      }

      const total = Number(data.totalSeats);

      const seats = await Promise.all(
        Array.from({ length: total }, (_, i) =>
          contract.bookedSeats(id, i + 1)
        )
      );

      setEvent({
        name: data.name,
        price: data.price,
        total,
      });

      setBooked(seats);
    } catch {
      setError("Unable to load event");
    }
  }

  useEffect(() => {
    setSeat(null);
    loadEvent();
  }, [id, account]);

  async function buyTicket() {
    if (!seat || loading) return;

    try {
      setLoading(true);
      setError("");

      const contract = await getContract(account);

      const tx = await contract.buyTicket(id, seat, {
        value: event.price,
      });

      await tx.wait();

      await refresh();

      navigate("/tickets", {
        state: { hash: tx.hash },
      });
    } catch (err) {
      console.error(err);
      setError("Booking failed. Check seat availability.");
      await loadEvent();
      setSeat(null);
    } finally {
      setLoading(false);
    }
  }

  if (!event)
    return (
      <div className="container status">
        {error || "Loading event..."}
      </div>
    );

  return (
    <main className="container inner-page">

      <button className="back-btn" onClick={() => navigate("/")}>
        <ArrowLeft size={18} /> Back to events
      </button>

      <p className="eyebrow">BOOK YOUR EXPERIENCE</p>

      <h1 className="page-heading">{event.name}</h1>

      <div className="booking-layout">

        <div className="white-panel">

          <h2>Select your seat</h2>

          <div className="stage">STAGE</div>

          <div className="seat-grid">
            {Array.from({ length: event.total }, (_, i) => (
              <button
                key={i}
                disabled={booked[i] || loading}
                className={
                  booked[i]
                    ? "seat booked"
                    : seat === i + 1
                    ? "seat chosen"
                    : "seat"
                }
                onClick={() => setSeat(i + 1)}
              >
                {i + 1}
              </button>
            ))}
          </div>

          <div className="legend">
            <span>⚪ Available</span>
            <span>🟢 Selected</span>
            <span>⬛ Booked</span>
          </div>

        </div>

        <div className="white-panel summary">

          <h2>Booking summary</h2>

          <div className="info-row">
            <span>Event</span>
            <strong>{event.name}</strong>
          </div>

          <div className="info-row">
            <span>Seat number</span>
            <strong>{seat || "Select a seat"}</strong>
          </div>

          <div className="info-row">
            <span>Ticket price</span>
            <strong>
              {ethers.formatEther(event.price)} ETH
            </strong>
          </div>

          <div className="info-row">
            <span>Network</span>
            <strong>Hardhat</strong>
          </div>

          <button
            className="primary-btn"
            disabled={!seat || loading}
            onClick={buyTicket}
          >
            {loading ? "Confirming transaction..." : "Confirm booking"}
          </button>

          <p className="small-note">
            <ShieldCheck size={17} />
            Ownership recorded on blockchain
          </p>

          {error && <p className="bad-message">{error}</p>}

        </div>

      </div>
    </main>
  );
}