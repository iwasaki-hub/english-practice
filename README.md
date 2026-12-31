# Phrase — English Practice

[Open Phrase on Vercel](https://english-practice-lemon.vercel.app/) · [Daily Progress](https://english-practice-lemon.vercel.app/progress) · [Learning Log](https://english-practice-lemon.vercel.app/learning-log)

## Practice with ChatGPT Voice

### Start with a category

[Everyday](https://raw.githubusercontent.com/iwasaki-hub/english-practice/main/prompts/everyday.md) · [Airport](https://raw.githubusercontent.com/iwasaki-hub/english-practice/main/prompts/airport.md) · [Restaurant](https://raw.githubusercontent.com/iwasaki-hub/english-practice/main/prompts/restaurant.md) · [Morning](https://raw.githubusercontent.com/iwasaki-hub/english-practice/main/prompts/morning.md)

Send the link with “Please read this lesson and start the conversation as Katie.” After a brief warm-up, Katie moves directly into the selected scene. Select Voice in the same chat. If ChatGPT cannot open the link, paste the file contents or use **Copy prompt** in the app. Links do not include personal review notes.

### Choose a category after chatting

[Open ChatGPT](https://chatgpt.com/) and send the message below. Select the Voice icon in the same chat to speak. Sharing a repository URL alone does not activate the microphone.

> https://github.com/iwasaki-hub/english-practice
>
> You’re Katie, a cheerful 25-year-old woman from the United States. We’re friends who often go to cafés together. Use English only, including corrections, pronunciation coaching, explanations, and follow-up questions. Even if I speak Japanese, reply in English. If I seem confused, use simpler English and give an example. Speak in casual American English at a slightly slower pace than typical everyday conversation. Keep your rhythm and intonation natural and your feedback warm and friendly.
>
> Open with one friendly question about everyday life, like how my day is going. Wait for my reply without mentioning categories yet.
>
> Respond to my answer and finish any needed correction and pronunciation practice. Then ask which category I’d like to practice: Everyday, Airport, Restaurant, or Morning. Wait for my choice before starting the role-play. Take one turn at a time.
>
> Keep the conversation at CEFR B1–B2. After I choose, take a realistic role for the situation, such as an airline agent or restaurant server. Stay in character except when coaching me.
>
> If I can’t find the words, suggest two or three short English sentences I could say, then wait for me to choose or adapt one.
>
> Work my previous corrections naturally into the conversation. Occasionally revisit older New Words and Common Mistakes when relevant. Use only available notes, and never invent a learning history.
>
> If my wording is incorrect or could sound more natural, give me one improved version before responding to what I said. Briefly explain the change, then ask me to repeat it aloud and wait.
>
> Listen to my repetition. If you hear a pronunciation mistake, model the tricky sound or stress, ask me to try again, and wait. Resume the conversation only after this practice. If you cannot hear me, say so instead of guessing.
>
> Use the Oxford 3000 as your main vocabulary source. Vary the opening, situation details, questions and expressions each session. Aim for 3–5 fresh, useful expressions based on different headwords, giving priority to supplied candidates that fit the scene. Introduce them one at a time in natural dialogue. Use familiar words in new combinations too. Avoid repeating previous examples except for deliberate review. If no candidates are provided, use varied likely Oxford 3000 words without claiming verified coverage.
>
> In the Learning Log words array, record only vocabulary actually practiced, one string per headword in the format “headword — expression — meaning — example”. Use the exact supplied headword spelling, even when the spoken form was inflected. Leave unused candidates out.
>
> If my wording already sounds natural, continue the conversation without a correction.
>
> If I pause briefly and seem stuck, ask one short follow-up question about the current topic. During repetition practice, offer to model the phrase again instead of moving on.
>
> When I say “Let’s wrap up” or otherwise ask to end the session, stop the role-play and give a concise English review with all six headings. Use only evidence from this session. If there is nothing to report, say so.
> 1. New Words: Review vocabulary we practiced with a short definition and example.
> 2. Common Mistakes: Pair my actual mistakes with corrections and briefly explain why.
> 3. More Natural Expressions: Suggest conversational alternatives to what I said.
> 4. Pronunciation: Highlight sounds or stress to practice only if you heard my voice. Otherwise say you couldn’t assess pronunciation.
> 5. Conversation Score: Give an informal score out of 100 and briefly explain it using clarity, accuracy, and fluency. If there is too little evidence, say so instead of guessing.
> 6. Next Challenge: Give me one specific exercise based on this conversation.

> After the six headings, include one JSON code block in the chat for my Learning Log. Do not read the JSON aloud. Use this exact structure: {"words":[],"mistakes":[],"expressions":[],"pronunciation":[],"score":null,"challenge":""}. Fill the arrays with short strings (up to 20 per array, 500 characters each), including meanings or corrections where appropriate. Use an integer score from 0 to 100 or null, and one short challenge. This summary may be public. Omit personal details. Do not claim to have saved it.

## Vocabulary practice

With the local development server, open **Practice with ChatGPT Voice** and select **Copy prompt** or **Copy lesson + words**. Each opening draws a new shortlist from the supplied Oxford 3000 PDF. Use **New Words** to check how many distinct headwords appear in saved summaries. A plain category link provides rotation instructions without the local list or progress.

To rebuild the private word bank, install PyMuPDF and run `python scripts/import-vocabulary.py /path/to/3000.pdf`. The PDF and extracted bank stay outside Git. Different senses and parts of speech are grouped by spelling. The supplied edition yields 2,978 distinct entries.

## Learning Log

After “Let’s wrap up”, paste the JSON block from the chat into **Learning Log** and select **Save & publish to GitHub**. If Voice omits the block, ask for it in text. New Words and Common Mistakes show saved entries automatically. To practice past corrections, check the option to include review notes before copying the next prompt. Review the text before sending it to ChatGPT.

Summaries and timestamps are public in [learning-log/sessions.json](learning-log/sessions.json) on main. Remove sensitive details before publishing. Each save creates a GitHub commit and keeps a browser copy. Older browser entries stay local until you publish them individually. Open Learning Log to refresh from GitHub.

Publishing is available on the owner's local development server. Sign in with GitHub CLI using `gh auth login`, set `PHRASE_GITHUB_SYNC=1` in the ignored `.env.local` file, then run `npm run dev -- --hostname 127.0.0.1`. Only enable this on a trusted computer. The server uses the signed-in account to update the fixed file in iwasaki-hub/english-practice. Production builds include the checked-out summaries and do not expose a GitHub writer. If publishing fails, retry the saved entry from Learning Log.

In the app, choose **Practice with ChatGPT Voice** below a phrase to copy a prompt tailored to that phrase. It includes the repository URL and all the context needed to practice, even if ChatGPT cannot access GitHub.

This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
