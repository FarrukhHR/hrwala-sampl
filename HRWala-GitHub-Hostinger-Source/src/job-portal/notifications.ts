type NotificationRole = "candidate" | "employer";
type NotificationKind = "messages" | "applications" | "team";

let audioContext: AudioContext | null = null;
let soundPrimed = false;

function readSetting(role: NotificationRole, key: string, fallback: boolean) {
  try {
    const storageKey = role === "candidate" ? "hrwala-settings" : "hrwala-employer-settings";
    const settings = JSON.parse(localStorage.getItem(storageKey) || "{}");
    return typeof settings[key] === "boolean" ? settings[key] : fallback;
  } catch {
    return fallback;
  }
}

export function notificationEnabled(role: NotificationRole, kind: NotificationKind) {
  if (kind === "team") return true;
  if (role === "candidate") {
    return kind === "messages"
      ? readSetting(role, "messages", true) && readSetting(role, "conversationNotifications", true)
      : readSetting(role, "application", true);
  }
  return kind === "messages"
    ? readSetting(role, "candidateMessages", true) &&
        readSetting(role, "conversationNotifications", true)
    : readSetting(role, "newApplications", true);
}

export function soundEnabled(role: NotificationRole) {
  return readSetting(role, "notificationSound", true);
}

function getAudioContext() {
  if (!audioContext) {
    const AudioContextClass =
      window.AudioContext ||
      (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextClass) return null;
    audioContext = new AudioContextClass();
  }
  return audioContext;
}

export function primeNotificationSound() {
  if (soundPrimed) return;
  const context = getAudioContext();
  if (!context) return;
  soundPrimed = true;
  void context.resume().catch(() => {});
}

export async function playNotificationSound(role: NotificationRole, kind: NotificationKind) {
  if (!notificationEnabled(role, kind) || !soundEnabled(role)) {
    return;
  }
  const context = getAudioContext();
  if (!context) return;
  try {
    await context.resume();
    const start = context.currentTime;
    const gain = context.createGain();
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(0.055, start + 0.018);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.42);
    gain.connect(context.destination);

    [659.25, 880].forEach((frequency, index) => {
      const oscillator = context.createOscillator();
      oscillator.type = "sine";
      oscillator.frequency.setValueAtTime(frequency, start + index * 0.11);
      oscillator.connect(gain);
      oscillator.start(start + index * 0.11);
      oscillator.stop(start + 0.24 + index * 0.11);
    });
  } catch {
    // Browser audio policies may block a tone until the next user interaction.
  }
}

export function installNotificationSoundPrimer() {
  if (typeof window === "undefined") return;
  const prime = () => primeNotificationSound();
  window.addEventListener("pointerdown", prime, { once: true });
  window.addEventListener("keydown", prime, { once: true });
}
