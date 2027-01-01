import { useEffect, useRef } from "react";
import { topicName } from "../lib/topics.js";

// One big button for each section. Only one section is open at a time, and a
// closed section still shows the topic that was chosen in it.
export function TopicSections({ sections, open, setOpen, selected, renderTopic }) {
  const openRef = useRef(null);
  // Opening a section closes the one above it, so keep the new heading on the screen
  useEffect(() => {
    const el = openRef.current;
    if (el && el.getBoundingClientRect().top < 0) el.scrollIntoView({ block: "start" });
  }, [open]);
  return (
    <div className="topic-sections">
      {sections.map(({ id, name, emoji, accent, topics }) => {
        const isOpen = open === id;
        const chosen = topics.some(([k]) => k === selected);
        return (
          <div key={id} ref={isOpen ? openRef : null} className={"topic-sec" + (isOpen ? " open" : "") + (chosen ? " chosen" : "")} style={{ "--acc": accent }}>
            <button className="topic-sec-head" aria-expanded={isOpen} aria-controls={`topics-${id}`} onClick={() => setOpen(isOpen ? "" : id)}>
              <span className="topic-sec-ico" aria-hidden="true">{emoji}</span>
              <span className="topic-sec-text">
                <span className="topic-sec-name">{name}</span>
                <span className="topic-sec-sub">{chosen && !isOpen ? <b>✓ {topicName(selected)}</b> : `${topics.length} ${id === "songs" ? "songs" : id === "pictures" ? (topics.length === 1 ? "level" : "levels") : "topics"}`}</span>
              </span>
              <svg className="topic-sec-arrow" viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M5 9l7 7 7-7" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" /></svg>
            </button>
            {isOpen && <div id={`topics-${id}`} className="topic-sec-body">{topics.map(renderTopic)}</div>}
          </div>
        );
      })}
    </div>
  );
}

// "Your topic", next to the Start button
export function ChosenTopic({ topic }) {
  return (
    <p style={{ fontSize: "0.95rem", color: "var(--ink-soft)", marginBottom: "0.6rem", textAlign: "center" }}>
      {topic ? <>Your topic: <strong style={{ color: "var(--ink)" }}>{topicName(topic)}</strong></> : "Choose a topic to start."}
    </p>
  );
}
