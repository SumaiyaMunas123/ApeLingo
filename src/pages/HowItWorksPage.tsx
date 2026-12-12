import { InfoPage, type InfoSection } from "../components/legal/InfoPage";
import { useLanguage } from "../context/LanguageContext";
import { t } from "../i18n/strings";

const steps: Record<"en" | "ta", readonly InfoSection[]> = {
  en: [
    {
      heading: "1. Share a notice",
      paragraphs: [
        "Take a photo or type Sinhala or English notice text. Read-only photos are not stored by ApeLingo. Choose Contribute only if you want the reading saved privately for admin review; a contribution photo also needs separate storage consent.",
      ],
    },
    {
      heading: "2. Read the meaning",
      paragraphs: [
        "The server checks the request and sends the notice to Google Gemini, which returns the text and Tamil and English meanings. This step does not yet look up verified boards.",
      ],
    },
    {
      heading: "3. Check the badge",
      paragraphs: [
        "AI results are marked Not verified yet because neither verified-board lookup nor admin review is available yet. AI readings can be wrong. Contributions stay private and pending until the admin review feature is built.",
      ],
    },
  ],
  ta: [
    {
      heading: "1. அறிவிப்பைப் பகிருங்கள்",
      paragraphs: [
        "படமெடுக்கவும் அல்லது சிங்கள/ஆங்கில அறிவிப்பு உரையைத் தட்டச்சு செய்யவும். “வாசிப்பு மட்டும்” படங்களை අපේLingo சேமிக்காது. வாசிப்பை நிர்வாகி ஆய்வுக்காகத் தனிப்பட்ட முறையில் சேமிக்க விரும்பினால் “பங்களிக்க” என்பதைத் தேர்ந்தெடுக்கவும்; பங்களிப்பு படத்தைச் சேமிக்க தனி ஒப்புதலும் தேவை.",
      ],
    },
    {
      heading: "2. பொருளைப் படியுங்கள்",
      paragraphs: [
        "சேவையகம் கோரிக்கையைச் சரிபார்த்து, அறிவிப்பை Google Gemini-க்கு அனுப்பும். அது உரையையும் தமிழ் மற்றும் ஆங்கிலப் பொருளையும் வழங்கும். இந்தப் படியில் உறுதிப்படுத்தப்பட்ட பலகைகள் தேடப்படுவதில்லை.",
      ],
    },
    {
      heading: "3. குறியீட்டைச் சரிபாருங்கள்",
      paragraphs: [
        "உறுதிப்படுத்தப்பட்ட தேடலும் நிர்வாகி ஆய்வும் இன்னும் கிடைக்காததால் AI பதில்கள் “இன்னும் உறுதிப்படுத்தப்படவில்லை” எனக் குறிக்கப்படும். AI வாசிப்பு தவறாக இருக்கலாம். நிர்வாகி ஆய்வு வசதி உருவாகும் வரை பங்களிப்புகள் தனிப்பட்ட நிலுவையில் இருக்கும்.",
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
