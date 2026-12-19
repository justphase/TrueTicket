import { useEffect, useState, useCallback } from "react";
import { Routes, Route } from "react-router-dom";

import Navbar from "./components/navbar";
import Home from "./pages/Home";
import EventDetails from "./pages/EventDetails";
import MyTickets from "./pages/MyTickets";
import Marketplace from "./pages/Marketplace";
import Verify from "./pages/Verify";

import {
  getEvents,
  getWallet,
} from "./blockchain/blockchain";

export default function App() {
  const [events, setEvents] = useState([]);
  const [account, setAccount] = useState(1);
  const [wallet, setWallet] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const refresh = useCallback(async () => {
    try {
      setError("");

      const [eventData, walletData] = await Promise.all([
        getEvents(),
        getWallet(account),
      ]);

      setEvents(eventData);
      setWallet(walletData);
    } catch (err) {
      console.error(err);
      setError("Blockchain connection failed.");
    } finally {
      setLoading(false);
    }
  }, [account]);

  useEffect(() => {
    setWallet(null);
    refresh();
  }, [refresh]);

  const props = { account, refresh };

  return (
    <>
      <Navbar
        wallet={wallet}
        account={account}
        setAccount={setAccount}
      />

      <Routes>
        <Route
          path="/"
          element={
            <Home
              events={events}
              loading={loading}
              error={error}
            />
          }
        />

        <Route
          path="/event/:id"
          element={<EventDetails key={account} {...props} />}
        />

        <Route
          path="/tickets"
          element={<MyTickets key={account} {...props} />}
        />

        <Route
          path="/marketplace"
          element={<Marketplace key={account} {...props} />}
        />

        <Route
          path="/verify"
          element={<Verify {...props} />}
        />
      </Routes>
    </>
  );
}