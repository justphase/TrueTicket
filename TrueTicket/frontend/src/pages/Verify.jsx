import { useState } from "react";
import { ScanLine } from "lucide-react";
import jsQR from "jsqr";

import { getContract } from "../blockchain/blockchain";

export default function Verify({ account, refresh }) {
  const [code, setCode] = useState("");
  const [result, setResult] = useState(null);
  const [busy, setBusy] = useState(false);

  async function readQR(e) {
    const file = e.target.files[0];

    if (!file) return;

    try {
      const image = await createImageBitmap(file);

      const canvas = document.createElement("canvas");
      const ctx = canvas.getContext("2d");

      canvas.width = image.width;
      canvas.height = image.height;

      ctx.drawImage(image, 0, 0);

      const data = ctx.getImageData(
        0, 0, canvas.width, canvas.height
      );

      const qr = jsQR(
        data.data,
        canvas.width,
        canvas.height
      );

      if (!qr) {
        throw new Error();
      }

      setCode(qr.data);
      setResult(null);
    } catch {
      setCode("");
      setResult({
        valid: false,
        text: "Unable to read QR code",
      });
    }

    e.target.value = "";
  }

  async function verify(checkIn = false) {
    setBusy(true);
    setResult(null);

    try {
      const data = JSON.parse(code);

      if (
        !Number.isSafeInteger(data.id) ||
        data.id < 1 ||
        typeof data.owner !== "string"
      ) {
        throw new Error("Invalid ticket code");
      }

      const contract = await getContract(account);

      const ticket = await contract.tickets(data.id);

      if (Number(ticket.id) === 0) {
        throw new Error("Ticket does not exist");
      }

      if (ticket.used) {
        throw new Error("Entry denied — Ticket already used");
      }

      if (
        ticket.owner.toLowerCase() !== data.owner.toLowerCase()
      ) {
        throw new Error("Ownership changed — Invalid QR");
      }

      const valid = await contract.verifyTicket(data.id);

      if (!valid) {
        throw new Error("Invalid ticket");
      }

      const event = await contract.events(ticket.eventId);

      if (checkIn) {
        if (account !== 0) {
          throw new Error("Switch to Admin account");
        }

        const tx = await contract.checkIn(data.id, data.owner);

        await tx.wait();

        await refresh();
      }

      setResult({
        valid: true,
        text: checkIn ? "Entry approved!" : "Valid ticket",
        event: event.name,
        seat: Number(ticket.seatNumber),
        id: data.id,
      });
    } catch (err) {
      setResult({
        valid: false,
        text:
          err instanceof SyntaxError
            ? "Invalid ticket code"
            : err.reason || err.message || "Verification failed",
      });
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="container inner-page">

      <p className="eyebrow">ENTRY MANAGEMENT</p>

      <h1 className="page-heading">Gate verification</h1>

      <div className="white-panel scanner">

        <ScanLine size={65} color="#116149" />

        <h2>Verify a ticket</h2>

        <p>Upload a ticket QR screenshot or paste its code.</p>

        <input
          type="file"
          accept="image/*"
          className="form-input"
          onChange={readQR}
        />

        <textarea
          className="form-input"
          placeholder="Paste ticket code here"
          value={code}
          onChange={(e) => {
            setCode(e.target.value);
            setResult(null);
          }}
        />

        <button
          className="primary-btn"
          disabled={busy || !code}
          onClick={() => verify(false)}
        >
          Verify ticket
        </button>

        <button
          className="primary-btn"
          disabled={busy || !code || account !== 0}
          onClick={() => verify(true)}
        >
          Approve entry
        </button>

        {account !== 0 && (
          <p className="limit">
            Switch to Admin to approve entry.
          </p>
        )}

        {result && (
          <div
            className={
              result.valid ? "good-message" : "bad-message"
            }
          >
            <h2>{result.text}</h2>

            {result.valid && (
              <p>
                {result.event} | Seat {result.seat} |
                Ticket #{result.id}
              </p>
            )}
          </div>
        )}

      </div>
    </main>
  );
}