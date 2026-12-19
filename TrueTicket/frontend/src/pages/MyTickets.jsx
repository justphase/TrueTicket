import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { QRCodeSVG } from "qrcode.react";
import { ethers } from "ethers";

import {
  getContract,
  getAllTickets,
  getWallet,
} from "../blockchain/blockchain";

export default function MyTickets({ account, refresh }) {
  const [tickets, setTickets] = useState([]);
  const [prices, setPrices] = useState({});
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [balance, setBalance] = useState("0");

  const location = useLocation();

  async function loadTickets() {
    try {
      const wallet = await getWallet(account);
      const contract = await getContract(account);
      const data = await getAllTickets(account);

      setTickets(
        data.filter(
          (t) =>
            t.owner.toLowerCase() === wallet.address.toLowerCase()
        )
      );

      const amount = await contract.balances(wallet.address);

      setBalance(ethers.formatEther(amount));
    } catch {
      setError("Unable to load tickets");
    }
  }

  useEffect(() => {
    loadTickets();
  }, [account]);

  async function performAction(action, success) {
    if (busy) return;

    try {
      setBusy(true);
      setMessage("");
      setError("");

      const contract = await getContract(account);
      const tx = await action(contract);

      await tx.wait();

      setMessage(success);
      await loadTickets();
      await refresh();
    } catch (err) {
      console.error(err);
      setError(
        err.reason ||
        "Transaction rejected. Check price and ticket status."
      );
    } finally {
      setBusy(false);
    }
  }

  function sellTicket(ticket) {
    const price = prices[ticket.id];

    if (!price || Number(price) <= 0) {
      setError("Enter a valid price");
      return;
    }

    performAction(
      (contract) =>
        contract.listForResale(
          ticket.id,
          ethers.parseEther(price)
        ),
      "Ticket listed successfully!"
    );
  }

  return (
    <main className="container inner-page">

      <p className="eyebrow">YOUR DIGITAL WALLET</p>

      <h1 className="page-heading">My tickets</h1>

      {location.state?.hash && (
        <div className="good-message">
          Booking confirmed!
          <p className="hash">
            Transaction hash — {location.state.hash}
          </p>
        </div>
      )}

      {message && <div className="good-message">{message}</div>}
      {error && <div className="bad-message">{error}</div>}

      {Number(balance) > 0 && (
        <div className="white-panel payout">
          <h3>Available earnings — {balance} ETH</h3>

          <button
            className="primary-btn"
            disabled={busy}
            onClick={() =>
              performAction(
                (contract) => contract.withdraw(),
                "Funds withdrawn successfully!"
              )
            }
          >
            Withdraw funds
          </button>
        </div>
      )}

      {tickets.length === 0 && (
        <div className="empty-state">
          No tickets found in this wallet.
        </div>
      )}

      <div className="ticket-grid">

        {tickets.map((ticket) => {

          const qrData = JSON.stringify({
            id: ticket.id,
            owner: ticket.owner,
          });

          return (
            <article className="digital-ticket" key={ticket.id}>

              <div className="ticket-top">
                <span>TrueTicket</span>

                <span>
                  {ticket.used
                    ? "USED"
                    : ticket.forSale
                    ? "FOR SALE"
                    : "VALID"}
                </span>
              </div>

              <div className="ticket-content">

                <h2>{ticket.name}</h2>

                <div className="ticket-data">
                  <div>
                    <small>TICKET ID</small>
                    <strong>#{ticket.id}</strong>
                  </div>

                  <div>
                    <small>SEAT</small>
                    <strong>{ticket.seat}</strong>
                  </div>

                  <div>
                    <small>PRICE</small>
                    <strong>{ticket.price} ETH</strong>
                  </div>
                </div>

                <p className="hash">{ticket.owner}</p>

                <div className="qr-area">
                  <QRCodeSVG
                    value={qrData}
                    size={155}
                    level="M"
                  />

                  <p>Show this QR at the entrance</p>

                  <button
                    className="text-btn"
                    onClick={async () => {
                      try {
                        await navigator.clipboard.writeText(qrData);
                        setMessage("Ticket code copied!");
                      } catch {
                        window.prompt("Copy ticket code", qrData);
                      }
                    }}
                  >
                    Copy ticket code
                  </button>
                </div>

                {!ticket.used && !ticket.forSale && (
                  <>
                    <p className="limit">
                      Maximum resale price —{" "}
                      {ethers.formatEther(
                        ethers.parseEther(ticket.price) * 110n / 100n
                      )} ETH
                    </p>

                    <input
                      className="form-input"
                      type="number"
                      step="0.001"
                      placeholder="Enter resale price in ETH"
                      value={prices[ticket.id] || ""}
                      onChange={(e) =>
                        setPrices({
                          ...prices,
                          [ticket.id]: e.target.value,
                        })
                      }
                    />

                    <button
                      disabled={busy}
                      className="primary-btn"
                      onClick={() => sellTicket(ticket)}
                    >
                      List for resale
                    </button>
                  </>
                )}

                {ticket.forSale && (
                  <>
                    <p className="limit">
                      Listed for {ticket.resalePrice} ETH
                    </p>

                    <button
                      disabled={busy}
                      className="primary-btn"
                      onClick={() =>
                        performAction(
                          (contract) =>
                            contract.cancelResale(ticket.id),
                          "Listing cancelled"
                        )
                      }
                    >
                      Cancel listing
                    </button>
                  </>
                )}

              </div>
            </article>
          );
        })}
      </div>
    </main>
  );
}