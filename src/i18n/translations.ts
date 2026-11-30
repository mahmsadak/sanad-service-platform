import { BookingStatus, PropertyType, ServiceCategory } from '../types/sanad';
import { ar } from './ar';
import { en } from './en';
import { hi } from './hi';
import { kn } from './kn';
import { ml } from './ml';
import { ta } from './ta';
import { te } from './te';
import { LanguageCode, TranslationDict } from './types';

export const TRANSLATIONS: Record<LanguageCode, TranslationDict> = {
  en,
  ta,
  ml,
  te,
  kn,
  hi,
  ar,
};

export function getServiceTranslation(
  serviceId: string,
  fallbackName: string,
  fallbackDesc: string,
  fallbackDuration: string,
  t: TranslationDict
) {
  const entry = t.servicesCatalog[serviceId];
  if (!entry) {
    return {
      name: fallbackName,
      description: fallbackDesc,
      durationLabel: fallbackDuration,
    };
  }
  return entry;
}

export function getTranslatedPropertyLabel(type: PropertyType, t: TranslationDict): string {
  return t.propertyTypes[type]?.label ?? type;
}

export function getTranslatedStatus(status: BookingStatus, t: TranslationDict): string {
  return t.statuses[status] ?? status;
}

export function getTranslatedCategory(
  category: 'All' | ServiceCategory,
  t: TranslationDict
): string {
  return t.categories[category] ?? category;
}
