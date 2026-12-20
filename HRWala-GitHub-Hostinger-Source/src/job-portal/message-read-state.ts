type ReadableMessage = { id: string; applicationId: string; senderId: string; createdAt: string };
export function isUnreadMessage(
  message: ReadableMessage,
  userId: string,
  readMap: Record<string, string>,
): boolean {
  if (message.senderId === userId) return false;
  try {
    if (
      JSON.parse(localStorage.getItem(`hrwala-read-message-ids:${userId}`) || "[]").includes(
        message.id,
      )
    )
      return false;
  } catch {}
  const readAt = Date.parse(readMap[message.applicationId] || "");
  const sentAt = Date.parse(message.createdAt);
  return !Number.isFinite(readAt) || sentAt > readAt;
}
export function rememberReadMessages(userId: string, messages: ReadableMessage[]) {
  try {
    const previous = JSON.parse(localStorage.getItem(`hrwala-read-message-ids:${userId}`) || "[]");
    localStorage.setItem(
      `hrwala-read-message-ids:${userId}`,
      JSON.stringify(
        [...new Set([...previous, ...messages.map((message) => message.id)])].slice(-10000),
      ),
    );
  } catch {}
}
