
import React from "react";

export default function QuoteCard({ quote }){
  if (!quote) return null;
  return (
    <div>
      <div className="quote-text" aria-live="polite">“{quote.text}”</div>
      <div className="quote-author">— {quote.author || 'Unknown'}</div>
    </div>
  );
}
