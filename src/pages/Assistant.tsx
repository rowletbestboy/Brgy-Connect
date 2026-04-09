import { useState } from 'react'

const FAQ: { q: string; keywords: string[]; a: string }[] = [
  {
    q: 'Barangay clearance',
    keywords: ['clearance', 'clear', 'cedula', 'id'],
    a: 'Bring a valid ID and proof of residency. Apply under Permits → Barangay clearance; pickup is usually 3–5 working days after verification.',
  },
  {
    q: 'Business permit',
    keywords: ['business', 'dti', 'mayor'],
    a: 'Prepare DTI registration, lease or title, and barangay clearance. Submit through the Permits page; the desk will route you for inspection if needed.',
  },
  {
    q: 'Report flooding or hazard',
    keywords: ['flood', 'baha', 'emergency', 'sunog', 'fire'],
    a: 'Use Reports with category flood/fire/medical, or tap Emergency on the home page. Adding a photo and pin on the Live map helps response teams.',
  },
  {
    q: 'Digital ID / QR',
    keywords: ['qr', 'id', 'verify', 'resident'],
    a: 'Pending backend: verified profiles would issue a QR you can show at the barangay hall. This prototype focuses on UI flows first.',
  },
]

function matchAnswer(text: string): string {
  const t = text.toLowerCase()
  for (const row of FAQ) {
    if (row.keywords.some((k) => t.includes(k))) return row.a
  }
  return 'Try asking about clearance, business permits, reporting floods, or digital ID. You can also visit Reports or Permits from the navigation bar.'
}

export default function Assistant() {
  const [input, setInput] = useState('')
  const [messages, setMessages] = useState<
    { role: 'user' | 'bot'; text: string }[]
  >([
    {
      role: 'bot',
      text: 'Kamusta! I’m the BarangayConnect demo assistant. Ask how to get a clearance, file a hazard report, or track permits.',
    },
  ])

  function send(e: React.FormEvent) {
    e.preventDefault()
    const t = input.trim()
    if (!t) return
    setMessages((m) => [...m, { role: 'user', text: t }])
    setInput('')
    const reply = matchAnswer(t)
    setTimeout(() => {
      setMessages((m) => [...m, { role: 'bot', text: reply }])
    }, 400)
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-canvas-950 dark:text-white md:text-3xl">
          Assistant
        </h1>
        <p className="mt-2 text-sm text-canvas-600 dark:text-canvas-400">
          Keyword routing for demos — swap in an LLM when you are ready.
        </p>
      </div>

      <div className="flex h-[420px] flex-col overflow-hidden rounded-2xl border border-canvas-200/80 bg-white/95 shadow-lg shadow-canvas-900/[0.06] ring-1 ring-black/[0.02] backdrop-blur-sm dark:border-white/[0.08] dark:bg-canvas-900/60 dark:shadow-none">
        <div className="flex-1 space-y-3 overflow-y-auto p-4">
          {messages.map((m, i) => (
            <div
              key={i}
              className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                  m.role === 'user'
                    ? 'bg-gradient-to-br from-primary-600 to-primary-500 text-white shadow-md shadow-primary-600/25'
                    : 'border border-canvas-200/80 bg-canvas-50/90 text-canvas-800 dark:border-white/[0.08] dark:bg-white/[0.06] dark:text-canvas-100'
                }`}
              >
                {m.text}
              </div>
            </div>
          ))}
        </div>
        <form
          onSubmit={send}
          className="flex gap-2 border-t border-canvas-200/80 bg-canvas-50/50 p-3 dark:border-white/[0.07] dark:bg-canvas-950/30"
        >
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask anything…"
            className="input-field flex-1 border-canvas-200/90 bg-white dark:bg-canvas-900/50"
          />
          <button
            type="submit"
            className="rounded-xl bg-gradient-to-br from-accent-500 to-accent-600 px-4 py-2 text-sm font-semibold text-white shadow-md shadow-accent-600/25 transition hover:from-accent-400 hover:to-accent-500"
          >
            Send
          </button>
        </form>
      </div>
    </div>
  )
}
