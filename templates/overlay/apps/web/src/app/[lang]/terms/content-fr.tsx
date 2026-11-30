import { Fill, Section } from "@/components/legal-page";
import { LEGAL } from "@/lib/legal";

/**
 * Terms of use, French translation of `content-en.tsx`. Every change goes in
 * both files.
 */
export function TermsFr() {
  return (
    <>
      <Section id="publisher" title="Qui édite __APP_NAME__">
        <p>
          L’app __APP_NAME__ et ce site sont édités par <Fill locale="fr" value={LEGAL.publisher} />
          {LEGAL.address ? <>, <Fill locale="fr" value={LEGAL.address} /></> : null}.
          {LEGAL.registration ? <> <Fill locale="fr" value={LEGAL.registration} /></> : null}
        </p>
        <p>
          Contact : <Fill locale="fr" value={LEGAL.contactEmail} email />. Le site est hébergé par Vercel Inc., 440 N
          Barranca Ave #4133, Covina, CA 91723, États-Unis.
        </p>
      </Section>

      <Section id="purpose" title="Ce que fait __APP_NAME__">
        <p>{"__TAGLINE_FR__"}</p>
        <p>
          En utilisant __APP_NAME__, tu acceptes ces conditions. Si tu n’es pas d’accord, n’utilise pas l’app : tu
          peux la supprimer à tout moment.
        </p>
        <p>
          Dans cette version, __APP_NAME__ est gratuit, sans compte et sans achat intégré. Si cela change dans une
          prochaine version, ces conditions seront mises à jour avant sa sortie.
        </p>
      </Section>

      <Section id="data" title="Tes données">
        <p>
          Tout ce que tu enregistres reste sur ton téléphone. Supprimer l’app le supprime. Voir la page
          Confidentialité pour le détail.
        </p>
      </Section>

      <Section id="liability" title="Disponibilité et responsabilité">
        <p>
          __APP_NAME__ est fourni tel quel. Nous faisons de notre mieux pour qu’il fonctionne et pour corriger ce qui
          casse, sans garantir qu’il soit toujours disponible ou exempt d’erreurs. Garde ton propre jugement pour tout
          ce qui compte pour toi.
        </p>
      </Section>

      <Section id="changes" title="Si ces conditions changent">
        <p>
          La date en haut de cette page indique la dernière version. Les changements importants seront annoncés dans
          l’app avant de s’appliquer.
        </p>
      </Section>
    </>
  );
}
