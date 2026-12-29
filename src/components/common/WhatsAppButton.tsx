
export default function WhatsAppButton() {
  const WHATSAPP_NUMBER = '919876543210'; // Replace with actual number

  const message = encodeURIComponent(
    'Hi, I have a query regarding your products.'
  );

  return (
    <a
      href={`https://wa.me/${WHATSAPP_NUMBER}?text=${message}`}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with us on WhatsApp"
      className="fixed bottom-5 right-5 z-[9999] flex h-14 w-14 lg:h-[68px] lg:w-[68px] items-center justify-center rounded-full bg-[#25D366] text-white shadow-xl transition-transform hover:scale-110"
    >
      <svg
        viewBox="0 0 32 32"
        className="h-8 w-8 fill-current"
        aria-hidden="true"
      >
        <path d="M16 .5C7.45.5.5 7.45.5 16c0 2.73.72 5.4 2.08 7.76L.5 31.5l7.93-2.08A15.4 15.4 0 0 0 16 31.5c8.55 0 15.5-6.95 15.5-15.5S24.55.5 16 .5Zm0 28.3c-2.4 0-4.75-.65-6.8-1.88l-.49-.29-4.7 1.23 1.25-4.58-.32-.5A12.8 12.8 0 1 1 16 28.8Zm7.02-9.6c-.38-.19-2.23-1.1-2.58-1.22-.35-.13-.6-.19-.85.19-.25.37-.98 1.22-1.2 1.47-.22.25-.44.28-.82.1-.38-.19-1.6-.59-3.05-1.88-1.13-1-1.89-2.24-2.11-2.62-.22-.38-.02-.58.17-.77.17-.17.38-.44.57-.66.19-.22.25-.38.38-.63.13-.25.06-.47-.03-.66-.1-.19-.85-2.05-1.17-2.8-.31-.74-.62-.64-.85-.65h-.72c-.25 0-.66.1-1 .47-.35.38-1.32 1.29-1.32 3.15s1.35 3.65 1.54 3.9c.19.25 2.65 4.04 6.42 5.66.9.39 1.6.62 2.15.79.9.29 1.72.25 2.37.15.72-.11 2.23-.91 2.55-1.79.31-.88.31-1.64.22-1.8-.1-.16-.35-.25-.73-.44Z" />
      </svg>
    </a>
  );
}
