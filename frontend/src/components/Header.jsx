import React from "react";
import { Link } from "react-router-dom";
import logoUrl from "../assets/mateonchainlogo.png";

export default function Header() {
  return (
    <header className="site-header">
      <Link className="brand" to="/">
        <span className="brand-logo-chip">
          <img src={logoUrl} alt="MateOnChain logo" />
        </span>
        <span>
          <strong>MateOnChain</strong>
          <small>Verifiable traceability from harvest to cup.</small>
        </span>
      </Link>
      <span className="network-pill">Local EVM demo</span>
    </header>
  );
}
