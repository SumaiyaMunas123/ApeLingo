import { InfoPage, type InfoSection } from "../components/legal/InfoPage";
import { useLanguage } from "../context/LanguageContext";
import { t } from "../i18n/strings";

const steps: Record<"en" | "ta", readonly InfoSection[]> = {
  en: [
    {
      heading: "1. Share a notice",
      paragraphs: [
        "When reading is available, take a photo or type the Sinhala or English words. Read-only photos are not kept by ApeLingo. Choose Contribute only if you want the photo stored privately for review.",
      ],
    },
    {
      heading: "2. Read the meaning",
      paragraphs: [
        "A server checks the request and searches entries already approved by an admin. If none match, AI can draft a Tamil and English meaning.",
      ],
    },
    {
      heading: "3. Check the badge",
      paragraphs: [
        "Verified means an admin reviewed and approved the entry. Not verified yet means it is an AI reading that has not been checked by a person. AI readings can be wrong.",
      ],
    },
  ],
  ta: [
    {
      heading: "1. அறிவிப்பைப் பகிருங்கள்",
      paragraphs: [
        "வாசிப்பு வசதி கிடைக்கும் போது, படமெடுக்கவும் அல்லது சிங்கள/ஆங்கில உரையைத் தட்டச்சு செய்யவும். “வாசிப்பு மட்டும்” படங்களை අපේLingo சேமிக்காது. ஆய்வுக்காகப் படம் தனிப்பட்ட முறையில் சேமிக்க வேண்டுமெனில் மட்டுமே “பங்களிக்க” என்பதைத் தேர்ந்தெடுக்கவும்.",
      ],
    },
    {
      heading: "2. பொருளைப் படியுங்கள்",
      paragraphs: [
        "சேவையகம் கோரிக்கையைச் சரிபார்த்து, நிர்வாகி ஏற்கனவே அங்கீகரித்த பதிவுகளைத் தேடும். பொருத்தம் இல்லாவிட்டால், AI தமிழ் மற்றும் ஆங்கிலப் பொருளை வரைவு செய்யலாம்.",
      ],
    },
    {
      heading: "3. குறியீட்டைச் சரிபாருங்கள்",
      paragraphs: [
        "“உறுதிப்படுத்தப்பட்டது” என்றால் நிர்வாகி பதிவைச் சரிபார்த்து அங்கீகரித்துள்ளார். “இன்னும் உறுதிப்படுத்தப்படவில்லை” என்றால் அது மனிதர் சரிபார்க்காத AI வாசிப்பு. AI வாசிப்பு தவறாக இருக்கலாம்.",
      ],
    },
  ],
};

export function HowItWorksPage() {
  const { lang } = useLanguage();
  const copy = t(lang);
  return (
    <InfoPage
      title={copy.howTitle}
      intro={copy.howIntro}
      sections={steps[lang]}
    />
  );
}
