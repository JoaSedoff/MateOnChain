import React from "react";
import { QRCodeCanvas } from "qrcode.react";
import Timeline from "./Timeline";
import { formatTimestamp } from "../lib/contract";

export default function BatchResult({ batch, events }) {
  if (!batch) return null;

  const verifyUrl = `${window.location.origin}/verify/${encodeURIComponent(batch.batchId)}`;

  return (
    <section className="card result-card">
      <div className="result-heading">
        <div>
          <span className="eyebrow">Verified batch</span>
          <h2>{batch.batchId}</h2>
          <p>{batch.productName}</p>
        </div>
        <div className="qr-card">
          <QRCodeCanvas value={verifyUrl} size={118} includeMargin />
          <small>Scan to verify</small>
        </div>
      </div>

      <dl className="detail-grid">
        <div>
          <dt>Origin</dt>
          <dd>{batch.origin}</dd>
        </div>
        <div>
          <dt>Producer</dt>
          <dd>{batch.producerName}</dd>
        </div>
        <div>
          <dt>Created</dt>
          <dd>{formatTimestamp(batch.createdAt)}</dd>
        </div>
        <div>
          <dt>Events</dt>
          <dd>{events.length}</dd>
        </div>
      </dl>

      <h2 className="section-title">Traceability timeline</h2>
      <Timeline events={events} />
    </section>
  );
}
