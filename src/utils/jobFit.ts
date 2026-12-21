// Decides whether an ad asks for something the profile does not have. Unclear cases are kept with a warning.
// ponytail: wording rules, swap for an LLM check if too many ads are judged wrongly.

/** `native` words only ever mean the language, so a mention counts without words such as "fluent" around it. */
const MISSING_LANGUAGES: { name: string; english: string; native?: string }[] = [
  { name: "German", english: "German", native: "Deutsch|Deutschkenntnisse\\p{L}*|Deutsch-?Kenntnisse|nemeck\\p{L}+ jazyk\\p{L}*|nemčin\\p{L}+|němčin\\p{L}+|německ\\p{L}+ jazyk\\p{L}*|niemiecki(?:ego|m)?" },
  { name: "Czech", english: "Czech", native: "češtin\\p{L}+|česk\\p{L}+ jazyk\\p{L}*" },
  { name: "Polish", english: "Polish", native: "język\\p{L}* polski\\p{L}*|polskiego" },
  { name: "French", english: "French", native: "Französisch\\p{L}*" },
  ...["Spanish", "Italian", "Dutch", "Portuguese", "Hungarian", "Romanian", "Swedish", "Danish", "Norwegian", "Finnish",
    "Arabic", "Turkish", "Greek", "Hebrew", "Ukrainian", "Russian", "Japanese", "Korean", "Mandarin", "Chinese"].map((name) => ({ name, english: name })),
];

const SPOKEN = "english|englisch\\p{L}*|anglick\\p{L}*|angličtin\\p{L}*|angielski\\p{L}*|slovak|hindi|malayalam";
const OR = "(?:or|oder|alebo|nebo|lub|and/or)";
const re = (source: string, flags = "iu") => new RegExp(source, flags);

const SKILL_BEFORE = re("(?:fluen\\p{L}+|proficien\\p{L}+|native|bilingual|speak(?:s|er|ing)?|command of|knowledge of|languages?(?: requirements?| skills)?:?|skills in|written|spoken|[BC][12])[^.;]{0,45}$|english ?(?:/|&|and) ?$");
const WITH_BEFORE = re("(?<!\\p{L})with $");
const LIST_END = re("^\\s*(?:$|[.,;()|/&]|and\\b)");
const SKILL_AFTER = re("^[^.;]{0,30}?(?:[- ]speak(?:er|ing)|language|skills|fluen|proficien|required|mandatory|is a must|\\b[BC][12]\\b)");
// "German-speaking clients" or "the German market" describe the work, not the applicant.
const ABOUT_MARKET = re("^(?:[- ]speaking)?(?: and \\p{L}+)? (?:market|countr|region|client|customer|lender|compan|entity|office|team|law|republic|B2B|landscape)");
const OPTIONAL_AFTER = re("^(?:(?!english|englisch)[^.;*•]){0,70}?(?:\\bplus\\b|advantage|\\basset|a bonus|beneficial|desirable|preferred|preferable|not (?:mandatory|required|necessary|a must)|optional|(?:is|are|[-–—:(]) ?(?:a )?nice[- ]to[- ]have|von Vorteil|wünschenswert|kein\\p{L}* (?:Muss|Voraussetzung)|výhod|mile widzian|atut)");
const OPTIONAL_BEFORE = re("(?:ideally|preferably|optional\\p{L}*|a plus:?|advantage:?|idealerweise|výhod\\p{L}*:?|mile widzian\\p{L}*:?)[^.;*•]{0,40}$");
const OPTIONAL_HEADING = "nice[- ]to[- ]haves?|good to have|bonus (?:points|qualities|skills)|preferred (?:qualifications|skills|experience)";
const OTHER_HEADING = "must[- ]haves?|requirements|minimum qualifications|what you(?:'ll)? (?:bring|need)|we offer|benefits|responsibilities";

function underOptionalHeading(before: string): boolean {
  const last = (source: string) => [...before.slice(-300).matchAll(re(source, "giu"))].at(-1)?.index ?? -1;
  return last(OPTIONAL_HEADING) > last(OTHER_HEADING);
}

type Need = "must" | "optional" | undefined;

function languageNeed(text: string, english: string, native?: string): Need {
  let need: Need;
  for (const match of text.matchAll(re(`(?<!\\p{L})(?:${native ? `(${native})|` : "()"}${english})(?!\\p{L})`, "giu"))) {
    const before = text.slice(0, match.index);
    const after = text.slice(match.index + match[0].length);
    if (!match[1] && (ABOUT_MARKET.test(after) || !(SKILL_BEFORE.test(before.slice(-90)) || SKILL_AFTER.test(after) || (WITH_BEFORE.test(before.slice(-10)) && LIST_END.test(after))))) continue;

    const optional =
      OPTIONAL_AFTER.test(after) || OPTIONAL_BEFORE.test(before.slice(-90)) || underOptionalHeading(before) ||
      re(`^\\s*${OR}\\s*(?:${SPOKEN})(?!\\p{L})`).test(after) || re(`(?<!\\p{L})(?:${SPOKEN})\\s*${OR}\\s*$`).test(before.slice(-40));
    if (!optional) return "must";
    need = "optional";
  }
  return need;
}

function adLanguage(text: string): string | undefined {
  const count = (pattern: RegExp) => text.match(pattern)?.length ?? 0;
  // ponytail: letters unique to each language, enough hits to rule out place and company names.
  if (count(/[řůě]/gi) >= 8) return "Czech";
  if (count(/[łąęś]/gi) >= 8) return "Polish";
  if (count(/[ľĺŕ]/gi) >= 4) return "Slovak";
  if (count(/\b(und|für|mit|wir|sie)\b/gi) >= 8) return "German";
  if (count(/\b(het|een|voor|wij|jij|onze)\b/gi) >= 8) return "Dutch";
  if (count(/\b(vous|nous|avec|pour|dans)\b/gi) >= 8) return "French";
  if (count(/\b(para|los|las|una|nuestro)\b/gi) >= 8) return "Spanish";
}

/** `skip` is a requirement the profile cannot meet; `warning` is something to check in the ad. */
export function checkFit(title: string, description: string): { skip?: string; warning?: string } {
  const text = `${title}. ${description}`;

  if (re("(?<!\\p{L})(?:intern|internship|trainee|students?|working student|werkstudent\\p{L}*|praktik\\p{L}+|stáž\\p{L}*|staż\\p{L}*)(?!\\p{L})").test(title)) {
    return { skip: "Student or trainee role" };
  }
  if (/\bcitizenship (is )?(required|mandatory)|must (be|hold) (an? )?[\w.]+ citizen|\bcitizens only\b|(active|current|valid) ([\w/]+ ){0,3}clearance|clearance (is )?(required|mandatory)/i.test(text)) {
    return { skip: "Citizenship or security clearance required" };
  }

  const needs = MISSING_LANGUAGES.map(({ name, english, native }) => ({ name, need: languageNeed(text, english, native) }));
  const must = needs.find(({ need }) => need === "must");
  if (must) return { skip: `${must.name} required` };

  const written = adLanguage(description);
  const isOptional = (name: string) => needs.some((n) => n.name === name && n.need === "optional");
  // Slovak is on the profile at elementary level, so Slovak ads stay in the list.
  if (written === "Slovak" || (!written && languageNeed(text, "Slovak", "slovensk\\p{L}+ jazyk\\p{L}*|slovenčin\\p{L}+") === "must")) {
    return { warning: "Slovak may be required" };
  }
  if (written && !isOptional(written)) return { skip: `Written in ${written}` };
  if (/\((m\/w\/d|w\/m\/d)\)/i.test(title) && !isOptional("German")) return { warning: "German may be required" };
  return {};
}
