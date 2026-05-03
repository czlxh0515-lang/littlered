@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Playfair+Display:ital,wght@0,400;0,700;1,400;1,700&family=JetBrains+Mono:wght@400;500&display=swap');
@import "tailwindcss";

@theme {
  --font-sans: "Inter", ui-sans-serif, system-ui, sans-serif;
  --font-serif: "Playfair Display", serif;
  --font-mono: "JetBrains Mono", ui-monospace, SFMono-Regular, monospace;

  --color-accent: #E11D48;
  --color-dark: #0F172A;
  --color-bg: #F8FAFC;
  --color-slate-800: #1E293B;
  --color-slate-500: #64748B;
  --color-slate-200: #E2E8F0;
}

body {
  @apply bg-[var(--color-bg)] text-slate-800 font-sans;
}

.serif-display {
  @apply font-serif italic text-3xl md:text-5xl font-bold tracking-tight text-slate-900;
}

.card-british {
  @apply bg-white border border-slate-200 rounded-2xl p-6 shadow-sm hover:shadow-md transition-all duration-300;
}

.btn-primary {
  @apply bg-[var(--color-dark)] text-white px-6 py-3 rounded-xl hover:bg-[var(--color-accent)] transition-all duration-300 shadow-lg shadow-slate-900/10 font-medium;
}

.no-scrollbar::-webkit-scrollbar {
  display: none;
}
.no-scrollbar {
  -ms-overflow-style: none;
  scrollbar-width: none;
}

@keyframes pulse-accent {
  0% { box-shadow: 0 0 0 0 rgba(225, 29, 72, 0.4); }
  70% { box-shadow: 0 0 0 15px rgba(225, 29, 72, 0); }
  100% { box-shadow: 0 0 0 0 rgba(225, 29, 72, 0); }
}

.recording-pulse {
  animation: pulse-accent 2s infinite;
}

