import { Suspense } from "react";
import { PageShell } from "@/components/site/page-shell";
import { ReviewsSection } from "@/components/sections/reviews-section";
import { getAvisEstablishments } from "@/lib/establishments-live";
import { AvisFlow } from "./avis-flow";

// Les fiches viennent du back-office : la page se régénère au plus une fois
// par jour. Si l'API est en panne, Next garde la dernière version générée.
export const revalidate = 86400;

export const metadata = {
  title: "Laissez-nous un avis Google",
  description:
    "Vous avez suivi une formation chez Alertis ? Sélectionnez le domaine pour être redirigé vers la fiche Google de l'établissement à noter.",
  alternates: { canonical: "/avis" },
  openGraph: {
    title: "Laissez-nous un avis Google",
    url: "/avis",
    type: "website",
  },
  robots: { index: false, follow: false },
};

export default async function AvisPage() {
  const establishments = await getAvisEstablishments();
  return (
    <PageShell
      title="Laissez-nous un avis Google"
      subtitle="Votre retour aide d'autres entreprises à choisir leur organisme de formation. Sélectionnez le domaine de votre formation pour ouvrir la fiche Google correspondante."
      breadcrumbs={[{ label: "Avis" }]}
    >
      <section className="py-16 bg-[color:var(--brand-cream)]/40">
        <div className="mx-auto max-w-4xl px-6 lg:px-10">
          <Suspense fallback={null}>
            <AvisFlow establishments={establishments} />
          </Suspense>
        </div>
      </section>
      <ReviewsSection />
    </PageShell>
  );
}
