import { Fill, List, Section } from "@/components/legal-page";
import { LEGAL } from "@/lib/legal";

/**
 * Privacy policy, French translation of `content-en.tsx`. Every change goes in
 * both files.
 */
export function PrivacyFr() {
  return (
    <>
      <Section id="controller" title="Qui est responsable">
        <p>
          <Fill locale="fr" value={LEGAL.publisher} />
          {LEGAL.address ? <>, <Fill locale="fr" value={LEGAL.address} /></> : null}, édite __APP_NAME__. Pour toute
          question : <Fill locale="fr" value={LEGAL.contactEmail} email />.
        </p>
      </Section>

      <Section id="principle" title="Le principe">
        <List>
          <li>
            <strong>Tout reste sur ton téléphone.</strong> Ce que tu enregistres dans __APP_NAME__ et tes réglages sont
            gardés uniquement sur ton appareil. L’app n’a ni compte ni serveur : nous ne collectons, ne recevons et ne
            conservons aucune de tes données.
          </li>
          <li>
            <strong>Ni publicité, ni mesure d’audience, ni pistage, ni revente.</strong> L’app ne contient aucune
            publicité, aucune mesure d’audience et aucun traceur.
          </li>
        </List>
        <p>
          Si des comptes ou des fonctions payantes arrivent dans une prochaine version, cette politique sera mise à
          jour avant leur sortie.
        </p>
      </Section>

      <Section id="device" title="Sur ton téléphone">
        <p>
          L’app range ses données dans son propre espace sur ton appareil. Supprimer l’app les efface. Si tu
          sauvegardes ton iPhone (sur iCloud ou un ordinateur), elles peuvent faire partie de cette sauvegarde, gérée
          par Apple et non par nous.
        </p>
      </Section>

      <Section id="website" title="Sur ce site">
        <p>
          Le site n’utilise ni cookie, ni publicité, ni mesure d’audience. Il est hébergé par Vercel Inc.
          (États-Unis), qui garde peu de temps des journaux techniques (adresse IP, pages demandées) pour la sécurité
          du service.
        </p>
      </Section>

      <Section id="legal-basis" title="Sur quelle base">
        <p>
          L’app ne nous envoie rien : nous ne traitons donc aucune donnée personnelle à travers elle. Le seul
          traitement est celui des journaux techniques de l’hébergeur du site, conservés pour la sécurité du service
          (notre intérêt légitime).
        </p>
      </Section>

      <Section id="rights" title="Tes droits">
        <p>
          Nous ne détenons aucune donnée de l’app à ton sujet : il n’y a rien à te transmettre ni à effacer de notre
          côté, et supprimer l’app efface tout. Pour toute question, écris à{" "}
          <Fill locale="fr" value={LEGAL.contactEmail} email />. Nous répondons sous un mois. Tu peux aussi adresser
          une réclamation à la CNIL (cnil.fr).
        </p>
      </Section>

      <Section id="changes" title="Si cette politique change">
        <p>
          La date en haut de cette page indique la dernière version. Si un changement touche à ce que deviennent tes
          données, tu en seras informé dans l’app avant qu’il s’applique.
        </p>
      </Section>
    </>
  );
}
