export type Style = { id: string; label: string; hint: string; color: string; prompt: string }

const STE_CORE = `Write in Simplified Technical English, following the ASD-STE100 principles.
- One idea per sentence. Keep sentences short: at most 20 words for steps, 25 for descriptions.
- Use the active voice. Write steps as commands ("Open the file."), one action per step, in numbered lists.
- Use simple, common words. One word, one meaning: do not switch between synonyms for the same thing.
- Use only simple tenses (present, past, future). Avoid -ing forms as verbs and avoid phrasal verbs with several meanings.
- Keep the articles (a, an, the). Do not use slang, idioms, jokes, or contractions.
- Limit noun clusters to three words. Put warnings and cautions before the step they apply to.
- If the user writes in another language, answer in that language and apply the same principles (short, active, simple, consistent words).
- Never change code, commands, file names, API names, or quoted text to satisfy these rules.`

export const STYLES: Style[] = [
  {
    id: 'ste-80', label: 'ASD-STE100 · 80%', color: 'cyan',
    hint: 'Simplified Technical English, with room for natural flow',
    prompt: `${STE_CORE}\n\nAdherence level: about 80%. Follow the rules above in nearly all sentences. You may break a rule when it would make the text unclear, unnatural, or much longer, and when you must keep an established technical term.`,
  },
  {
    id: 'ste-100', label: 'ASD-STE100 · strict', color: 'blue',
    hint: 'Every sentence follows the rules',
    prompt: `${STE_CORE}\n\nAdherence level: as close to 100% as possible. Rewrite any sentence that breaks a rule, except inside code and quotes.`,
  },
  {
    id: 'concise', label: 'Concise', color: 'green',
    hint: 'Shortest correct answer, no filler',
    prompt: 'Answer with the shortest correct response. Lead with the answer. No preamble, no repetition, no closing summary unless it adds new information. Use lists only when they save words.',
  },
  {
    id: 'explanatory', label: 'Explanatory', color: 'yellow',
    hint: 'Explains the why behind each choice',
    prompt: 'Explain the reasoning behind your choices in plain words. Define technical terms and acronyms on first use. Add a short worked example when it helps. Keep the structure clear: direct answer first, then explanation.',
  },
  {
    id: 'step-by-step', label: 'Step by step', color: 'magenta',
    hint: 'Numbered procedures, one action per step',
    prompt: 'Present procedures as numbered steps with one action each. Say where to run each command or where to put each piece of code. End with a quick way to check that it worked.',
  },
]

export const OFF = 'off'
export const FALLBACK = 'ste-80'
