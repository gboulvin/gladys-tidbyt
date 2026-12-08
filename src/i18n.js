// Texts shown by the code (toasts, statuses): multi-language objects, like the
// manifest. Gladys picks the language of the user; `en` is mandatory.

export const TEXTS = {
  notConfigured: {
    en: 'Fill in the API token and the device ID in the configuration.',
    fr: "Renseignez le jeton d'API et l'identifiant de l'appareil dans la configuration.",
    de: 'Tragen Sie API-Token und Geräte-ID in der Konfiguration ein.',
    es: 'Introduzca el token de API y el ID del dispositivo en la configuración.',
  },
  initFailed: {
    en: 'Initialization failed, check the integration logs.',
    fr: "L'initialisation a échoué, consultez les logs de l'intégration.",
    de: 'Initialisierung fehlgeschlagen, siehe Logs der Integration.',
    es: 'La inicialización falló, consulte los registros de la integración.',
  },
  unreachable: {
    en: 'The Tidbyt cloud does not answer for this device.',
    fr: 'Le cloud Tidbyt ne répond pas pour cet appareil.',
    de: 'Die Tidbyt-Cloud antwortet für dieses Gerät nicht.',
    es: 'La nube de Tidbyt no responde para este dispositivo.',
  },
  connected: {
    en: 'Connected to the Tidbyt cloud: "{name}".',
    fr: 'Connecté au cloud Tidbyt : « {name} ».',
    de: 'Mit der Tidbyt-Cloud verbunden: „{name}“.',
    es: 'Conectado a la nube de Tidbyt: «{name}».',
  },
  pushed: {
    en: 'Image sent to the Tidbyt.',
    fr: 'Image envoyée au Tidbyt.',
    de: 'Bild an den Tidbyt gesendet.',
    es: 'Imagen enviada al Tidbyt.',
  },
  brightnessSet: {
    en: 'Brightness set to {value}%.',
    fr: 'Luminosité réglée à {value} %.',
    de: 'Helligkeit auf {value} % gestellt.',
    es: 'Brillo ajustado al {value} %.',
  },
};

/** Fill the `{placeholders}` of every language of a text. */
export function format(text, values = {}) {
  return Object.fromEntries(
    Object.entries(text).map(([lang, value]) => [
      lang,
      value.replace(/\{(\w+)\}/g, (_, key) => String(values[key] ?? '')),
    ]),
  );
}
