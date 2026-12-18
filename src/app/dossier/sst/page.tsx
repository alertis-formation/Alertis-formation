import Image from "next/image";
import Link from "next/link";
import {
  HeartPulse,
  ListChecks,
  Gamepad2,
  Volume2,
  Megaphone,
  Scale,
  FileSignature,
  BookMarked,
  ArrowLeft,
  Mail,
  ArrowRight,
} from "lucide-react";
import { PageShell } from "@/components/site/page-shell";
import { BreadcrumbJsonLd } from "@/components/seo/json-ld";
import { Button } from "@/components/ui/button";
import {
  DocumentList,
  type DocumentItem,
} from "@/components/site/document-list";

export const metadata = {
  title: "Ressources SST — Sauveteur Secouriste du Travail",
  description:
    "Bibliothèque de ressources pédagogiques pour la formation SST : déroulé pédagogique, outils d'animation et documents administratifs, sur demande pour les formateurs missionnés par Alertis.",
  alternates: { canonical: "/dossier/sst" },
  openGraph: {
    title: "Ressources SST — Sauveteur Secouriste du Travail",
    url: "/dossier/sst",
    type: "website",
  },
};

const ressourcesFormateur: DocumentItem[] = [
  {
    icon: ListChecks,
    title: "Déroulé pédagogique SST",
    description:
      "Trame complète du déroulé pédagogique de la formation SST : séquences, durées, objectifs, méthodes et supports recommandés.",
    restricted: true,
  },
];

const outilsAnimation: DocumentItem[] = [
  {
    icon: Gamepad2,
    title: "Jeu de cartes PREV-ACTEURS",
    description:
      "Jeu de cartes \"acteur de la prévention\" (versions interne et externe) pour animer les séquences sur le rôle préventif du SST.",
    restricted: true,
  },
  {
    icon: Gamepad2,
    title: "Escape game LudoPrev — CARSAT",
    description:
      "Jeux LUDOPREV réalisés par la CARSAT pour les sessions de sensibilisation et de prévention en formation SST.",
    restricted: true,
  },
  {
    icon: Volume2,
    title: "Bandes sonores Signal National d'Alerte",
    description:
      "Bandes sonores officielles des alertes aux populations (SNA, FR-Alert) à diffuser pour la séquence \"alerter\" en formation SST.",
    restricted: true,
  },
  {
    icon: Megaphone,
    title: "Vidéo de présentation FR-Alert",
    description:
      "Vidéo explicative sur le dispositif national FR-Alert : fonctionnement, déclenchement et bonnes pratiques de réaction.",
    restricted: true,
  },
  {
    icon: Scale,
    title: "Vidéo — Code civil et pénal au travail",
    description:
      "Intervention de Maître Michel LEDOUX sur la responsabilité civile et pénale en milieu professionnel. Support pour la séquence sur le cadre juridique.",
    restricted: true,
  },
];

const outilsAdministratifs: DocumentItem[] = [
  {
    icon: FileSignature,
    title: "CERFA Accident du Travail / Trajet",
    description:
      "Modèle officiel de CERFA pour la déclaration d'accident du travail ou de trajet. Document de référence pour les séquences administratives.",
    restricted: true,
  },
  {
    icon: BookMarked,
    title: "Registre des accidents bénins",
    description:
      "Modèle de registre des accidents du travail bénins, conforme à la réglementation. Outil de traçabilité pour l'employeur et le SST.",
    restricted: true,
  },
];

export default function DossierSstPage() {
  return (
    <>
      <BreadcrumbJsonLd
        items={[
          { name: "Accueil", href: "/" },
          { name: "Espace formateur", href: "/dossier" },
          { name: "SST", href: "/dossier/sst" },
        ]}
      />
      <PageShell
      title="Ressources SST — Sauveteur Secouriste du Travail"
      subtitle="Déroulé pédagogique, outils d'animation et documents administratifs pour préparer vos formations SST et MAC SST."
      breadcrumbs={[
        { label: "Espace formateur", href: "/dossier" },
        { label: "SST" },
      ]}
    >
      {/* Intro + hero image */}
      <section className="py-16 lg:py-20 bg-white">
        <div className="mx-auto max-w-6xl px-6 lg:px-10 grid gap-10 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-7 space-y-5 text-[color:var(--brand-gray-medium)] leading-relaxed">
            <span className="eyebrow">
              <HeartPulse className="size-3.5" />
              SST · Espace formateur
            </span>
            <h2 className="text-[color:var(--brand-charcoal)]">
              Tout ce qu'il faut pour conduire une formation{" "}
              <span className="text-[color:var(--brand-red)]">SST conforme</span>.
            </h2>
            <p className="text-lg">
              Cette section présente les supports d'animation et les documents
              administratifs utiles aux formateurs SST pour préparer et animer
              une session SST ou MAC SST.
            </p>
            <p>
              Ces supports sont réservés aux formateurs missionnés par Alertis et
              transmis sur demande par la coordination pédagogique.
            </p>
          </div>
          <div className="lg:col-span-5">
            <div className="relative aspect-[4/5] rounded-sm overflow-hidden ring-1 ring-[color:var(--brand-gray-medium)]/10 shadow-md">
              <Image
                src="/formations/formation-sst-sauveteur-secouriste-du-travail.jpg"
                alt="Formation Sauveteur Secouriste du Travail"
                fill
                sizes="(min-width: 1024px) 40vw, 100vw"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[color:var(--brand-charcoal)]/70 via-transparent to-transparent" />
              <div className="absolute bottom-0 left-0 right-0 p-6">
                <div className="inline-flex items-center gap-2 rounded-sm bg-white/95 backdrop-blur px-3 py-2 text-xs uppercase tracking-[0.22em] font-semibold text-[color:var(--brand-charcoal)]">
                  <HeartPulse className="size-4 text-[color:var(--brand-red)]" />
                  Sauveteur Secouriste du Travail
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Ressources formateur (sur demande) */}
      <section className="py-16 lg:py-20 bg-white">
        <div className="mx-auto max-w-6xl px-6 lg:px-10">
          <DocumentList
            eyebrow="Ressources formateur · Accès Alertis"
            title="Supports de mise en œuvre"
            description="Support pédagogique interne Alertis. Réservé aux formateurs SST missionnés."
            items={ressourcesFormateur}
          />
        </div>
      </section>

      {/* Outils d'animation */}
      <section className="py-16 lg:py-20 bg-[color:var(--brand-cream)]">
        <div className="mx-auto max-w-6xl px-6 lg:px-10">
          <DocumentList
            eyebrow="Outils d'animation"
            title="Mises en situation et serious games"
            description="Outils ludiques et pédagogiques pour engager les apprenants : jeux PREV-ACTEURS, LudoPrev CARSAT, bandes sonores SNA, vidéos de mise en contexte."
            items={outilsAnimation}
          />
        </div>
      </section>

      {/* Outils administratifs */}
      <section className="py-16 lg:py-20 bg-white">
        <div className="mx-auto max-w-6xl px-6 lg:px-10">
          <DocumentList
            eyebrow="Outils administratifs"
            title="Documents réglementaires & traçabilité"
            description="Modèles de documents administratifs liés au dispositif SST : déclaration d'accident, registre des accidents bénins."
            items={outilsAdministratifs}
          />
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 bg-[color:var(--brand-charcoal)]">
        <div className="mx-auto max-w-3xl px-6 text-center">
          <div className="inline-flex size-16 items-center justify-center rounded-full bg-[color:var(--brand-mint)]/15 text-[color:var(--brand-mint)] mb-6">
            <Mail className="size-7" />
          </div>
          <h2 className="text-white mb-4">
            Besoin d'un accès aux ressources formateur&nbsp;?
          </h2>
          <p className="text-white/70 leading-relaxed mb-8">
            Si vous êtes formateur SST missionné par Alertis, notre coordination
            pédagogique vous transmet les supports internes sur demande.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <Button
              size="lg"
              className="uppercase tracking-wider font-semibold"
              render={
                <Link href="/contact">
                  <span>Demander l'accès</span>
                  <ArrowRight />
                </Link>
              }
            />
            <Button
              size="lg"
              variant="outline"
              className="uppercase tracking-wider bg-transparent text-white hover:text-[color:var(--brand-charcoal)]"
              render={
                <Link href="/dossier">
                  <ArrowLeft />
                  <span>Espace formateur</span>
                </Link>
              }
            />
          </div>
        </div>
      </section>
    </PageShell>
    </>
  );
}
