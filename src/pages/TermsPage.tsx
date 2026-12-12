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
        "When photo reading is enabled, a read-only photo will be sent to Google Gemini for reading and will not be stored by ApeLingo. A photo is stored in our private review bucket only if you separately choose Contribute.",
        "Do not submit photos containing faces or vehicle number plates. Contributed photos are reviewed by an admin. Photos not marked publishable are deleted when approved; publishable photos remain private and are kept until deletion is requested.",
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
        "பட வாசிப்பு தொடங்கியதும், “வாசிப்பு மட்டும்” முறையில் படம் Google Gemini-க்கு வாசிப்பதற்காக அனுப்பப்படும்; අපේLingo-வில் சேமிக்கப்படாது. “பங்களிக்க” என்பதைத் தனியாகத் தேர்ந்தெடுத்தால் மட்டுமே படம் எங்கள் தனிப்பட்ட ஆய்வுக் களஞ்சியத்தில் சேமிக்கப்படும்.",
        "முகங்கள் அல்லது வாகனப் பதிவு எண்கள் உள்ள படங்களை அனுப்ப வேண்டாம். பங்களிப்பு படங்களை நிர்வாகி பார்ப்பார். வெளியிடத்தக்கது என்று குறிக்கப்படாத படங்கள் ஒப்புதல் நேரத்தில் நீக்கப்படும்; வெளியிடத்தக்க படங்களும் தனிப்பட்டவையே, நீக்கக் கோரிக்கை வரும் வரை வைக்கப்படும்.",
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
