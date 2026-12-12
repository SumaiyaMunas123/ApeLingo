import { useState, type FormEvent } from "react";
import { CameraButton } from "../components/home/CameraButton";
import { Card } from "../components/ui/Card";
import { ErrorMessage } from "../components/ui/ErrorMessage";
import { useLanguage } from "../context/LanguageContext";
import { t } from "../i18n/strings";
import { submitBoardReading, type BoardReading } from "../lib/boardReading";
import { prepareImage } from "../lib/prepareImage";

export function HomePage() {
  const { lang } = useLanguage();
  const copy = t(lang);
  const [typedNotice, setTypedNotice] = useState(false);
  const [noticeText, setNoticeText] = useState("");
  const [photo, setPhoto] = useState<Blob | null>(null);
  const [photoName, setPhotoName] = useState("");
  const [contribute, setContribute] = useState(false);
  const [photoConsent, setPhotoConsent] = useState(false);
  const [reading, setReading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<BoardReading | null>(null);

  async function handleFileSelected(file: File) {
    setError(null);
    setResult(null);
    setTypedNotice(false);
    setPhoto(null);
    setContribute(false);
    setPhotoConsent(false);
    setPhotoName("");
    try {
      const prepared = await prepareImage(file);
      setPhoto(prepared);
      setPhotoName(file.name);
    } catch (reason) {
      setError(
        reason instanceof Error ? reason.message : copy.uploadImageError,
      );
    }
  }

  function showTextEntry() {
    setTypedNotice(true);
    setPhoto(null);
    setPhotoName("");
    setPhotoConsent(false);
    setError(null);
    setResult(null);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (reading) return;

    setReading(true);
    setError(null);
    setResult(null);
    try {
      const nextResult = photo
        ? await submitBoardReading({
            inputType: "photo",
            photo,
            contribute,
            photoConsent,
          })
        : await submitBoardReading({
            inputType: "text",
            text: noticeText.trim(),
            contribute,
          });
      setResult(nextResult);
    } catch (reason) {
      setError(
        reason instanceof Error
          ? reason.message
          : "Could not read this notice. Try again.",
      );
    } finally {
      setReading(false);
    }
  }

  const hasInput = Boolean(photo) || (typedNotice && noticeText.trim().length > 0);

  return (
    <div className="flex flex-col gap-8 pt-4">
      <div className="space-y-3 text-center">
        <h1 className="text-3xl font-semibold leading-tight text-ink">
          <span lang="si">{copy.appNameApe}</span>
          {copy.appNameRest}
        </h1>
        <p className="text-lg leading-relaxed text-muted">{copy.tagline}</p>
      </div>

      {!typedNotice && !photo ? (
        <CameraButton disabled={reading} onFileSelected={handleFileSelected} />
      ) : null}

      {!typedNotice && !photo ? (
        <button
          type="button"
          onClick={showTextEntry}
          className="text-center text-base font-medium text-brand underline-offset-4 hover:text-brand-hover hover:underline"
        >
          {copy.typeInstead}
        </button>
      ) : null}

      {photo || typedNotice ? (
        <form onSubmit={handleSubmit} className="space-y-4">
          {photo ? (
            <Card>
              <p className="break-all text-sm text-muted">{photoName}</p>
              <label className="mt-4 flex items-start gap-3 text-base leading-relaxed text-ink">
                <input
                  type="checkbox"
                  checked={contribute}
                  disabled={reading}
                  onChange={(event) => {
                    setContribute(event.target.checked);
                    setPhotoConsent(false);
                  }}
                  className="mt-1 h-5 w-5 accent-brand"
                />
                <span>{copy.contributeLabel}</span>
              </label>
              {contribute ? (
                <label className="mt-4 flex items-start gap-3 text-base leading-relaxed text-ink">
                  <input
                    type="checkbox"
                    checked={photoConsent}
                    disabled={reading}
                    onChange={(event) =>
                      setPhotoConsent(event.target.checked)
                    }
                    className="mt-1 h-5 w-5 accent-brand"
                  />
                  <span>{copy.photoConsent}</span>
                </label>
              ) : null}
            </Card>
          ) : (
            <Card>
              <label
                htmlFor="notice-text"
                className="block text-base font-semibold text-ink"
              >
                {copy.typeLabel}
              </label>
              <textarea
                id="notice-text"
                required
                maxLength={5000}
                value={noticeText}
                disabled={reading}
                onChange={(event) => setNoticeText(event.target.value)}
                placeholder={copy.textPlaceholder}
                className="mt-2 min-h-36 w-full resize-y rounded-xl border border-line bg-white p-3 text-base text-ink outline-none focus:border-brand"
              />
              <p className="mt-1 text-right text-sm text-muted">
                {noticeText.length}/5000
              </p>
              <label className="mt-4 flex items-start gap-3 text-base leading-relaxed text-ink">
                <input
                  type="checkbox"
                  checked={contribute}
                  disabled={reading}
                  onChange={(event) => setContribute(event.target.checked)}
                  className="mt-1 h-5 w-5 accent-brand"
                />
                <span>{copy.contributeLabel}</span>
              </label>
            </Card>
          )}

          <button
            type="submit"
            disabled={
              reading ||
              !hasInput ||
              (Boolean(photo) && contribute && !photoConsent)
            }
            className="w-full rounded-xl bg-brand px-4 py-3 text-base font-semibold text-white transition-colors hover:bg-brand-hover disabled:cursor-not-allowed disabled:opacity-50"
          >
            {reading ? copy.readingBoard : copy.readBoard}
          </button>
        </form>
      ) : null}

      {error ? <ErrorMessage>{error}</ErrorMessage> : null}

      {result ? (
        <Card>
          <h2 className="text-lg font-semibold text-ink">
            {result.status === "pending"
              ? copy.pendingHeading
              : copy.resultHeading}
          </h2>
          {result.safety_flag ? (
            <p className="mt-3 text-sm leading-relaxed text-brand">
              {copy.flaggedPhoto}
            </p>
          ) : null}
          <div className="mt-4 space-y-4">
            <section>
              <h3 className="text-sm font-semibold text-muted">
                {copy.originalTextLabel}
              </h3>
              <p
                lang={result.text_language}
                className="mt-1 whitespace-pre-wrap text-base leading-relaxed text-ink"
              >
                {result.original_text}
              </p>
            </section>
            <section>
              <h3 className="text-sm font-semibold text-muted">
                {copy.meaningTamilLabel}
              </h3>
              <p lang="ta" className="mt-1 text-base leading-relaxed text-ink">
                {result.meaning_ta}
              </p>
            </section>
            <section>
              <h3 className="text-sm font-semibold text-muted">
                {copy.meaningEnglishLabel}
              </h3>
              <p lang="en" className="mt-1 text-base leading-relaxed text-ink">
                {result.meaning_en}
              </p>
            </section>
          </div>
          {result.status === "not_verified_yet" ? (
            <p className="mt-4 text-sm leading-relaxed text-muted">
              {copy.unverifiedNote}
            </p>
          ) : null}
        </Card>
      ) : null}

      {photo ? (
        <button
          type="button"
          disabled={reading}
          onClick={() => {
            setPhoto(null);
            setPhotoName("");
            setPhotoConsent(false);
            setContribute(false);
            setError(null);
          }}
          className="text-center text-base font-medium text-brand underline-offset-4 hover:text-brand-hover hover:underline disabled:opacity-50"
        >
          {copy.changePhoto}
        </button>
      ) : null}
      {typedNotice ? (
        <button
          type="button"
          disabled={reading}
          onClick={showTextEntry}
          className="text-center text-base font-medium text-brand underline-offset-4 hover:text-brand-hover hover:underline disabled:opacity-50"
        >
          {copy.typeInstead}
        </button>
      ) : null}
      {result ? (
        <button
          type="button"
          onClick={() => {
            setPhoto(null);
            setPhotoName("");
            setNoticeText("");
            setTypedNotice(false);
            setContribute(false);
            setPhotoConsent(false);
            setResult(null);
            setError(null);
          }}
          className="text-center text-base font-medium text-brand underline-offset-4 hover:text-brand-hover hover:underline"
        >
          {copy.newReading}
        </button>
      ) : null}
    </div>
  );
}
