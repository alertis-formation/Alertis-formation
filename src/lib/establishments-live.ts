/**
 * La liste de la page /avis, lue dans le back-office (SERVEUR UNIQUEMENT).
 *
 * L'API renvoie les fiches validées, proposées sur la page avis et munies d'un
 * lien d'avis. On les ramène au format de la page : catégories du back-office
 * traduites en `href` du site, liste vide = toutes les catégories.
 */
import "server-only";

import {
  getEtablissementsGoogle,
  type ApiEtablissementGoogle,
} from "./alertis-api";
import type { Establishment } from "./establishments";

/** Catégorie du back-office → catégorie de formation du site. */
const CATEGORIE_VERS_HREF: Record<string, string> = {
  afgsu: "/nos-formations-afgsu",
  sst: "/formations-sst",
  secourisme: "/formations-secourisme",
  "securite-incendie": "/formations-securite-incendie",
  "habilitation-electrique": "/formations-habilitation-electrique",
  ergonomie: "/formations-ergonomie",
};

/**
 * Une fiche du back-office au format de la page, ou `null` quand aucune de ses
 * catégories n'existe sur le site (extincteur, défibrillateur) : elle n'a
 * alors rien à faire sur la page avis d'une formation.
 */
function versEstablishment(f: ApiEtablissementGoogle): Establishment | null {
  const base: Establishment = {
    id: String(f.id),
    code: f.code ?? undefined,
    name: f.nom,
    city: f.ville ?? "",
    address: f.adresse ?? undefined,
    googleReviewUrl: f.lienAvis,
  };
  if (f.categories.length === 0) return base;
  const categories = f.categories
    .map((c) => CATEGORIE_VERS_HREF[c])
    .filter((h): h is string => Boolean(h));
  return categories.length > 0 ? { ...base, categories } : null;
}

/**
 * Les fiches de la page /avis. Une panne de l'API remonte en erreur : Next
 * garde alors la dernière page générée au lieu d'en servir une vide.
 */
export async function getAvisEstablishments(): Promise<Establishment[]> {
  const fiches = await getEtablissementsGoogle();
  return fiches
    .map(versEstablishment)
    .filter((e): e is Establishment => e !== null);
}
