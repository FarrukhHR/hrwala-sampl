import { useState } from "react";
import "./candidate-messages.css";

const conversations = [
  { company: "Hoverizon Tech Solutions", role: "Product Designer", message: "Please confirm your interview slot." },
  { company: "FameFing Technologies", role: "Product Designer", message: "Please confirm your interview slot." },
  { company: "Avari Hotels", role: "Product Designer", message: "Please confirm your interview slot." },
] as const;

export default function CandidateMessages() {
  const [selected, setSelected] = useState<number | null>(null);
  return (
    <section className="candidate-messages" aria-label="Employer Conversations">
      <h2>Employer Conversations</h2>
      <div className="candidate-messages-divider" />
      <div className="candidate-message-list">
        {conversations.map((conversation, index) => (
          <article className={`candidate-message-row${selected === index ? " is-open" : ""}`} key={conversation.company}>
            <div>
              <h3>{conversation.company}</h3>
              <p>{conversation.role} · {conversation.message}</p>
            </div>
            <button type="button" onClick={() => setSelected(current => current === index ? null : index)}>
              {selected === index ? "Close" : "View message"}
            </button>
            {selected === index && (
              <div className="candidate-message-detail">
                <strong>Interview invitation</strong>
                <p>Hi, we reviewed your profile and would like to schedule an interview. Please confirm a suitable time slot.</p>
              </div>
            )}
          </article>
        ))}
      </div>
    </section>
  );
}
