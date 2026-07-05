import React, { useState } from "react";
import Header from "../components/Header";
import BatchResult from "../components/BatchResult";
import { formatBatch, formatEvent, getReadContract, getWriteContract, registryAddress } from "../lib/contract";
import logoUrl from "../assets/mateonchainlogo.png";

const eventTypes = ["HARVESTED", "DRIED", "MILLED", "CERTIFIED", "PACKAGED", "EXPORTED"];

const initialBatchForm = {
  batchId: "",
  productName: "",
  origin: "",
  producerName: ""
};

const initialEventForm = {
  batchId: "",
  eventType: "HARVESTED",
  actorName: "",
  location: "",
  documentHash: ""
};

export default function App() {
  const [batchForm, setBatchForm] = useState(initialBatchForm);
  const [eventForm, setEventForm] = useState(initialEventForm);
  const [verifyBatchId, setVerifyBatchId] = useState("");
  const [verifiedBatch, setVerifiedBatch] = useState(null);
  const [verifiedEvents, setVerifiedEvents] = useState([]);
  const [status, setStatus] = useState({ type: "info", message: "Connect MetaMask to the local Hardhat network for write actions." });
  const [isLoading, setIsLoading] = useState(false);

  function updateBatchForm(event) {
    setBatchForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  function updateEventForm(event) {
    setEventForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  async function createBatch(event) {
    event.preventDefault();
    setIsLoading(true);
    setStatus({ type: "info", message: "Submitting batch creation transaction..." });

    try {
      const contract = await getWriteContract();
      const tx = await contract.createBatch(
        batchForm.batchId.trim(),
        batchForm.productName.trim(),
        batchForm.origin.trim(),
        batchForm.producerName.trim()
      );
      await tx.wait();
      setStatus({ type: "success", message: `Batch ${batchForm.batchId} created.` });
      setEventForm((current) => ({ ...current, batchId: batchForm.batchId }));
      setVerifyBatchId(batchForm.batchId);
      setBatchForm(initialBatchForm);
    } catch (error) {
      setStatus({ type: "error", message: readableError(error) });
    } finally {
      setIsLoading(false);
    }
  }

  async function addTraceabilityEvent(event) {
    event.preventDefault();
    setIsLoading(true);
    setStatus({ type: "info", message: "Submitting traceability event transaction..." });

    try {
      const contract = await getWriteContract();
      const tx = await contract.addTraceabilityEvent(
        eventForm.batchId.trim(),
        eventForm.eventType,
        eventForm.actorName.trim(),
        eventForm.location.trim(),
        eventForm.documentHash.trim()
      );
      await tx.wait();
      setStatus({ type: "success", message: `${eventForm.eventType} event added to ${eventForm.batchId}.` });
      setVerifyBatchId(eventForm.batchId);
      await verifyBatch(eventForm.batchId);
      setEventForm((current) => ({ ...initialEventForm, batchId: current.batchId }));
    } catch (error) {
      setStatus({ type: "error", message: readableError(error) });
    } finally {
      setIsLoading(false);
    }
  }

  async function verifyBatch(batchIdOverride) {
    const batchId = (batchIdOverride || verifyBatchId).trim();
    if (!batchId) {
      setStatus({ type: "error", message: "Enter a batch ID to verify." });
      return;
    }

    setIsLoading(true);
    setStatus({ type: "info", message: `Reading ${batchId} from the local blockchain...` });

    try {
      const contract = getReadContract();
      const [rawBatch, rawEvents] = await Promise.all([
        contract.getBatch(batchId),
        contract.getBatchEvents(batchId)
      ]);
      setVerifiedBatch(formatBatch(rawBatch));
      setVerifiedEvents(rawEvents.map(formatEvent));
      setStatus({ type: "success", message: `Batch ${batchId} verified.` });
    } catch (error) {
      setVerifiedBatch(null);
      setVerifiedEvents([]);
      setStatus({ type: "error", message: readableError(error) });
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="app-shell">
      <Header />

      <main>
        <section className="hero">
          <div>
            <span className="eyebrow">B2B2C traceability MVP</span>
            <h1>Yerba mate provenance, anchored on-chain.</h1>
            <p>
              Register a batch, append verified supply-chain milestones and generate a public QR verification link for consumers, certifiers and buyers.
            </p>
          </div>
          <div className="hero-panel brand-panel">
            <div className="logo-showcase">
              <img src={logoUrl} alt="MateOnChain leaf and blockchain logo" />
            </div>
            <div>
              <span>Local registry contract</span>
              <strong>{registryAddress || "Not deployed yet"}</strong>
            </div>
          </div>
        </section>

        <div className={`status-banner ${status.type}`}>{isLoading ? "Working... " : ""}{status.message}</div>

        <section className="dashboard-grid">
          <form className="card" onSubmit={createBatch}>
            <span className="card-number">01</span>
            <h2>Register Batch</h2>
            <label>Batch ID<input name="batchId" value={batchForm.batchId} onChange={updateBatchForm} placeholder="MATE-2026-001" required /></label>
            <label>Product name<input name="productName" value={batchForm.productName} onChange={updateBatchForm} placeholder="Premium Organic Yerba Mate" required /></label>
            <label>Origin<input name="origin" value={batchForm.origin} onChange={updateBatchForm} placeholder="Misiones, Argentina" required /></label>
            <label>Producer name<input name="producerName" value={batchForm.producerName} onChange={updateBatchForm} placeholder="Cooperativa Verde" required /></label>
            <button type="submit" disabled={isLoading}>Create Batch</button>
          </form>

          <form className="card" onSubmit={addTraceabilityEvent}>
            <span className="card-number">02</span>
            <h2>Add Traceability Event</h2>
            <label>Batch ID<input name="batchId" value={eventForm.batchId} onChange={updateEventForm} placeholder="MATE-2026-001" required /></label>
            <label>Event type<select name="eventType" value={eventForm.eventType} onChange={updateEventForm}>{eventTypes.map((type) => <option key={type}>{type}</option>)}</select></label>
            <label>Actor name<input name="actorName" value={eventForm.actorName} onChange={updateEventForm} placeholder="Secadero Norte" required /></label>
            <label>Location<input name="location" value={eventForm.location} onChange={updateEventForm} placeholder="Oberá, Misiones" required /></label>
            <label>Document hash<input name="documentHash" value={eventForm.documentHash} onChange={updateEventForm} placeholder="hash_sample_drying_001" required /></label>
            <button type="submit" disabled={isLoading}>Add Event</button>
          </form>

          <form className="card verify-card" onSubmit={(event) => { event.preventDefault(); verifyBatch(); }}>
            <span className="card-number">03</span>
            <h2>Verify Batch</h2>
            <label>Batch ID<input value={verifyBatchId} onChange={(event) => setVerifyBatchId(event.target.value)} placeholder="MATE-2026-001" required /></label>
            <button type="submit" disabled={isLoading}>Verify</button>
            <p className="muted">Public reads use the local Hardhat RPC. No wallet is required for verification.</p>
          </form>
        </section>

        <BatchResult batch={verifiedBatch} events={verifiedEvents} />
      </main>
    </div>
  );
}

function readableError(error) {
  return error?.shortMessage || error?.reason || error?.message || "Unexpected error";
}
