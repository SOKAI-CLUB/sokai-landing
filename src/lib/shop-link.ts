import { useCallback, useSyncExternalStore } from "react";

const SHOP_ORIGIN = "https://shop.sokai.club";

const UTM_PARAMS = [
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_term",
  "utm_content",
  "utm_id",
];

/** Identifiants de clic publicitaire : ChatGPT Ads, Meta, Google, TikTok, Microsoft, AppLovin. */
const CLICK_ID_PARAMS = [
  "oppref",
  "olref",
  "fbclid",
  "gclid",
  "gbraid",
  "wbraid",
  "ttclid",
  "msclkid",
  "alart",
  "aleid",
];

const isOwnSource = (value: string) => value === "sokai.club" || value.endsWith(".sokai.club");

/** Domaine du site d'où vient le visiteur, ou null s'il est inconnu ou s'il s'agit de SOKAI. */
function getReferrerHost(referrer: string): string | null {
  try {
    const host = new URL(referrer).hostname.replace(/^(www|m|l|lm)\./, "");
    return host && !isOwnSource(host) ? host : null;
  } catch {
    return null;
  }
}

/**
 * Origine du visiteur, sous forme de query string. Vide si elle est inconnue.
 * Les UTM d'arrivée priment sur le site référent.
 */
export function readTrafficSource(search: string, referrer: string): string {
  const incoming = new URLSearchParams(search);
  const source = new URLSearchParams();
  const utmSource = incoming.get("utm_source");

  if (utmSource && !isOwnSource(utmSource)) {
    for (const name of UTM_PARAMS) {
      const value = incoming.get(name);
      if (value) source.set(name, value);
    }
  } else {
    const host = getReferrerHost(referrer);
    if (host) {
      source.set("utm_source", host);
      source.set("utm_medium", "referral");
    }
  }

  for (const name of CLICK_ID_PARAMS) {
    const value = incoming.get(name);
    if (value) source.set(name, value);
  }

  return source.toString();
}

/**
 * Lien vers la boutique. `landing_cta` indique toujours le bouton cliqué. Les UTM portent
 * l'origine réelle du visiteur si elle est connue, sinon ceux de la landing.
 */
export function buildShopUrl(
  path: string,
  trafficSource: string,
  campaign: string,
  placement: string,
): string {
  const params = new URLSearchParams(trafficSource);

  if (!params.has("utm_source")) {
    params.set("utm_source", "sokai.club");
    params.set("utm_medium", "landing");
    params.set("utm_campaign", campaign);
    params.set("utm_content", placement);
  }
  params.set("landing_cta", placement);

  return `${SHOP_ORIGIN}${path}?${params}`;
}

// Lue une seule fois, à l'arrivée, et gardée en mémoire : rien n'est stocké dans le navigateur.
let landingSource: string | undefined;

const getSnapshot = () => {
  landingSource ??= readTrafficSource(window.location.search, document.referrer);
  return landingSource;
};
const getServerSnapshot = () => "";
const subscribe = () => () => {};

/** Le site est exporté en statique : l'origine n'est ajoutée aux liens qu'une fois la page chargée. */
export function useShopUrl(path: string, campaign: string) {
  const trafficSource = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  return useCallback(
    (placement: string) => buildShopUrl(path, trafficSource, campaign, placement),
    [path, trafficSource, campaign],
  );
}
