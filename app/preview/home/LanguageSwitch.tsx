"use client"

export default function LanguageSwitch({pl}: {pl:boolean}) {
  const next = pl ? "en" : "pl"
  return <button type="button" className="language-switch" lang={next}
    aria-label={pl ? "Switch to English" : "Przełącz na polski"}
    onClick={() => {
      document.cookie = "dg-language=" + next + "; Path=/; Max-Age=31536000; SameSite=Lax"
      window.location.reload()
    }}>{next.toUpperCase()}</button>
}
