import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Card } from "../components/ui/Card";
import { ErrorMessage } from "../components/ui/ErrorMessage";
import { InfoPage, type InfoSection } from "../components/legal/InfoPage";
import { useLanguage } from "../context/LanguageContext";
import { useConsent } from "../context/useConsent";
import { t } from "../i18n/strings";

const terms: Record<"en" | "ta", readonly InfoSection[]> = {
  en: [
    {
      heading: "What this service is",
      paragraphs: [
        "ApeLingo is being built to explain Sinhala and English public notices in Tamil and English. This draft describes the planned service; photo and text reading are not available in this build yet.",
      ],
    },
    {
      heading: "AI readings can be wrong",
      paragraphs: [
        "AI-generated meanings may be inaccurate. Only a result marked Verified has been reviewed and approved by an admin. Do not rely on an unverified result for an important or urgent decision.",
      ],
    },
    {
      heading: "Photos and respectful use",
      paragraphs: [
        "Notice text and read-only photos are sent to Google Gemini for reading and translation. Read-only photos are not stored by ApeLingo. Google processes submitted content under its own service terms and privacy practices.",
        "A photo is stored in our private review bucket only if you separately choose Contribute and agree to photo storage. Pending contribution photos and extracted text stay private until an admin reviews them. Rejected photos are deleted when rejected. Do not submit photos containing faces or vehicle number plates. An admin must check a photo before marking it publishable. Photos not marked publishable are deleted when approved; publishable photos remain private until deletion is requested.",
      ],
    },
    {
      heading: "Your choices",
      paragraphs: [
        "Using ApeLingo will not require an account. Optional email login and data deletion are planned but are not available in this build. You can read the draft Privacy Policy before accepting these terms.",
      ],
    },
  ],
  ta: [
    {
      heading: "இந்தச் சேவை என்ன",
      paragraphs: [
        "சிங்கள மற்றும் ஆங்கிலப் பொது அறிவிப்புகளைத் தமிழிலும் ஆங்கிலத்திலும் விளக்குவதற்காக අපේLingo உருவாக்கப்படுகிறது. இது திட்டமிடப்பட்ட சேவைக்கான வரைவு; இந்தப் பதிப்பில் படம் மற்றும் உரை வாசிப்பு இன்னும் கிடைக்காது.",
      ],
    },
    {
      heading: "AI வாசிப்பு தவறாக இருக்கலாம்",
      paragraphs: [
        "AI உருவாக்கும் பொருள் தவறாக இருக்கலாம். “உறுதிப்படுத்தப்பட்டது” என்று குறிக்கப்பட்ட பதில் மட்டுமே நிர்வாகியால் சரிபார்த்து அங்கீகரிக்கப்பட்டது. முக்கியமான அல்லது அவசரமான முடிவுகளுக்கு உறுதிப்படுத்தப்படாத பதிலை நம்ப வேண்டாம்.",
      ],
    },
    {
      heading: "புகைப்படங்கள் மற்றும் பாதுகாப்பான பயன்பாடு",
      paragraphs: [
        "அறிவிப்பு உரையும் “வாசிப்பு மட்டும்” படங்களும் வாசிப்பு மற்றும் மொழிபெயர்ப்புக்காக Google Gemini-க்கு அனுப்பப்படும். வாசிப்பு மட்டும் படங்களை අපේLingo சேமிக்காது. அனுப்பப்படும் உள்ளடக்கத்தை Google தனது சேவை விதிமுறைகள் மற்றும் தனியுரிமை நடைமுறைகளின்படி செயலாக்கும்.",
        "“பங்களிக்க” என்பதைத் தேர்ந்தெடுத்து படச் சேமிப்புக்கு ஒப்புக்கொண்டால் மட்டுமே படம் எங்கள் தனிப்பட்ட ஆய்வுக் களஞ்சியத்தில் சேமிக்கப்படும். நிலுவைப் படங்களும் பிரித்தெடுக்கப்பட்ட உரையும் நிர்வாகி ஆய்வு செய்யும் வரை தனிப்பட்டவையாக வைக்கப்படும். நிராகரிக்கப்பட்ட படங்கள் நிராகரிக்கும் போது நீக்கப்படும். முகங்கள் அல்லது வாகனப் பதிவு எண்கள் உள்ள படங்களை அனுப்ப வேண்டாம். படத்தை வெளியிடத்தக்கது எனக் குறிக்கும் முன் நிர்வாகி சரிபார்க்க வேண்டும். வெளியிடத்தக்கது எனக் குறிக்கப்படாத படங்கள் ஒப்புதல் நேரத்தில் நீக்கப்படும்; வெளியிடத்தக்க படங்களும் தனிப்பட்டவையே, நீக்கக் கோரிக்கை வரும் வரை வைக்கப்படும்.",
      ],
    },
    {
      heading: "உங்கள் தேர்வுகள்",
      paragraphs: [
        "கணக்கு இல்லாமல் අපේLingo-வைப் பயன்படுத்தலாம். விருப்ப மின்னஞ்சல் உள்நுழைவும் தரவு நீக்கமும் திட்டமிடப்பட்டுள்ளன; இந்தப் பதிப்பில் இன்னும் கிடைக்காது. ஏற்கும் முன் வரைவு தனியுரிமைக் கொள்கையைப் படிக்கலாம்.",
      ],
    },
  ],
};

export function TermsPage() {
  const { accepted, saving, error, acceptTerms } = useConsent();
  const { lang } = useLanguage();
  const copy = t(lang);
  const navigate = useNavigate();
  const [checked, setChecked] = useState(false);

  async function handleAccept() {
    if (!checked) return;
    if (await acceptTerms()) navigate("/", { replace: true });
  }

  return (
    <InfoPage
      title={copy.termsTitle}
      draft
      draftLabel={copy.draftLabel}
      draftNote={copy.termsDraftNote}
      sections={terms[lang]}
    >
      {!accepted ? (
        <Card>
          <label className="flex items-start gap-3 text-base leading-relaxed text-ink">
            <input
              type="checkbox"
              checked={checked}
              onChange={(event) => setChecked(event.target.checked)}
              className="mt-1 h-5 w-5 accent-brand"
            />
            <span>{copy.consentCheckbox}</span>
          </label>
          {error ? <div className="mt-4"><ErrorMessage>{error}</ErrorMessage></div> : null}
          <button
            type="button"
            disabled={!checked || saving}
            onClick={handleAccept}
            className="mt-5 w-full rounded-xl bg-brand px-4 py-3 text-base font-semibold text-white transition-colors hover:bg-brand-hover disabled:cursor-not-allowed disabled:opacity-50"
          >
            {saving ? copy.consentSaving : copy.consentAccept}
          </button>
        </Card>
      ) : null}
    </InfoPage>
  );
}
