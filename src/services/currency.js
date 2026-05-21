import * as Localization from 'expo-localization';

const currencyByRegion = {
  EG: 'EGP',
  US: 'EGP',
  GB: 'GBP',
  AE: 'AED',
  SA: 'SAR',
  EU: 'EUR',
};

const rateFromEgp = {
  EGP: 1,
  USD: 0.021,
  GBP: 0.016,
  EUR: 0.019,
  AED: 0.077,
  SAR: 0.079,
};

export function getDeviceLocaleSettings() {
  const locale = Localization.getLocales?.()[0] || {};
  const regionCode = locale.regionCode || 'EG';
  const languageCode = locale.languageCode || 'en';
  const currency = currencyByRegion[regionCode] || 'EGP';

  return {
    locale: locale.languageTag || `${languageCode}-${regionCode}`,
    currency,
    languageCode,
    regionCode,
  };
}

export function formatPriceFromEgp(priceEgp) {
  const settings = getDeviceLocaleSettings();
  const converted = Number(priceEgp || 0) * (rateFromEgp[settings.currency] || 1);

  return new Intl.NumberFormat(settings.locale, {
    style: 'currency',
    currency: settings.currency,
    maximumFractionDigits: settings.currency === 'EGP' ? 0 : 2,
  }).format(converted);
}
