import { NavLink } from "react-router-dom";
import { Ticket, MapPin, Wallet } from "lucide-react";

export default function Navbar({ wallet, account, setAccount }) {
  return (
    <header className="navbar">
      <div className="container nav-inner">

        <NavLink to="/" className="brand">
          <Ticket size={30} strokeWidth={2.5} />
          <span>TrueTicket</span>
        </NavLink>

        <div className="location">
          <MapPin size={17} />
          Jaipur
        </div>

        <nav className="nav-links">
          <NavLink to="/">Discover</NavLink>
          <NavLink to="/marketplace">Resale</NavLink>
          <NavLink to="/tickets">My Tickets</NavLink>
          <NavLink to="/verify">Gate Entry</NavLink>
        </nav>

        <div className="wallet">
          <Wallet size={18} />

          <select
            value={account}
            onChange={(e) => setAccount(Number(e.target.value))}
          >
            <option value={1}>Buyer A</option>
            <option value={2}>Buyer B</option>
            <option value={0}>Admin</option>
          </select>

          <span>
            {wallet ? `${wallet.balance} ETH` : "Connecting..."}
          </span>
        </div>

      </div>
    </header>
  );
}