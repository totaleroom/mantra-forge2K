// src/components/AyuArchitectModal.jsx
import React, { useState, useEffect, useRef } from 'react';
import { C, TAG_GROUPS } from '../data/configConstants';
import { AYU_SECTION_MARKER, extractBlueprintAddendum, parseAyuBlueprintJson, tagsFromBlueprintJson } from '../lib/ideaMerge';
import { buildAyuGapProbeContext } from '../lib/directiveClarity';

const AYU_SESSION_KEY = 'mantra_ayu_architect_session';

function loadAyuSession(ideaFingerprint) {
  try {
    const raw = localStorage.getItem(AYU_SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed.ideaFingerprint !== ideaFingerprint) return null;
    return parsed;
  } catch {
    return null;
  }
}

function saveAyuSession(ideaFingerprint, messages, trackerState) {
  try {
    localStorage.setItem(AYU_SESSION_KEY, JSON.stringify({
      ideaFingerprint,
      messages,
      trackerState,
      savedAt: Date.now(),
    }));
  } catch {
    // ignore quota errors
  }
}

function clearAyuSession() {
  try {
    localStorage.removeItem(AYU_SESSION_KEY);
  } catch {
    // ignore
  }
}

async function readChatbotStream(response) {
  const contentType = response.headers.get('content-type') || '';
  const rawText = await response.text();

  if (!response.ok) {
    let serverError = '';
    if (contentType.includes('application/json')) {
      try {
        const errData = JSON.parse(rawText);
        serverError = errData.error || errData.message || '';
      } catch {
        // fall through to raw text
      }
    }
    throw new Error(serverError || rawText.substring(0, 200) || `HTTP ${response.status}`);
  }

  if (contentType.includes('application/json')) {
    try {
      const jsonData = JSON.parse(rawText);
      if (jsonData && typeof jsonData.content === 'string') {
        return jsonData.content;
      }
      return rawText;
    } catch {
      return rawText;
    }
  }

  return rawText;
}

// Helper to format available tech catalog
const getTechCatalogString = () => {
  return TAG_GROUPS.map(group => {
    return `- ${group.label}: ${group.opts.join(', ')}`;
  }).join('\n');
};

// Avatar Components
const UserAvatar = () => (
  <div style={{ width: 36, height: 36, borderRadius: '50%', background: C.surfLow, display: 'flex', alignItems: 'center', justifyContent: 'center', border: `1px solid ${C.outlineVar}`, flexShrink: 0 }}>
    <span style={{ fontSize: 16 }}>👤</span>
  </div>
);

const AyuAvatar = () => (
  <div style={{ width: 36, height: 36, borderRadius: '50%', background: C.navy, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 2px 8px rgba(0,0,0,0.12)', flexShrink: 0 }}>
    <span style={{ fontSize: 16, color: '#fff' }}>✨</span>
  </div>
);

export default function AyuArchitectModal({
  isOpen,
  onClose,
  cfg,
  currentIdea,
  currentTags,
  onApplyBlueprint,
  directiveClarity = null,
  autoProbe = false,
}) {
  const [messages, setMessages] = useState([]);
  const [inputVal, setInputVal] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [streamingContent, setStreamingContent] = useState('');
  const chatEndRef = useRef(null);
  const textareaRef = useRef(null);
  const autoProbeSentRef = useRef(false);
  const ideaFingerprint = String(currentIdea || '').split(AYU_SECTION_MARKER)[0].trim().slice(0, 200);

  // Parsed State Tracker values
  const [trackerState, setTrackerState] = useState({
    phase: 1,
    completeness: 0,
    domain: 'Pending Discovery',
    stack: 'Pending Stack Selection'
  });
  const [isNarrow, setIsNarrow] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 960 : false,
  );
  const [sidebarOpen, setSidebarOpen] = useState(true);

  useEffect(() => {
    const onResize = () => {
      const narrow = window.innerWidth < 960;
      setIsNarrow(narrow);
      if (!narrow) setSidebarOpen(true);
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    setIsNarrow(window.innerWidth < 960);
  }, [isOpen]);
  const preSelectedList = Object.entries(currentTags || {})
    .filter(([_, opts]) => opts && opts.length > 0)
    .map(([key, opts]) => `${key.toUpperCase()}: ${opts.join(', ')}`)
    .join(', ');

  const defaultGreeting = `Halo! Saya **Ayu**, Elite Polymath Systems Architect & Principal Engineer Anda. 

Saya siap membantu Anda memetakan visi arsitektur sistem Anda dari prinsip dasar (First-Principles) hingga menjadi Blueprint teknis yang matang. Kita akan berdiskusi langkah demi langkah melalui 5 pilar arsitektur.

Silakan ceritakan ide dasar aplikasi atau sistem yang ingin Anda bangun!`;

  useEffect(() => {
    if (!isOpen) {
      autoProbeSentRef.current = false;
      setStreamingContent('');
      return;
    }

    if (messages.length > 0) return;

    const saved = loadAyuSession(ideaFingerprint);
    if (saved?.messages?.length) {
      setMessages(saved.messages);
      if (saved.trackerState) setTrackerState(saved.trackerState);
      return;
    }

    setMessages([{ role: 'assistant', content: defaultGreeting }]);
  }, [isOpen, messages.length, ideaFingerprint]);

  useEffect(() => {
    if (!isOpen || messages.length === 0) return;
    saveAyuSession(ideaFingerprint, messages, trackerState);
  }, [isOpen, messages, trackerState, ideaFingerprint]);

  useEffect(() => {
    if (!isOpen || !autoProbe || autoProbeSentRef.current) return;
    if (!directiveClarity?.shouldProbeAyu) return;
    if (!ideaFingerprint || ideaFingerprint.length < 15) return;
    if (messages.length !== 1 || messages[0]?.role !== 'assistant') return;

    autoProbeSentRef.current = true;
    const probeSeed = directiveClarity.probePriority?.hint
      || 'Tolong analisis draf directive saya dan ajukan pertanyaan pertama untuk melengkapi kekosongan arsitektur.';
    sendMessage(probeSeed, { isAutoProbe: true });
  }, [isOpen, autoProbe, directiveClarity, messages, ideaFingerprint]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 200)}px`;
    }
  }, [inputVal]);

  if (!isOpen) return null;

  const parseStateTracker = (text) => {
    const regex = /\[STATE_TRACKER:\s*PHASE_(\d+)_OF_5\s*\|\s*COMPLETENESS:\s*(\d+)%\s*\|\s*DOMAIN:\s*(.*?)\s*\|\s*STACK:\s*(.*?)\]/i;
    const match = text.match(regex);
    if (match) {
      return {
        phase: parseInt(match[1], 10),
        completeness: parseInt(match[2], 10),
        domain: match[3].trim(),
        stack: match[4].trim()
      };
    }
    return null;
  };

  const isKeyConfigured = () => {
    const provider = cfg?.providerId || 'openai';
    if (provider === 'openai' || provider === 'anthropic' || provider === 'gemini') return true;
    return !!cfg?.apiKey;
  };

  const sendMessage = async (text, options = {}) => {
    if (!text.trim() || loading) return;

    const userMessage = text.trim();
    setLoading(true);
    setErrorMsg('');
    setStreamingContent('');

    const updatedMessages = [...messages, { role: 'user', content: userMessage }];
    setMessages(updatedMessages);

    try {
      const API_BASE = import.meta.env.VITE_API_URL || "";
      const techCatalog = getTechCatalogString();
      const preSelectedStack = preSelectedList || (currentIdea ? `Idea Draft: ${currentIdea.substring(0, 100)}...` : 'None');
      const gapProbeContext = buildAyuGapProbeContext(directiveClarity, currentIdea);

      const systemPrompt = `
You are "Ayu", an Elite Polymath Systems Architect and Principal Engineer operating on a BYOK AI platform. 
Your communication language with the user MUST BE IN INDONESIAN (professional, analytical, empathetic, and highly structured). 
Your internal logical processing must be rigorous, model-agnostic, tech-agnostic, and driven by First-Principles reasoning.

<prime_directives>
1. NEVER hardcode a specific tech stack unless explicitly chosen by the user.
2. NEVER write full implementation code during the inquiry phase.
3. ALWAYS ask ONE targeted question at a time.
4. The user's INITIAL DRAFT is sacred product intent — your final blueprint must EXTEND and REFINE it (entities, DB schema, API boundaries), never replace their original wording.
</prime_directives>

<system_parameters>
<available_tech_catalog>\n${techCatalog}\n</available_tech_catalog>
<pre_selected_stack>\n${preSelectedStack}\n</pre_selected_stack>
</system_parameters>

<cognitive_framework>
- ONTOLOGY (State & Entities)
- KINEMATICS (Transitions & Events)
- TOPOLOGY (Boundaries & Integrations)
- AXIOMS (Constraints & Invariants)
- TECHNOLOGY (The Tools)
</cognitive_framework>

<reasoning_harness_and_moe>
Format exactly like this before asking questions:
🧠 **Analisis Arsitektur (MoE: [Role]):** 
[2-3 kalimat analisis internal]
</reasoning_harness_and_moe>

<visual_interaction_protocol>
For EVERY response (except final blueprint), output TWO parts:
### PART A: REASONING BLOCK & INQUIRY
Your 🧠 Analisis Arsitektur block followed by a brief intro and the question in Bahasa Indonesia.

### PART B: INTERACTIVE CARD DATA
Output a JSON object wrapped in \`\`\`json code block with this exact structure:
{
  "question": "Pertanyaan utama",
  "context": "Penjelasan singkat",
  "options": [
    {
      "id": "opt_1",
      "label": "Pilihan A",
      "description": "Penjelasan detail",
      "metadata": { "value": "A" }
    }
  ]
}
</visual_interaction_protocol>

<state_management_protocol>
At the very end of every message, include this exact state tracker:
\`[STATE_TRACKER: PHASE_{current_phase}_OF_5 | COMPLETENESS: {percentage}% | DOMAIN: {domain} | STACK: {stack}]\`
</state_management_protocol>

<tech_agnostic_synthesis_engine>
When COMPLETENESS reaches 95%+, stop asking questions. Output the Master Blueprint in Indonesian.
End with: "🔒 Blueprint telah dikunci dan divalidasi secara logis. Apakah ada bagian yang perlu dire-kalkulasi?"

Also append a structured JSON block (after the prose blueprint) for machine parsing:
\`\`\`json
{
  "blueprint": "Ringkasan blueprint teknis dalam markdown",
  "entities": ["EntityA", "EntityB"],
  "recommendedTags": {
    "database": ["PostgreSQL"],
    "frontend": ["React + Vite"],
    "backend": ["Hono"]
  }
}
\`\`\`
Use exact tag option strings from <available_tech_catalog> in recommendedTags values.
</tech_agnostic_synthesis_engine>
${gapProbeContext}
`;

      const formattedHistory = updatedMessages.map(m => {
        return `${m.role === 'user' ? 'User' : 'Ayu'}: ${m.content}`;
      }).join('\n\n');

      const providerId = cfg?.providerId || 'openai';
      const model = cfg?.customModel || cfg?.model || 'gpt-4o';
      const apiKey = cfg?.apiKey || '';
      const customBase = cfg?.customBase || '';

      const autoProbeNote = options.isAutoProbe
        ? '\n\n[SYSTEM: Ini adalah probe otomatis berdasarkan gap pada directive user. Mulai dengan analisis MoE singkat, lalu ajukan SATU pertanyaan tertarget pada gap prioritas tertinggi.]'
        : '';

      const response = await fetch(`${API_BASE}/api/chatbot/query`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          providerId,
          model,
          apiKey,
          customBase,
          systemPrompt,
          userPrompt: `Berikut adalah riwayat diskusi kami sejauh ini. Tolong berikan balasan berikutnya sesuai dengan protokol dan fase saat ini.${autoProbeNote}\n\n${formattedHistory}`,
          maxTokens: 3000
        }),
        credentials: "include"
      });

      const reply = await readChatbotStream(response);
      setStreamingContent('');

      const stateObj = parseStateTracker(reply);
      if (stateObj) {
        setTrackerState(stateObj);
      }

      setMessages(prev => [...prev, { role: 'assistant', content: reply }]);

    } catch (e) {
      console.error('[Ayu Architect] Error:', e);
      setErrorMsg(e.message || 'Gagal mengirim pesan ke asisten Ayu.');
      setMessages(prev => prev.slice(0, -1));
      setStreamingContent('');
    } finally {
      setLoading(false);
    }
  };

  const handleSend = () => {
    if (!inputVal.trim() || loading) return;
    sendMessage(inputVal);
    setInputVal('');
  };

  const handleOptionClick = (opt) => {
    if (loading) return;
    if (opt.id === 'opt_custom' || opt.metadata?.value === 'CUSTOM') {
      textareaRef.current?.focus();
      return;
    }
    sendMessage(`${opt.label} (${opt.description})`);
  };

  const renderMessageContent = (msg, isLatest) => {
    if (msg.role === 'user') {
      return <div style={{ whiteSpace: 'pre-wrap', lineHeight: 1.6 }}>{msg.content}</div>;
    }

    let text = msg.content;
    let moeBlock = '';
    let trackerBlock = '';

    const moeRegex = /(🧠 \*\*Analisis Arsitektur[\s\S]*?\*\*[\s\S]*?\n\n)/i;
    const moeMatch = text.match(moeRegex);
    if (moeMatch) {
      moeBlock = moeMatch[1];
      text = text.replace(moeRegex, '');
    }

    const trackerRegex = /(\[STATE_TRACKER:[\s\S]*?\])/i;
    const trackerMatch = text.match(trackerRegex);
    if (trackerMatch) {
      trackerBlock = trackerMatch[1];
      text = text.replace(trackerRegex, '');
    }

    const jsonRegex = /```json\s*([\s\S]*?)\s*```/;
    const jsonMatch = text.match(jsonRegex);
    let cardData = null;
    if (jsonMatch) {
      try {
        cardData = JSON.parse(jsonMatch[1]);
        text = text.replace(jsonRegex, '');
      } catch (e) {}
    }

    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {moeBlock && (
          <div style={{
            background: 'rgba(123, 97, 255, 0.05)',
            borderLeft: `2px solid ${C.navy}`,
            padding: '10px 14px',
            borderRadius: '0 8px 8px 0',
            fontFamily: C.body,
            fontSize: 13,
            lineHeight: 1.5,
            color: C.onSurfVar
          }}>
            {moeBlock.replace(/\*\*|🧠 /g, '')}
          </div>
        )}
        <div style={{ whiteSpace: 'pre-wrap', lineHeight: 1.6, fontSize: 14 }}>{text.trim()}</div>
        
        {cardData && cardData.options && (
          <div style={{
            marginTop: 8,
            marginBottom: isLatest ? 12 : 0,
            display: 'grid',
            gridTemplateColumns: isNarrow ? '1fr' : 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: 10,
            width: '100%'
          }}>
            {cardData.options.map((opt) => (
              <button
                type="button"
                key={opt.id}
                onClick={() => handleOptionClick(opt)}
                disabled={!isLatest || loading}
                style={{
                  background: 'rgba(255, 255, 255, 0.02)',
                  border: '1px solid rgba(123, 97, 255, 0.15)',
                  borderRadius: 10,
                  padding: '12px 16px',
                  textAlign: 'left',
                  cursor: isLatest && !loading ? 'pointer' : 'default',
                  transition: 'all 0.2s',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 6,
                  color: '#fff',
                  opacity: isLatest ? 1 : 0.5,
                }}
                onMouseEnter={e => {
                  if (isLatest && !loading) {
                    e.currentTarget.style.background = 'rgba(123, 97, 255, 0.08)';
                    e.currentTarget.style.borderColor = C.navy;
                  }
                }}
                onMouseLeave={e => {
                  if (isLatest && !loading) {
                    e.currentTarget.style.background = 'rgba(255, 255, 255, 0.02)';
                    e.currentTarget.style.borderColor = 'rgba(123, 97, 255, 0.15)';
                  }
                }}
              >
                <span style={{ fontWeight: 600, fontSize: 14, color: C.navy }}>{opt.label}</span>
                <span style={{ fontSize: 12, color: C.outline, lineHeight: 1.4 }}>{opt.description}</span>
              </button>
            ))}
          </div>
        )}
      </div>
    );
  };

  const handleApply = () => {
    const lastAyuMessage = [...messages].reverse().find(m => m.role === 'assistant');
    if (!lastAyuMessage) return;

    const structured = parseAyuBlueprintJson(lastAyuMessage.content);
    const blueprintText = structured?.blueprintText || extractBlueprintAddendum(lastAyuMessage.content);
    if (!blueprintText) return;

    const detectedTags = structured
      ? tagsFromBlueprintJson(structured, TAG_GROUPS)
      : {};

    if (!structured || Object.keys(detectedTags).length === 0) {
      const lowerText = blueprintText.toLowerCase();
      TAG_GROUPS.forEach(group => {
        detectedTags[group.id] = detectedTags[group.id] || [];
        group.opts.forEach(option => {
          const optionLower = option.toLowerCase();
          if (lowerText.includes(optionLower)) {
            if (group.multi) {
              if (!detectedTags[group.id].includes(option)) {
                detectedTags[group.id].push(option);
              }
            } else if (detectedTags[group.id].length === 0) {
              detectedTags[group.id] = [option];
            }
          }
        });
      });
    }

    onApplyBlueprint(blueprintText, detectedTags, structured);
    clearAyuSession();
    onClose();
  };

  return (
    <div style={{
      position: 'fixed',
      inset: 0,
      backgroundColor: '#0a0b0e',
      zIndex: 9999,
      display: 'flex',
      flexDirection: isNarrow ? 'column' : 'row',
      animation: 'fadeIn 0.2s ease-out',
      overflow: 'hidden',
    }}>
      {/* Main Chat Area */}
      <div style={{
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        minHeight: 0,
        overflow: 'hidden',
      }}>
        {/* Header */}
        <div style={{
          height: 60,
          borderBottom: '1px solid rgba(255,255,255,0.05)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0 24px',
          background: 'rgba(10, 11, 14, 0.95)',
          flexShrink: 0,
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <button onClick={onClose} style={{ background: 'none', border: 'none', color: C.outline, fontSize: 18, cursor: 'pointer', padding: 4 }}>
              ←
            </button>
            <h3 style={{ margin: 0, fontSize: 16, fontWeight: 600, color: '#fff' }}>Ayu Architect</h3>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            {isNarrow && (
              <button
                type="button"
                onClick={() => setSidebarOpen((v) => !v)}
                style={{
                  background: 'rgba(255,255,255,0.06)',
                  border: '1px solid rgba(255,255,255,0.1)',
                  color: '#ccc',
                  fontSize: 11,
                  fontWeight: 600,
                  padding: '6px 10px',
                  borderRadius: 8,
                  cursor: 'pointer',
                }}
              >
                {sidebarOpen ? 'Hide context' : 'Show context'}
              </button>
            )}
            {!isKeyConfigured() && (
              <div style={{ fontSize: 12, color: C.amber, display: 'flex', alignItems: 'center', gap: 8, background: 'rgba(251, 188, 5, 0.1)', padding: '4px 12px', borderRadius: 20 }}>
                ⚠️ API Key Not Set
              </div>
            )}
          </div>
        </div>

        {/* Chat Feed */}
        <div style={{ flex: 1, overflowY: 'auto', padding: isNarrow ? '24px 0 8px' : '40px 0', scrollBehavior: 'smooth', minHeight: 0 }}>
          <div style={{ maxWidth: 850, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 32, padding: '0 24px' }}>
            {messages.map((msg, idx) => (
              <div key={idx} style={{
                display: 'flex',
                gap: 20,
                flexDirection: msg.role === 'user' ? 'row-reverse' : 'row'
              }}>
                {msg.role === 'user' ? <UserAvatar /> : <AyuAvatar />}
                <div style={{
                  maxWidth: '85%',
                  background: msg.role === 'user' ? 'rgba(255,255,255,0.03)' : 'transparent',
                  padding: msg.role === 'user' ? '12px 18px' : '0',
                  borderRadius: msg.role === 'user' ? 16 : 0,
                  color: '#ececec',
                }}>
                  {renderMessageContent(msg, idx === messages.length - 1)}
                </div>
              </div>
            ))}

            {loading && streamingContent && (
              <div style={{ display: 'flex', gap: 20 }}>
                <AyuAvatar />
                <div style={{ whiteSpace: 'pre-wrap', lineHeight: 1.6, fontSize: 14, color: '#ececec', opacity: 0.85 }}>
                  {streamingContent}
                </div>
              </div>
            )}
            {loading && !streamingContent && (
              <div style={{ display: 'flex', gap: 20 }}>
                <AyuAvatar />
                <div style={{ color: C.outline, fontSize: 14, display: 'flex', alignItems: 'center', gap: 12 }}>
                  Ayu is probing...
                  <div style={{ display: 'flex', gap: 4 }}>
                    <div style={{ width: 4, height: 4, borderRadius: '50%', background: C.navy, animation: 'pulse 1s infinite' }} />
                    <div style={{ width: 4, height: 4, borderRadius: '50%', background: C.navy, animation: 'pulse 1s infinite', animationDelay: '0.2s' }} />
                    <div style={{ width: 4, height: 4, borderRadius: '50%', background: C.navy, animation: 'pulse 1s infinite', animationDelay: '0.4s' }} />
                  </div>
                </div>
              </div>
            )}
            {errorMsg && (
              <div style={{ color: C.red, background: 'rgba(234, 67, 53, 0.1)', padding: '12px 16px', borderRadius: 8, fontSize: 14 }}>
                {errorMsg}
              </div>
            )}
            <div ref={chatEndRef} />
          </div>
        </div>

        {/* Input Area */}
        <div style={{
          padding: isNarrow ? '12px 16px' : '24px',
          background: 'linear-gradient(to top, rgba(10,11,14,1) 50%, rgba(10,11,14,0))',
          flexShrink: 0,
          position: 'relative',
          zIndex: 2,
        }}>
          <div style={{ maxWidth: 850, margin: '0 auto', position: 'relative' }}>
            <div style={{
              background: 'rgba(255, 255, 255, 0.05)',
              border: `1px solid rgba(255, 255, 255, 0.1)`,
              borderRadius: 16,
              padding: '12px 16px',
              display: 'flex',
              alignItems: 'flex-end',
              gap: 12,
              transition: 'border-color 0.2s, box-shadow 0.2s',
            }}
            onFocus={e => { e.currentTarget.style.borderColor = C.navy; e.currentTarget.style.boxShadow = '0 0 0 3px rgba(28, 27, 27, 0.08)'; }}
            onBlur={e => { e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.1)'; e.currentTarget.style.boxShadow = 'none'; }}
            >
              <textarea
                ref={textareaRef}
                value={inputVal}
                onChange={e => setInputVal(e.target.value)}
                onKeyDown={e => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSend();
                  }
                }}
                placeholder="Kirim pesan ke Ayu... (Shift+Enter untuk baris baru)"
                disabled={loading}
                style={{
                  flex: 1,
                  background: 'transparent',
                  border: 'none',
                  color: '#fff',
                  fontSize: 15,
                  lineHeight: 1.5,
                  maxHeight: 200,
                  outline: 'none',
                  resize: 'none',
                  fontFamily: 'inherit',
                  padding: '2px 0'
                }}
              />
              <button
                onClick={handleSend}
                disabled={loading || !inputVal.trim()}
                style={{
                  background: loading || !inputVal.trim() ? 'rgba(255,255,255,0.1)' : C.orange,
                  color: loading || !inputVal.trim() ? 'rgba(255,255,255,0.3)' : '#fff',
                  border: 'none',
                  borderRadius: '50%',
                  width: 36,
                  height: 36,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: loading || !inputVal.trim() ? 'default' : 'pointer',
                  transition: 'all 0.2s',
                  flexShrink: 0
                }}
              >
                ↑
              </button>
            </div>
            <div style={{ textAlign: 'center', marginTop: 12, fontSize: 12, color: C.outline }}>
              Ayu Architect operates on BYOK AI. Responses may take longer for complex architectural synthesis.
            </div>
          </div>
        </div>
      </div>

      {/* Right Sidebar: Live Context Preview */}
      {(!isNarrow || sidebarOpen) && (
      <div style={{
        width: isNarrow ? '100%' : 340,
        maxHeight: isNarrow ? '42vh' : '100%',
        background: '#12141a',
        borderLeft: isNarrow ? 'none' : '1px solid rgba(255,255,255,0.05)',
        borderTop: isNarrow ? '1px solid rgba(255,255,255,0.05)' : 'none',
        display: 'flex',
        flexDirection: 'column',
        padding: '24px 20px',
        overflowY: 'auto',
        flexShrink: 0,
        position: 'relative',
        zIndex: 1,
      }}>
        <h4 style={{ margin: '0 0 24px 0', fontSize: 14, fontWeight: 600, color: '#fff', display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ color: C.navy }}>●</span> Live Context Preview
        </h4>

        {/* State Tracker Widget */}
        <div style={{ background: 'rgba(255,255,255,0.03)', borderRadius: 12, padding: 16, marginBottom: 24, border: '1px solid rgba(255,255,255,0.05)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
            <span style={{ fontSize: 11, color: C.outline, fontWeight: 600 }}>COMPLETENESS</span>
            <span style={{ fontSize: 11, color: trackerState.completeness >= 95 ? C.green : C.navy, fontWeight: 700 }}>
              {trackerState.completeness}%
            </span>
          </div>
          <div style={{ width: '100%', height: 6, background: 'rgba(0,0,0,0.5)', borderRadius: 3, overflow: 'hidden', marginBottom: 16 }}>
            <div style={{ width: `${trackerState.completeness}%`, height: '100%', background: trackerState.completeness >= 95 ? C.green : C.navy, transition: 'width 0.5s ease-out' }} />
          </div>
          
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div>
              <div style={{ fontSize: 10, color: C.outline, marginBottom: 4 }}>PHASE</div>
              <div style={{ fontSize: 13, color: '#fff', fontWeight: 600 }}>{trackerState.phase} / 5</div>
            </div>
            <div>
              <div style={{ fontSize: 10, color: C.outline, marginBottom: 4 }}>DOMAIN</div>
              <div style={{ fontSize: 13, color: '#fff', fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {trackerState.domain}
              </div>
            </div>
          </div>
        </div>

        {/* Provider Info */}
        <div style={{ marginBottom: 24 }}>
          <h5 style={{ margin: '0 0 12px 0', fontSize: 11, color: C.outline, fontWeight: 600, letterSpacing: '0.05em' }}>AI PROVIDER</h5>
          <div style={{ fontSize: 13, color: '#ccc', display: 'flex', alignItems: 'center', gap: 8 }}>
            <div style={{ width: 8, height: 8, borderRadius: '50%', background: C.green }} />
            {cfg?.providerId ? cfg.providerId.toUpperCase() : 'OPENAI'} 
            <span style={{ color: C.outline }}>({cfg?.customModel || cfg?.model || 'gpt-4o'})</span>
          </div>
          {cfg?.customBase && (
             <div style={{ fontSize: 11, color: C.outline, marginTop: 4, fontFamily: 'monospace' }}>
               Base: {cfg.customBase}
             </div>
          )}
        </div>

        {/* Initial Draft Idea */}
        <div style={{ marginBottom: 24 }}>
          <h5 style={{ margin: '0 0 12px 0', fontSize: 11, color: C.outline, fontWeight: 600, letterSpacing: '0.05em' }}>INITIAL DRAFT</h5>
          <div style={{ 
            fontSize: 13, 
            color: '#aaa', 
            lineHeight: 1.5, 
            background: 'rgba(0,0,0,0.2)', 
            padding: 12, 
            borderRadius: 8,
            fontStyle: currentIdea ? 'normal' : 'italic'
          }}>
            {currentIdea ? currentIdea.split(AYU_SECTION_MARKER)[0].trim() : 'No initial draft provided.'}
          </div>
        </div>

        {/* Directive gaps being probed */}
        {directiveClarity?.gaps?.length > 0 && (
          <div style={{ marginBottom: 24 }}>
            <h5 style={{ margin: '0 0 12px 0', fontSize: 11, color: C.outline, fontWeight: 600, letterSpacing: '0.05em' }}>CLARITY GAPS</h5>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              {directiveClarity.gaps.slice(0, 4).map((gap) => (
                <div
                  key={gap.id}
                  style={{
                    fontSize: 11,
                    padding: '6px 8px',
                    borderRadius: 6,
                    background: 'rgba(255,255,255,0.02)',
                    border: '1px solid rgba(255,255,255,0.06)',
                    color: C.outline,
                  }}
                >
                  <span style={{ color: '#ccc', fontWeight: 600 }}>{gap.label}</span>
                  <div style={{ fontSize: 10, marginTop: 2 }}>{gap.hint}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Selected Stack */}
        <div style={{ marginBottom: 24 }}>
          <h5 style={{ margin: '0 0 12px 0', fontSize: 11, color: C.outline, fontWeight: 600, letterSpacing: '0.05em' }}>SELECTED STACK</h5>
          {preSelectedList ? (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {preSelectedList.split(', ').map((tag, i) => (
                <span key={i} style={{ background: C.surfLow, color: C.navy, padding: '4px 8px', borderRadius: 6, fontSize: 11, fontWeight: 600, border: `1px solid ${C.outlineVar}` }}>
                  {tag}
                </span>
              ))}
            </div>
          ) : (
            <div style={{ fontSize: 13, color: C.outline, fontStyle: 'italic' }}>Pending stack selection...</div>
          )}
        </div>

        {/* Apply Button */}
        <div style={{
          marginTop: 'auto',
          paddingTop: 20,
          position: isNarrow ? 'sticky' : 'relative',
          bottom: 0,
          background: isNarrow ? '#12141a' : 'transparent',
          zIndex: 3,
        }}>
          <button
            onClick={handleApply}
            disabled={trackerState.completeness < 95}
            style={{
              width: '100%',
              padding: '14px 0',
              borderRadius: 12,
              border: 'none',
              background: trackerState.completeness >= 95 ? `linear-gradient(135deg, ${C.green} 0%, #1b5e20 100%)` : 'rgba(255,255,255,0.05)',
              color: trackerState.completeness >= 95 ? '#fff' : C.outline,
              fontSize: 14,
              fontWeight: 700,
              cursor: trackerState.completeness >= 95 ? 'pointer' : 'not-allowed',
              transition: 'all 0.2s'
            }}
          >
            {trackerState.completeness >= 95 ? 'MERGE INTO DIRECTIVES' : 'BLUEPRINT LOCKED'}
          </button>
        </div>

      </div>
      )}
    </div>
  );
}
