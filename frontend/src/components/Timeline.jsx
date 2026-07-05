import React from "react";
import { formatTimestamp, shortAddress } from "../lib/contract";

export default function Timeline({ events }) {
  if (!events.length) {
    return <p className="muted">No traceability events have been registered yet.</p>;
  }

  return (
    <div className="timeline">
      {events.map((event, index) => (
        <article className="timeline-item" key={`${event.eventType}-${event.timestamp}-${index}`}>
          <div className="timeline-dot" />
          <div className="timeline-card">
            <div className="timeline-topline">
              <span className="event-badge">{event.eventType}</span>
              <time>{formatTimestamp(event.timestamp)}</time>
            </div>
            <h3>{event.actorName}</h3>
            <p>{event.location}</p>
            <dl className="detail-grid compact">
              <div>
                <dt>Document hash</dt>
                <dd>{event.documentHash}</dd>
              </div>
              <div>
                <dt>Sender</dt>
                <dd title={event.sender}>{shortAddress(event.sender)}</dd>
              </div>
            </dl>
          </div>
        </article>
      ))}
    </div>
  );
}
