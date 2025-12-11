import React, { useEffect, useRef, useState } from "react";

/*
  Simple scripted voice chatbot that answers the profile questions provided.
  No external APIs. Uses Web Speech API for STT/TTS when available.
*/

const SCRIPTS = {
  intro: "Hello! I am your interview voicebot. Ask me one of the profile questions or press the microphone to speak.",
  "life-story": `I grew up curious about how people and systems interact. I studied engineering, then moved into applied AI and product design.
  Over the years I worked on projects that joined human-centered design with automation — building practical systems people enjoy using.`,
  "superpower": `My #1 superpower is pattern recognition: I can quickly find recurring signals in data and conversation and turn them into clear actions.`,
  "growth-areas": `Top three areas I'd like to grow in are: 1) Systems leadership — scaling teams and processes, 2) Deep probabilistic modeling, and 3) Product design for accessibility.`,
  "misconception": `A common misconception is people assume I prefer independent work only. In fact, I value collaboration and spend energy syncing with colleagues to get better results.`,
  "push-boundaries": `I push my boundaries by deliberately choosing projects that stretch my skillset, pairing with teammates who know things I don't, and scheduling learning sprints to close gaps quickly.`
};

const SUGGESTIONS = [
  "What should we know about your life story in a few sentences?",
  "What’s your #1 superpower?",
  "What are the top 3 areas you’d like to grow in?",
  "What misconception do your coworkers have about you?",
  "How do you push your boundaries and limits?"
];

function mapQuestionToKey(text) {
  text = text.toLowerCase();
  if (text.includes("life") || text.includes("story")) return "life-story";
  if (text.includes("superpower") || text.includes("super power") || text.includes("#1")) return "superpower";
  if (text.includes("top 3") || text.includes("areas you'd like to grow") || text.includes("grow")) return "growth-areas";
  if (text.includes("misconception") || text.includes("cowork")) return "misconception";
  if (text.includes("push") || text.includes("boundaries") || text.includes("limits")) return "push-boundaries";
  return null;
}

export default function App() {
  const [messages, setMessages] = useState([
    { from: "bot", text: SCRIPTS.intro }
  ]);
  const [input, setInput] = useState("");
  const [listening, setListening] = useState(false);
  const [speechSupported, setSpeechSupported] = useState({ recog: false, synth: false });
  const recognitionRef = useRef(null);
  const chatWindowRef = useRef(null);

  useEffect(() => {
    // Detect speech capabilities
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    setSpeechSupported({
      recog: !!SpeechRecognition,
      synth: !!window.speechSynthesis
    });
    if (SpeechRecognition) {
      const r = new SpeechRecognition();
      r.continuous = false;
      r.interimResults = false;
      r.lang = "en-US";
      r.onresult = (ev) => {
        const spoken = ev.results[0][0].transcript;
        setInput(spoken);
        setListening(false);
        handleSend(spoken);
      };
      r.onerror = (ev) => {
        console.error("Recognition error", ev);
        setListening(false);
      };
      r.onend = () => setListening(false);
      recognitionRef.current = r;
    }
    // scroll on messages change
  }, []);

  useEffect(() => {
    if (chatWindowRef.current) {
      chatWindowRef.current.scrollTop = chatWindowRef.current.scrollHeight;
    }
  }, [messages]);

  function speak(text) {
    if (!window.speechSynthesis) return;
    const ut = new SpeechSynthesisUtterance(text);
    ut.lang = "en-US";
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(ut);
  }

  function addMessage(from, text) {
    setMessages(prev => [...prev, { from, text }]);
  }

  function handleSend(raw) {
    const text = (raw || input || "").trim();
    if (!text) return;
    addMessage("user", text);
    setInput("");

    // simple scripted routing
    const key = mapQuestionToKey(text);
    if (key) {
      const reply = SCRIPTS[key];
      setTimeout(() => {
        addMessage("bot", reply);
        speak(reply);
      }, 700);
    } else {
      // fallback: present menu and point user to suggestions
      const reply = `I can answer the five profile questions. You can click one of the suggested prompts below or ask any of them out loud.`;
      setTimeout(() => {
        addMessage("bot", reply);
        speak(reply);
      }, 700);
    }
  }

  function toggleListening() {
    const r = recognitionRef.current;
    if (!r) return;
    if (!listening) {
      try {
        r.start();
        setListening(true);
      } catch (e) {
        console.error(e);
        setListening(false);
      }
    } else {
      r.stop();
      setListening(false);
    }
  }

  return (
    <div className="app">
      <div className="header">
        <h2>VoiceBot — Profile Chat</h2>
        <div style={{textAlign:"right"}}>
          <div style={{fontSize:13, color:"#6b7280"}}>Demo: scripted profile answers</div>
        </div>
      </div>

      <div className="card">
        <div className="chat-window" ref={chatWindowRef}>
          {messages.map((m, idx) => (
            <div key={idx} className={`message ${m.from === "user" ? "user" : ""}`}>
              <div className={`bubble ${m.from === "user" ? "user" : "bot"}`}>
                {m.text}
              </div>
            </div>
          ))}
        </div>

        <div className="controls">
          <div className="inputBox">
            <input
              type="text"
              placeholder="Type a question or use microphone..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e)=> { if (e.key === "Enter") handleSend(); }}
            />
            <button onClick={() => handleSend()}>Send</button>
          </div>

          <div style={{display:"flex", flexDirection:"column", alignItems:"center"}}>
            <button onClick={() => toggleListening()} style={{background: listening ? "#dc2626" : undefined}}>
              {listening ? "Stop" : "Mic"}
            </button>
            <div className="status">
              {speechSupported.recog ? "Speech OK" : "Speech STT not available"}
            </div>
          </div>
        </div>

        <div className="suggestions">
          {SUGGESTIONS.map((s, i) => (
            <button
              key={i}
              className="suggest"
              onClick={() => handleSend(s)}
            >
              {s}
            </button>
          ))}
        </div>

        <div className="footer-note">
          Tip: The app uses your browser's microphone and speakers (Chrome recommended). No external API keys required.
        </div>
      </div>
    </div>
  );
}
