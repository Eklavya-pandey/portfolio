export const CONTACT_EMAIL = 'naveen85pandey@gmail.com';

export const isValidEmail = (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test((value || '').trim());

/* The site has no server, so the forms hand the message to the visitor's own email app */
export function buildContactMailto({ name, email, topic, message }) {
  const lines = [
    message.trim(),
    '',
    ...(topic ? [`Engagement: ${topic}`] : []),
    `Name: ${name.trim()}`,
    `Reply to: ${email.trim()}`
  ];
  return `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(`Portfolio message from ${name.trim()}`)}&body=${encodeURIComponent(lines.join('\r\n'))}`;
}
