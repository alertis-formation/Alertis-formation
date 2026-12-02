/**
 * Établissements Google proposés sur la page /avis.
 *
 * La liste n'est plus recopiée ici : elle vit dans le back-office
 * (Données › Établissements Google) et la page la lit par l'API externe, côté
 * serveur (`getAvisEstablishments`, src/lib/establishments-live.ts). Ce module
 * ne garde que le type et les règles de tirage, utilisables dans le navigateur.
 */
export type Establishment = {
  id: string;
  /** Code magasin de la fiche Google, utilisé par `?etablissement=`. */
  code?: string;
  name: string;
  city: string;
  address?: string;
  googleReviewUrl: string;
  /**
   * Catégories de formation du site (`href` de `formationCategories`).
   * Absent = fiche valable pour toutes les catégories.
   */
  categories?: string[];
};

/**
 * Les fiches qui valent pour une catégorie. Une catégorie sans fiche dédiée
 * (Prévention, Safety Day…) retombe sur toute la liste.
 */
export function getEligibleEstablishments(
  establishments: Establishment[],
  categoryHref?: string,
): Establishment[] {
  if (!categoryHref) return establishments;
  const filtered = establishments.filter(
    (e) => !e.categories || e.categories.includes(categoryHref),
  );
  return filtered.length > 0 ? filtered : establishments;
}

export function getEstablishmentByCode(
  establishments: Establishment[],
  code: string,
): Establishment | undefined {
  return establishments.find((e) => e.code === code);
}
