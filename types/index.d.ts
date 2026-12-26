// State contract for the Pepper Me prompt check (hooks/register.tsx).
//
// Only the question on screen is kept, never the prompt's text: the text
// goes back in the prompt box, and the buttons read it from there.

export type PromptCheckQuestion = {
  question: string
  answers: string[]
}

declare module 'claude-code' {
  interface PluginState {
    'pepper-me': { question: Shaped<PromptCheckQuestion | null> }
  }
}
