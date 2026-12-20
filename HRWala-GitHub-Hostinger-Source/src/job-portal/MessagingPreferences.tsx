import "./messaging-preferences.css";

type Props = {
  conversationNotifications: boolean;
  notificationSound: boolean;
  enterToSend: boolean;
  onChange: (patch: {
    conversationNotifications?: boolean;
    notificationSound?: boolean;
    enterToSend?: boolean;
  }) => void;
};
export default function MessagingPreferences({
  conversationNotifications,
  notificationSound,
  enterToSend,
  onChange,
}: Props) {
  return (
    <section className="messaging-preferences" aria-label="Sound and messaging settings">
      <h3>In-app Sound &amp; Messaging</h3>
      {[
        {
          key: "conversationNotifications" as const,
          title: "Conversation notifications",
          description: "Show a notification when you receive a new message.",
          checked: conversationNotifications,
        },
        {
          key: "notificationSound" as const,
          title: "Notification sound",
          description: "Play a sound when a new notification arrives.",
          checked: notificationSound,
        },
        {
          key: "enterToSend" as const,
          title: "Press Enter to send message",
          description: "Use Shift + Enter to start a new line.",
          checked: enterToSend,
        },
      ].map((row) => (
        <label className="messaging-preference-row" key={row.key}>
          <span className="messaging-preference-copy">
            <strong>{row.title}</strong>
            <small>{row.description}</small>
          </span>
          <span className="messaging-preference-switch">
            <input
              type="checkbox"
              role="switch"
              aria-label={row.title}
              checked={row.checked}
              onChange={(event) => onChange({ [row.key]: event.target.checked })}
            />
            <span aria-hidden="true" />
          </span>
        </label>
      ))}
    </section>
  );
}
