import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import Header from "../components/Header";
import BatchResult from "../components/BatchResult";
import { formatBatch, formatEvent, getReadContract } from "../lib/contract";

export default function VerifyPage() {
  const { batchId } = useParams();
  const [batch, setBatch] = useState(null);
  const [events, setEvents] = useState([]);
  const [status, setStatus] = useState("Loading verification data...");

  useEffect(() => {
    let ignore = false;

    async function loadBatch() {
      try {
        const contract = getReadContract();
        const [rawBatch, rawEvents] = await Promise.all([
          contract.getBatch(batchId),
          contract.getBatchEvents(batchId)
        ]);

        if (!ignore) {
          setBatch(formatBatch(rawBatch));
          setEvents(rawEvents.map(formatEvent));
          setStatus("Verified on local blockchain.");
        }
      } catch (error) {
        if (!ignore) {
          setStatus(error?.shortMessage || error?.reason || error?.message || "Batch could not be verified.");
        }
      }
    }

    loadBatch();
    return () => {
      ignore = true;
    };
  }, [batchId]);

  return (
    <div className="app-shell">
      <Header />
      <main>
        <section className="hero compact-hero">
          <div>
            <span className="eyebrow">Public verification</span>
            <h1>Batch {batchId}</h1>
            <p>{status}</p>
          </div>
          <Link className="secondary-link" to="/">Back to dashboard</Link>
        </section>
        <BatchResult batch={batch} events={events} />
      </main>
    </div>
  );
}
