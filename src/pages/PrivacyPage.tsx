import { InfoPage, type InfoSection } from "../components/legal/InfoPage";
import { useLanguage } from "../context/LanguageContext";
import { t } from "../i18n/strings";

const privacy: Record<"en" | "ta", readonly InfoSection[]> = {
  en: [
    {
      heading: "Draft status",
      paragraphs: [
        "This draft describes the current service. Photo and text readings are sent to Google Gemini; they are not stored as board entries unless you choose Contribute. The server stores your terms acceptance with its version, device id, and acceptance time. Your browser also stores a random device id and your interface-language choice. Optional email login and data deletion are not available yet.",
      ],
    },
    {
      heading: "What the service stores",
      paragraphs: [
        "If you choose Contribute, the service stores the board's original text, language, Tamil and English meanings, review status, and a random device identifier. The contribution remains private and pending. The admin review interface is not available yet. Optional email login is planned; email is not collected in this build.",
      ],
    },
    {
      heading: "Photos and Google Gemini",
      paragraphs: [
        "Notice text and read-only photos are sent to Google Gemini for reading and translation. Read-only photos are not stored in ApeLingo's photo bucket. Google processes submitted content under its own service terms and privacy practices.",
        "A photo is stored only after you choose Contribute and separately agree to photo storage. Pending contributions keep both the photo and extracted text private until an admin reviews them; the admin review interface is not available yet, so contributions may remain pending. The planned review flow will delete rejected photos. At approval, an admin may mark a photo publishable only after checking that it has no faces or number plates. This flag does not make the photo public. If not marked publishable, the photo is deleted at approval and only its text and meaning remain. Publishable photos stay private and are kept until someone requests deletion.",
      ],
    },
    {
      heading: "Who can see information",
      paragraphs: [
        "Only board entries an admin marks Verified can be read publicly. Pending contributions are private. Suggestions, reports, and deletion requests are not available yet. Contributor names are not shown publicly.",
      ],
    },
    {
      heading: "Retention and deletion",
      paragraphs: [
        "Pending contributions keep their photo and extracted text until an admin reviews them. The admin review interface is not available yet, so pending contributions may remain stored until it is built. When review is available, rejected photos will be deleted immediately; on approval, photos not marked publishable will be deleted, while publishable photos remain private until someone requests deletion. The retention period for approved board text has not yet been decided and must be set before contributions can be approved. A Delete my data request feature is planned but not available yet.",
      ],
    },
  ],
  ta: [
    {
      heading: "வரைவு நிலை",
      paragraphs: [
        "தற்போதைய சேவையை விளக்கும் வரைவு இது. படம் மற்றும் உரை வாசிப்புகள் Google Gemini-க்கு அனுப்பப்படும்; “பங்களிக்க” என்பதைத் தேர்ந்தெடுக்காவிட்டால் அவை பலகைப் பதிவுகளாகச் சேமிக்கப்படாது. சேவையகம் விதிமுறை பதிப்பு, சாதன அடையாளம், ஏற்றுக்கொண்ட நேரம் ஆகியவற்றைச் சேமிக்கும். உலாவி சீரற்ற சாதன அடையாளத்தையும் இடைமுக மொழியையும் சேமிக்கும். விருப்ப மின்னஞ்சல் உள்நுழைவும் தரவு நீக்கமும் இன்னும் கிடைக்கவில்லை.",
      ],
    },
    {
      heading: "தற்போதைய சேவை சேமிப்பவை",
      paragraphs: [
        "“பங்களிக்க” என்பதைத் தேர்ந்தெடுத்தால், பலகையின் மூல உரை, மொழி, தமிழ் மற்றும் ஆங்கிலப் பொருள், ஆய்வு நிலை, சீரற்ற சாதன அடையாளம் ஆகியவை சேமிக்கப்படும். பங்களிப்பு தனிப்பட்ட நிலுவையில் இருக்கும்; நிர்வாகி ஆய்வுப் பக்கம் இன்னும் கிடைக்கவில்லை. விருப்ப மின்னஞ்சல் உள்நுழைவு திட்டமிடப்பட்டுள்ளது; இந்தப் பதிப்பில் மின்னஞ்சல் சேகரிக்கப்படவில்லை.",
      ],
    },
    {
      heading: "புகைப்படங்கள் மற்றும் Google Gemini",
      paragraphs: [
        "அறிவிப்பு உரையும் “வாசிப்பு மட்டும்” படங்களும் வாசிப்பு மற்றும் மொழிபெயர்ப்புக்காக Google Gemini-க்கு அனுப்பப்படும். வாசிப்பு மட்டும் படங்களை අපේLingo படக் களஞ்சியத்தில் சேமிக்காது. அனுப்பப்படும் உள்ளடக்கத்தை Google தனது சேவை விதிமுறைகள் மற்றும் தனியுரிமை நடைமுறைகளின்படி செயலாக்கும்.",
        "“பங்களிக்க” என்பதைத் தேர்ந்தெடுத்து படச் சேமிப்புக்கு தனியாக ஒப்புக்கொண்ட பிறகே படம் சேமிக்கப்படும். நிலுவைப் பங்களிப்புகளின் படமும் பிரித்தெடுக்கப்பட்ட உரையும் நிர்வாகி ஆய்வு செய்யும் வரை தனிப்பட்டவையாக இருக்கும்; நிர்வாகி ஆய்வுப் பக்கம் இன்னும் கிடைக்காததால் அவை நிலுவையில் நீடிக்கலாம். உருவாக்கப்படவுள்ள ஆய்வு நடைமுறையில் நிராகரிக்கப்பட்ட படங்கள் உடனடியாக நீக்கப்படும். ஒப்புதல் அளிக்கும் போது, முகங்களும் வாகனப் பதிவு எண்களும் இல்லை என்று சரிபார்த்த பிறகே நிர்வாகி படத்தை வெளியிடத்தக்கது எனக் குறிக்கலாம். இந்தக் குறி படத்தைப் பொதுவில் காட்டாது. அவ்வாறு குறிக்காவிட்டால், ஒப்புதல் நேரத்தில் படம் நீக்கப்பட்டு உரையும் பொருளும் மட்டும் இருக்கும். வெளியிடத்தக்க படங்களும் தனிப்பட்டவையே; நீக்கக் கோரிக்கை வரும் வரை வைக்கப்படும்.",
      ],
    },
    {
      heading: "யார் தகவலைப் பார்க்கலாம்",
      paragraphs: [
        "நிர்வாகி “உறுதிப்படுத்தப்பட்டது” எனக் குறித்த பலகைகளை மட்டுமே பொதுவில் வாசிக்கலாம். நிலுவைப் பங்களிப்புகள் தனிப்பட்டவை. பரிந்துரைகள், புகார்கள், நீக்கக் கோரிக்கைகள் இன்னும் கிடைக்கவில்லை. பங்களிப்பாளர்களின் பெயர்கள் பொதுவில் காட்டப்படாது.",
      ],
    },
    {
      heading: "சேமிப்பு காலம் மற்றும் நீக்கம்",
      paragraphs: [
        "நிலுவைப் பங்களிப்புகளின் படமும் பிரித்தெடுக்கப்பட்ட உரையும் நிர்வாகி ஆய்வு செய்யும் வரை வைக்கப்படும். நிர்வாகி ஆய்வுப் பக்கம் இன்னும் கிடைக்காததால், அது உருவாக்கப்படும் வரை பங்களிப்புகள் நிலுவையில் இருக்கலாம். ஆய்வு கிடைத்ததும், நிராகரிக்கப்பட்ட படங்கள் உடனடியாக நீக்கப்படும்; ஒப்புதலின் போது வெளியிடத்தக்கது எனக் குறிக்கப்படாத படங்கள் நீக்கப்படும், குறிக்கப்பட்ட படங்கள் தனிப்பட்டவையாகவே நீக்கக் கோரிக்கை வரும் வரை வைக்கப்படும். அங்கீகரிக்கப்பட்ட பலகை உரைகளுக்கான சேமிப்பு காலம் இன்னும் தீர்மானிக்கப்படவில்லை; பங்களிப்புகளை அங்கீகரிப்பதற்கு முன் அது தீர்மானிக்கப்பட வேண்டும். “என் தரவை நீக்கு” வசதி திட்டமிடப்பட்டுள்ளது; இன்னும் கிடைக்காது.",
      ],
    },
  ],
};

export function PrivacyPage() {
  const { lang } = useLanguage();
  const copy = t(lang);

  return (
    <InfoPage
      title={copy.privacyTitle}
      draft
      draftLabel={copy.draftLabel}
      draftNote={copy.privacyDraftNote}
      sections={privacy[lang]}
    />
  );
}
