// IDs match the original localStorage values. Never renumber them.
export const phrases = [
  { id: "0", text: "Take your time.", hint: "Tell someone there’s no rush.", situation: "Everyday" },
  { id: "1", text: "Sounds good.", hint: "Agree with a suggestion.", situation: "Everyday" },
  { id: "2", text: "No worries.", hint: "Reassure someone who apologizes.", situation: "Everyday" },
  { id: "3", text: "Let me know.", hint: "Ask someone to keep you informed.", situation: "Everyday" },
  { id: "4", text: "You got this!", hint: "Encourage a friend.", situation: "Everyday" },
  { id: "5", text: "Where is my gate?", hint: "Ask where to board your flight.", situation: "Airport" },
  { id: "6", text: "Can I check this bag?", hint: "Ask to put a bag in the cargo hold.", situation: "Airport" },
  { id: "7", text: "Is my flight delayed?", hint: "Check if your flight will leave late.", situation: "Airport" },
  { id: "8", text: "A table for two, please.", hint: "Ask for seats for two people.", situation: "Restaurant" },
  { id: "9", text: "What do you recommend?", hint: "Ask the server for a suggestion.", situation: "Restaurant" },
  { id: "10", text: "Could we get the check?", hint: "Ask to pay for your meal.", situation: "Restaurant" },
  { id: "11", text: "How did you sleep?", hint: "Ask about someone’s night.", situation: "Morning" },
  { id: "12", text: "Want some coffee?", hint: "Offer someone a cup of coffee.", situation: "Morning" },
  { id: "13", text: "I’m running late.", hint: "Say you’re behind schedule.", situation: "Morning" },
] as const;

export type Phrase = (typeof phrases)[number];
export const situations = [...new Set(phrases.map(phrase => phrase.situation))];

export function phrasesFor(situation: Phrase["situation"]) {
  return phrases.filter(phrase => phrase.situation === situation);
}

export function situationPath(name: Phrase["situation"]) {
  return "/situations/" + name.toLowerCase();
}

export function phrasePath(phrase: Phrase) {
  return situationPath(phrase.situation) + "/" + phrase.id;
}
