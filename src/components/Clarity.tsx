import Script from "next/script";

/**
 * Microsoft Clarity, même projet que la boutique pour suivre un visiteur de l'une à l'autre.
 *
 * - Actif uniquement sur le site en ligne, pas en local ni sur les previews Vercel.
 * - La landing n'a pas de bandeau cookies : on refuse donc les cookies Clarity par défaut.
 * - Exception : si la boutique a déjà posé `_clck` (cookie partagé sur .sokai.club), on n'envoie
 *   rien, car un refus effacerait ce cookie et couperait le parcours du visiteur.
 */
const CLARITY_SNIPPET = `
if (/^(www\\.)?sokai\\.club$/.test(location.hostname)) {
  (function(c,l,a,r,i,t,y){
    c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
    t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;
    y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);
  })(window, document, "clarity", "script", "z29l91uddf");
  if (!/(^|; )_clck=/.test(document.cookie)) {
    window.clarity("consentv2", { ad_Storage: "denied", analytics_Storage: "denied" });
  }
}
`;

export default function Clarity() {
  return (
    <Script id="microsoft-clarity" strategy="afterInteractive">
      {CLARITY_SNIPPET}
    </Script>
  );
}
