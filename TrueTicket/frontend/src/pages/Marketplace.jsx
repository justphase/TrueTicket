import { useEffect, useState } from "react";
import { ethers } from "ethers";
import { useNavigate } from "react-router-dom";

import {
  getAllTickets,
  getContract,
  getWallet,
} from "../blockchain/blockchain";

export default function Marketplace({ account, refresh }) {
  const [tickets, setTickets] = useState([]);
  const [address, setAddress] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const navigate = useNavigate();

  async function load() {
    try {
      const data = await getAllTickets(account);
      const wallet = await getWallet(account);

      setAddress(wallet.address);

      setTickets(
        data.filter((ticket) => ticket.forSale && !ticket.used)
      );
    } catch {
      setError("Unable to load resale tickets");
    }
  }

  useEffect(() => {
    load();
  }, [account]);

  async function buy(ticket) {
    try {
      setBusy(true);
      setError("");

      const contract = await getContract(account);

      const tx = await contract.buyResaleTicket(ticket.id, {
        value: ethers.parseEther(ticket.resalePrice),
      });

      await tx.wait();

      await refresh();

      navigate("/tickets", {
        state: { hash: tx.hash },
      });
    } catch (err) {
      console.error(err);
      setError("Purchase failed. Check ticket availability.");
      await load();
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="container inner-page">

      <p className="eyebrow">FAIR PRICE MARKETPLACE</p>

      <h1 className="page-heading">Resale tickets</h1>

      <div className="good-message">
        Price protection enabled. Resale prices cannot exceed
        110% of the original ticket price.
      </div>

      {error && <div className="bad-message">{error}</div>}

      {tickets.length === 0 && (
        <div className="empty-state">
          No tickets currently available for resale.
        </div>
      )}

      <div className="ticket-grid">

        {tickets.map((ticket) => (
          <div className="white-panel" key={ticket.id}>

            <p className="eyebrow">
              VERIFIED LISTING #{ticket.id}
            </p>

            <h2>{ticket.name}</h2>

            <div className="info-row">
              <span>Seat</span>
              <strong>{ticket.seat}</strong>
            </div>

            <div className="info-row">
              <span>Original price</span>
              <strong>{ticket.price} ETH</strong>
            </div>

            <div className="info-row">
              <span>Resale price</span>
              <strong>{ticket.resalePrice} ETH</strong>
            </div>

            <p className="hash">
              Seller — {ticket.owner}
            </p>

            <button
              className="primary-btn"
              disabled={
                busy ||
                address.toLowerCase() === ticket.owner.toLowerCase()
              }
              onClick={() => buy(ticket)}
            >
              {address.toLowerCase() === ticket.owner.toLowerCase()
                ? "Your listing"
                : "Buy ticket"}
            </button>

          </div>
        ))}

      </div>
    </main>
  );
}