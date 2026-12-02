/**
 * Alertis back-office API client (SERVER-SIDE ONLY).
 * The API key MUST stay on the server — never expose it to the browser.
 *
 * Docs: https://alertis-back-office.onrender.com/api/external
 */

import "server-only";

const API_BASE =
  process.env.ALERTIS_API_BASE ??
  "https://alertis-back-office.onrender.com/api/external";

const API_KEY = process.env.ALERTIS_API_KEY;

// Entité utilisée pour les programmes PDF : le site expose ceux d'Alertis 2.
// L'API ne fait AUCUN repli : si une formation n'a pas de PDF Alertis 2,
// `programmePdf` est null et le site n'affiche pas de programme.
const ENTREPRISE = "2";

if (!API_KEY) {
  console.warn(
    "[alertis-api] ALERTIS_API_KEY is not set — API calls will fail."
  );
}

export type ApiFormation = {
  id: number;
  categorie: string;
  nom: string;
  duree: string | null;
  nombreParticipants: string | null;
  tarifIntra: string | null;
  interDisponible: boolean;
  disponible: boolean;
  order: number;
  attribut: string | null;
  programmePdf: {
    nom: string;
    downloadUrl: string;
  } | null;
  createdAt: string;
  updatedAt: string;
};

export type ApiSession = {
  id: number;
  entreprise: string;
  ville: string;
  adresseComplete: string;
  codePostal: string;
  departement: string;
  departementNom: string;
  formation: string;
  categorie: string;
  prixVente: number;
  dateDebut: string;
  dateFin: string;
  datesFormation: string[];
  disponibilite: number | null;
  createdAt: string;
  updatedAt: string;
};

type ApiResponse<T> = {
  success: boolean;
  data: T;
  pagination?: {
    total: number;
    limit: number;
    offset: number;
    hasMore: boolean;
  };
};

async function apiFetch<T>(
  path: string,
  init: RequestInit & { revalidate?: number } = {}
): Promise<T> {
  if (!API_KEY) {
    throw new Error("ALERTIS_API_KEY missing");
  }
  const { revalidate = 3600, ...rest } = init;
  const res = await fetch(`${API_BASE}${path}`, {
    ...rest,
    headers: {
      "X-API-Key": API_KEY,
      ...(rest.headers ?? {}),
    },
    next: { revalidate },
  });
  if (!res.ok) {
    throw new Error(
      `Alertis API error ${res.status} on ${path}: ${await res.text()}`
    );
  }
  return res.json();
}

/**
 * Résultat d'une recherche de formation par ID. On distingue volontairement
 * trois cas :
 *  - "ok"        : la formation existe (données dans `formation`)
 *  - "not-found" : l'API a répondu 404 — la formation a été supprimée du back-office
 *  - "error"     : panne réseau / API indisponible / clé manquante (statut indéterminé)
 *
 * La distinction "not-found" vs "error" est essentielle : une formation
 * supprimée doit faire disparaître sa page, mais une simple panne API ne doit
 * PAS désactiver les pages (sinon un cold-start Render couperait tout le site).
 */
export type FormationLookup =
  | { status: "ok"; formation: ApiFormation }
  | { status: "not-found" }
  | { status: "error" };

/**
 * Recherche une formation par ID en distinguant un 404 (formation supprimée)
 * d'une panne API. Utilisé par les pages /formations/[slug] pour rediriger
 * les formations retirées du back-office.
 */
export async function fetchFormation(id: number): Promise<FormationLookup> {
  if (!API_KEY) return { status: "error" };
  try {
    const res = await fetch(`${API_BASE}/formations/${id}?entreprise=${ENTREPRISE}`, {
      headers: { "X-API-Key": API_KEY },
      next: { revalidate: 3600 },
    });
    if (res.status === 404) return { status: "not-found" };
    if (!res.ok) {
      console.error(`[alertis-api] fetchFormation(${id}) HTTP ${res.status}`);
      return { status: "error" };
    }
    const json = (await res.json()) as ApiResponse<ApiFormation>;
    return { status: "ok", formation: json.data };
  } catch (e) {
    console.error(`[alertis-api] fetchFormation(${id}) failed:`, e);
    return { status: "error" };
  }
}

/**
 * Fetch a formation by ID. Returns null if not found or on error.
 */
export async function getFormationById(
  id: number
): Promise<ApiFormation | null> {
  const result = await fetchFormation(id);
  return result.status === "ok" ? result.formation : null;
}

/**
 * URL S3 pré-signée du PDF de programme, récupérée SANS cache.
 *
 * L'API signe ces URLs pour 1 h ; toute mise en cache (revalidate) les fait
 * expirer avant la page qui les contient — d'où le `no-store` obligatoire.
 * Renvoie null si la formation n'a pas de PDF ou si l'API est indisponible.
 */
export async function getFreshProgrammePdfUrl(
  id: number
): Promise<string | null> {
  if (!API_KEY) return null;
  try {
    const res = await fetch(`${API_BASE}/formations/${id}?entreprise=${ENTREPRISE}`, {
      headers: { "X-API-Key": API_KEY },
      cache: "no-store",
    });
    if (!res.ok) {
      console.error(
        `[alertis-api] getFreshProgrammePdfUrl(${id}) HTTP ${res.status}`
      );
      return null;
    }
    const json = (await res.json()) as ApiResponse<ApiFormation>;
    return json.data.programmePdf?.downloadUrl ?? null;
  } catch (e) {
    console.error(`[alertis-api] getFreshProgrammePdfUrl(${id}) failed:`, e);
    return null;
  }
}

/**
 * Fetch upcoming inter-entreprise sessions filtered by formation name (partial match).
 * Returns an empty array on error.
 */
export async function getUpcomingSessionsForFormation(
  formationName: string,
  limit = 5
): Promise<ApiSession[]> {
  try {
    const params = new URLSearchParams({
      formation: formationName,
      limit: String(limit),
      // Default: only future sessions are returned
    });
    const json = await apiFetch<ApiResponse<ApiSession[]>>(
      `/sessions?${params}`
    );
    return json.data ?? [];
  } catch (e) {
    console.error(
      `[alertis-api] getUpcomingSessionsForFormation("${formationName}") failed:`,
      e
    );
    return [];
  }
}

/**
 * Fetch all formations (paginated). Useful at build time for the static params.
 */
export async function getAllFormations(): Promise<ApiFormation[]> {
  try {
    const all: ApiFormation[] = [];
    let offset = 0;
    const limit = 100;
    while (true) {
      const json = await apiFetch<ApiResponse<ApiFormation[]>>(
        `/formations?limit=${limit}&offset=${offset}&entreprise=${ENTREPRISE}`
      );
      all.push(...json.data);
      if (!json.pagination?.hasMore) break;
      offset += limit;
    }
    return all;
  } catch (e) {
    console.error("[alertis-api] getAllFormations failed:", e);
    return [];
  }
}

/**
 * IDs des formations actuellement présentes dans le back-office.
 *
 * Renvoie `null` si la liste n'a pas pu être récupérée (API indisponible /
 * cold-start Render) : les listings doivent alors s'afficher SANS filtrage —
 * une panne API ne doit jamais vider le catalogue du site.
 */
export async function getLiveFormationIds(): Promise<Set<number> | null> {
  const all = await getAllFormations();
  if (all.length === 0) return null;
  return new Set(all.map((f) => f.id));
}

/**
 * Fetch all upcoming inter-entreprise sessions (paginated, no formation filter).
 * Cached via the fetch revalidate. Returns [] on error.
 */
export async function getAllUpcomingSessions(): Promise<ApiSession[]> {
  try {
    const all: ApiSession[] = [];
    let offset = 0;
    const limit = 100;
    for (let i = 0; i < 30; i++) {
      const json = await apiFetch<ApiResponse<ApiSession[]>>(
        `/sessions?limit=${limit}&offset=${offset}`
      );
      const data = json.data ?? [];
      all.push(...data);
      if (!json.pagination?.hasMore || data.length === 0) break;
      offset += limit;
    }
    return all;
  } catch (e) {
    console.error("[alertis-api] getAllUpcomingSessions failed:", e);
    return [];
  }
}

/**
 * Upcoming sessions located in the given department codes (e.g. ["31"],
 * ["75","92","93","94"]), sorted by start date. Used by the area landing pages.
 */
export async function getUpcomingSessionsByDepartments(
  departments: string[],
  limit = 12
): Promise<ApiSession[]> {
  if (departments.length === 0) return [];
  const set = new Set(departments);
  const all = await getAllUpcomingSessions();
  return all
    .filter((s) => set.has(s.departement))
    .sort((a, b) => a.dateDebut.localeCompare(b.dateDebut))
    .slice(0, limit);
}

/** Une fiche Google Business telle que l'API la sert aux sites. */
export type ApiEtablissementGoogle = {
  id: number;
  code: string | null;
  nom: string;
  /** Clés du back-office (`afgsu`, `sst`…) ; vide = toutes les formations. */
  categories: string[];
  adresse: string | null;
  ville: string | null;
  lienAvis: string;
};

/**
 * Les fiches proposées sur la page avis (validées, avec un lien d'avis), lues
 * dans le back-office et gardées une journée. Pas de repli : une panne lève une
 * erreur, pour que la page garde sa dernière version plutôt qu'une liste vide.
 */
export async function getEtablissementsGoogle(): Promise<
  ApiEtablissementGoogle[]
> {
  const json = await apiFetch<ApiResponse<ApiEtablissementGoogle[]>>(
    "/etablissements-google",
    { revalidate: 86400 }
  );
  if (!Array.isArray(json.data)) {
    throw new Error("Alertis API: /etablissements-google sans liste");
  }
  return json.data;
}
