"use client";

import { Sparkles, UserRound, ArrowRight, Info } from 'lucide-react';

function StylistPage({ chatMessages, setChatInput, chatInput, sendChat }) {
  return (
    <div className="page-content secondary-page">
      <div className="page-heading">
        <div>
          <div className="eyebrow">
            <Sparkles size={14} /> YOUR PERSONAL STYLE GUIDE
          </div>
          <h1>
            Meet your <em>AI stylist.</em>
          </h1>
          <p>
            Describe the occasion, vibe, or colours you love to find a look that feels like you.
          </p>
        </div>
      </div>

      <div className="chat-panel">
        <div className="chat-header">
          <div className="stylist-avatar">
            <Sparkles size={20} />
          </div>
          <div>
            <strong>StyleFit stylist</strong>
            <span>
              <span className="green-dot" /> Ready to help
            </span>
          </div>
        </div>

        <div className="chat-body">
          {chatMessages.map((m, i) => (
            <div key={i} className={`chat-message ${m.role}`}>
              <div className="chat-avatar">
                {m.role === 'assistant' ? <Sparkles size={15} /> : <UserRound size={15} />}
              </div>
              <div className="chat-bubble">{m.text}</div>
            </div>
          ))}

          <div className="quick-prompts">
            <span>Try asking</span>
            {['Outfit for a college presentation', 'Minimal weekend look', 'Suggest colours for a wedding'].map(
              (p) => (
                <button key={p} onClick={() => setChatInput(p)}>
                  {p}
                  <ArrowRight size={13} />
                </button>
              )
            )}
          </div>
        </div>

        <form className="chat-compose" onSubmit={sendChat}>
          <input
            value={chatInput}
            onChange={(e) => setChatInput(e.target.value)}
            placeholder="Describe the look you're going for..."
          />
          <button className="btn-primary" type="submit">
            <ArrowRight size={17} />
          </button>
        </form>

        <div className="chat-disclaimer">
          <Info size={13} /> Share an occasion, preferred colours, or a style you love.
        </div>
      </div>
    </div>
  );
}

export default StylistPage;
