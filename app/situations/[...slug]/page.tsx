import { notFound } from "next/navigation";
import Practice from "../../_components/practice";
import { phrases, situations } from "../../_lib/phrases";

type Props = { params: Promise<{ slug: string[] }> };

export function generateStaticParams() {
  return [
    ...situations.map(name => ({ slug: [name.toLowerCase()] })),
    ...phrases.map(({ situation, id }) => ({ slug: [situation.toLowerCase(), id] })),
  ];
}

async function getPhrase(params: Props["params"]) {
  const { slug } = await params;
  const [category, id] = slug;
  if (slug.length > 2) notFound();

  return phrases.find(phrase =>
    phrase.situation.toLowerCase() === category &&
    (id === undefined || phrase.id === id)
  ) ?? notFound();
}

export async function generateMetadata({ params }: Props) {
  const phrase = await getPhrase(params);
  return { title: phrase.situation + " English | Phrase" };
}

export default async function SituationPage({ params }: Props) {
  return <Practice phrase={await getPhrase(params)} />;
}
