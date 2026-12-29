import { Link } from "react-router-dom";
import { GRADIENT } from "../constants";
const AVATAR =
  "https://lh3.googleusercontent.com/aida-public/AB6AXuBwwNzN2zFWHV4FuYQO42flJA_9WMjfAY7jW_i53WUWJlOGp_OI92matmsRyWe_HOdp0AFSEL9o_Fp8wGcbdiQZg6xl4Zj-8p8c37w_OrDlMgzMln24T3btWD9aBvQs6BeMTbNuQiANX9GilwWDp0gHdlDIbQ7g4P3QPtg9MzW_BtvYjX62pwlwS0H0i3IVIgH3xETJmkkcMg9lNVlm5VBfi5aC8ZcgQ2iZLKE30s8";
const POST =
  "https://lh3.googleusercontent.com/aida-public/AB6AXuB-OvbbSAaLodgr7UtYp9LxWGeIr2ICt4ls29ECgKhoCvDOL04WtaNDPtGzsKYR5jq00ua-WYJdyUV3p5dyT0dFNP9GYavjOFtMqQt2bYWRpSwEAMnqcuD-h1rVDKF6SnF0WAkuH5RjAnaAQWvM4qQcLQOpqZURILNTyVXsSEvVzpywOHgQmfCLEyJ4taKy9vKMdVfI3Wld65Z2KRLH4oDGKJLO12Mr4MJbCRVzf6k";

const features = [
  { icon: "dashboard", title: "Tableau de bord", text: "Évolution dans le temps, meilleures et moins bonnes publications, filtres pour explorer vos données." },
  { icon: "sentiment_satisfied", title: "Analyse de sentiment", text: "Répartition positive, neutre et négative de vos publications, si votre fichier contient un score de sentiment." },
  { icon: "history", title: "Historique des analyses", text: "Suivez l'avancement du traitement et retrouvez vos analyses précédentes." },
  { icon: "download", title: "Export PDF et Excel", text: "Téléchargez votre rapport pour le partager avec votre équipe ou vos clients." },
];

export default function Home() {
  return (
    <div className="flex flex-col w-full">
      {/* ============ HERO ============ */}
      <section className="relative w-full px-margin-mobile md:px-margin py-space-xl overflow-hidden">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-space-xl items-center">
          <div className="lg:col-span-7 flex flex-col gap-space-lg">
            <div className="inline-flex items-center gap-space-xs self-start px-3 py-1 rounded-full bg-surface-container-low shadow-sm">
              <span className="w-2 h-2 rounded-full bg-primary animate-pulse motion-reduce:animate-none"></span>
              <span className="font-label-uppercase text-label-uppercase text-on-surface-variant">
                Prédicteur d'engagement pour réseaux sociaux
              </span>
            </div>

            <h1 className="font-display-hero text-display-hero-mobile sm:text-display-hero text-on-surface tracking-tight font-extralight">
              Testez vos publications <br className="hidden sm:inline" />
              <span className={`font-light ${GRADIENT} bg-clip-text text-transparent`}>avant de les poster.</span>
            </h1>

            <p className="font-body-lg text-body-lg text-on-surface-variant font-normal max-w-xl">
              SocialPulse apprend de vos anciennes publications pour vous dire si votre prochain post a du potentiel et comment l'améliorer.
            </p>

            <div className="flex flex-wrap items-center gap-space-md pt-2">
              <Link
                to="/inscription"
                className={`px-8 py-3.5 rounded-full ${GRADIENT} text-white font-body-md text-body-md font-medium shadow-[0_4px_16px_rgba(225,48,108,0.25)] hover:opacity-95 transition-all transform hover:-translate-y-0.5`}
              >
                Commencer
              </Link>
              <a
                href="#comment-ca-marche"
                className="px-7 py-3.5 rounded-full bg-surface-container-lowest text-on-surface font-body-md text-body-md font-normal shadow-sm hover:shadow transition-all"
              >
                Voir comment ça marche
              </a>
            </div>

            <div className="flex items-center gap-space-sm pt-2 text-on-surface-variant font-body-sm text-body-sm">
              <span className="material-symbols-outlined text-[18px] text-tertiary">check_circle</span>
              <span>Rien à installer. Vos données restent privées.</span>
            </div>
          </div>

          {/* Carte de démonstration */}
          <div className="lg:col-span-5 relative">
            <div className={`absolute -top-12 -right-12 w-80 h-80 ${GRADIENT} opacity-10 rounded-full blur-3xl pointer-events-none`}></div>
            <div className="relative bg-surface-container-lowest rounded-2xl shadow-[0_10px_30px_rgba(0,0,0,0.04)] p-space-md flex flex-col gap-space-md">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-space-sm">
                  <div className={`p-[2px] rounded-full ${GRADIENT}`}>
                    <div className="w-9 h-9 rounded-full bg-surface-container-lowest p-[2px]">
                      <img className="w-full h-full object-cover rounded-full" alt="Portrait d'une créatrice de contenu souriante" src={AVATAR} />
                    </div>
                  </div>
                  <div className="flex flex-col">
                    <span className="font-body-md text-body-md font-medium text-on-surface leading-tight">clara_atelier</span>
                    <span className="font-body-sm text-body-sm text-on-surface-variant">Brouillon en analyse</span>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface-container-low">
                  <span className={`w-2 h-2 rounded-full ${GRADIENT}`}></span>
                  <span className="font-body-sm text-body-sm font-medium text-on-surface">Exemple</span>
                </div>
              </div>

              <div className="relative w-full aspect-square rounded-xl overflow-hidden bg-surface-container shadow-inner">
                <img className="w-full h-full object-cover" alt="Céramique artisanale posée sur un bloc minéral blanc sous une lumière douce" src={POST} />
                <div className="absolute bottom-3 left-3 bg-surface-container-lowest/90 backdrop-blur-md px-3 py-1.5 rounded-full shadow-sm flex items-center gap-2">
                  <span className="material-symbols-outlined text-[16px] text-primary">auto_graph</span>
                  <span className="font-label-uppercase text-label-uppercase text-on-surface">Engagement attendu : Fort</span>
                </div>
              </div>

              <div className="flex flex-col gap-space-xs pt-1">
                <span className="font-label-uppercase text-label-uppercase text-on-surface-variant">2 recommandations pour optimiser</span>
                <div className="flex flex-col gap-2">
                  <div className="flex items-start gap-space-sm p-3 rounded-lg bg-surface-container-low transition-colors hover:bg-surface-container">
                    <div className="w-6 h-6 rounded-full bg-surface-container-lowest flex items-center justify-center shrink-0 shadow-sm mt-0.5">
                      <span className="material-symbols-outlined text-[14px] text-tertiary">short_text</span>
                    </div>
                    <div className="flex flex-col">
                      <span className="font-body-md text-body-md font-medium text-on-surface">Raccourcir la description</span>
                      <p className="font-body-sm text-body-sm text-on-surface-variant">Vos meilleurs posts ont un texte plus court. Gardez l'essentiel.</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-space-sm p-3 rounded-lg bg-surface-container-low transition-colors hover:bg-surface-container">
                    <div className="w-6 h-6 rounded-full bg-surface-container-lowest flex items-center justify-center shrink-0 shadow-sm mt-0.5">
                      <span className="material-symbols-outlined text-[14px] text-primary">schedule</span>
                    </div>
                    <div className="flex flex-col">
                      <span className="font-body-md text-body-md font-medium text-on-surface">Publier en fin de journée</span>
                      <p className="font-body-sm text-body-sm text-on-surface-variant">Votre communauté réagit mieux en fin de journée qu'en matinée.</p>
                    </div>
                  </div>
                </div>
                <p className="font-body-sm text-body-sm text-on-surface-variant pt-1">Exemple illustratif : vos conseils viendront de votre propre historique.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ============ COMMENT ÇA MARCHE ============ */}
      <section className="scroll-mt-20 w-full px-margin-mobile md:px-margin py-space-xl bg-surface-container-low" id="comment-ca-marche">
        <div className="max-w-6xl mx-auto flex flex-col gap-space-xl">
          <div className="flex flex-col gap-space-xs max-w-xl">
            <span className="font-label-uppercase text-label-uppercase text-on-surface-variant">Fonctionnement</span>
            <h2 className="font-headline-lg text-headline-lg text-on-surface font-light">
              Trois étapes simples. <br className="hidden sm:inline" />Rien à configurer.
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-space-lg">
            {/* Étape 1 */}
            <div className="bg-surface-container-lowest p-space-lg rounded-2xl shadow-sm flex flex-col justify-between gap-space-lg hover:shadow-md transition-shadow">
              <div className="flex flex-col gap-space-md">
                <div className="flex items-center justify-between">
                  <span className="font-headline-metric-md text-headline-metric-md text-on-surface font-extralight">01</span>
                  <div className="w-10 h-10 rounded-full bg-surface-container-low flex items-center justify-center text-on-surface-variant">
                    <span className="material-symbols-outlined text-[20px]">upload_file</span>
                  </div>
                </div>
                <h3 className="font-headline-md text-headline-md text-on-surface font-normal">Importez vos publications</h3>
                <p className="font-body-md text-body-md text-on-surface-variant font-normal">
                  Glissez votre fichier CSV ou Excel. L'import se fait en un clic.
                </p>
              </div>
              <div className="p-4 rounded-xl bg-surface-container-low flex flex-col items-center justify-center gap-1 text-center py-6">
                <span className="material-symbols-outlined text-[24px] text-on-surface-variant">file_upload</span>
                <span className="font-body-sm text-body-sm text-on-surface font-medium">Glissez votre fichier ici</span>
                <span className="font-body-sm text-body-sm text-on-surface-variant">.csv ou .xlsx acceptés</span>
              </div>
            </div>

            {/* Étape 2 */}
            <div className="bg-surface-container-lowest p-space-lg rounded-2xl shadow-sm flex flex-col justify-between gap-space-lg hover:shadow-md transition-shadow">
              <div className="flex flex-col gap-space-md">
                <div className="flex items-center justify-between">
                  <span className="font-headline-metric-md text-headline-metric-md text-on-surface font-extralight">02</span>
                  <div className="w-10 h-10 rounded-full bg-surface-container-low flex items-center justify-center text-on-surface-variant">
                    <span className="material-symbols-outlined text-[20px]">tune</span>
                  </div>
                </div>
                <h3 className="font-headline-md text-headline-md text-on-surface font-normal">L'outil apprend de vos résultats</h3>
                <p className="font-body-md text-body-md text-on-surface-variant font-normal">
                  SocialPulse repère ce qui a fonctionné chez vous : formats, horaires, thématiques, sans vous noyer sous des colonnes brutes.
                </p>
              </div>
              <div className="p-4 rounded-xl bg-surface-container-low flex flex-col gap-2.5">
                <div className="flex justify-between items-center font-body-sm text-body-sm">
                  <span className="text-on-surface">Apprentissage de votre audience</span>
                  <span className="text-primary font-medium">Terminé</span>
                </div>
                <div className="w-full h-1.5 bg-surface-container-highest rounded-full overflow-hidden">
                  <div className={`h-full ${GRADIENT} rounded-full w-full`}></div>
                </div>
                <div className="flex items-center gap-1.5 text-on-surface-variant font-body-sm text-body-sm">
                  <span className="material-symbols-outlined text-[14px]">done_all</span>
                  <span>Modèle calibré sur votre historique</span>
                </div>
              </div>
            </div>

            {/* Étape 3 */}
            <div className="bg-surface-container-lowest p-space-lg rounded-2xl shadow-sm flex flex-col justify-between gap-space-lg hover:shadow-md transition-shadow">
              <div className="flex flex-col gap-space-md">
                <div className="flex items-center justify-between">
                  <span className="font-headline-metric-md text-headline-metric-md text-on-surface font-extralight">03</span>
                  <div className="w-10 h-10 rounded-full bg-surface-container-low flex items-center justify-center text-on-surface-variant">
                    <span className="material-symbols-outlined text-[20px]">task_alt</span>
                  </div>
                </div>
                <h3 className="font-headline-md text-headline-md text-on-surface font-normal">Testez et ajustez</h3>
                <p className="font-body-md text-body-md text-on-surface-variant font-normal">
                  Avant de publier, collez votre texte. Recevez une estimation de l'engagement et des conseils simples pour améliorer votre post.
                </p>
              </div>
              <div className="p-4 rounded-xl bg-surface-container-low flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-full bg-surface-container-lowest flex items-center justify-center shadow-sm">
                    <span className="material-symbols-outlined text-[16px] text-tertiary">thumb_up</span>
                  </div>
                  <span className="font-body-sm text-body-sm font-medium text-on-surface">Verdict clair</span>
                </div>
                <span className="px-2.5 py-0.5 rounded-full bg-surface-container-lowest font-label-uppercase text-label-uppercase text-on-surface shadow-sm">Prêt</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ============ FONCTIONNALITÉS ============ */}
      <section className="scroll-mt-20 w-full px-margin-mobile md:px-margin py-space-xl" id="fonctionnalites">
        <div className="max-w-6xl mx-auto flex flex-col gap-space-xl">
          <div className="flex flex-col gap-space-xs max-w-xl">
            <span className="font-label-uppercase text-label-uppercase text-on-surface-variant">Fonctionnalités</span>
            <h2 className="font-headline-lg text-headline-lg text-on-surface font-light">Tout ce qu'il faut pour décider.</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-space-lg">
            {features.map((f) => (
              <div key={f.title} className="bg-surface-container-lowest p-space-lg rounded-2xl shadow-sm flex flex-col gap-space-md">
                <div className="w-10 h-10 rounded-full bg-surface-container-low flex items-center justify-center text-primary">
                  <span className="material-symbols-outlined text-[20px]">{f.icon}</span>
                </div>
                <h3 className="font-headline-md text-headline-md text-on-surface font-normal">{f.title}</h3>
                <p className="font-body-md text-body-md text-on-surface-variant">{f.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ============ BANDEAU VALEUR ============ */}
      <section className="w-full px-margin-mobile md:px-margin py-space-xl bg-surface-container-low">
        <div className="max-w-5xl mx-auto flex flex-col md:flex-row items-center justify-between gap-space-xl bg-surface-container-lowest p-space-lg md:p-space-xl rounded-2xl shadow-[0_4px_20px_rgba(0,0,0,0.03)]">
          <div className="flex flex-col gap-space-sm max-w-lg">
            <span className="font-label-uppercase text-label-uppercase text-on-surface-variant">Fini les doutes</span>
            <h3 className="font-headline-lg text-headline-lg text-on-surface font-light">Ne publiez plus jamais à l'aveugle.</h3>
            <p className="font-body-md text-body-md text-on-surface-variant">
              Chaque compte a ses propres règles. Ce qui marche pour une autre page ne fonctionne pas forcément pour vous. SocialPulse s'appuie d'abord sur ce que vos abonnés aiment vraiment.
            </p>
          </div>
          <div className="flex flex-col items-start md:items-end justify-center">
            <span className="font-headline-metric-lg text-headline-metric-lg text-on-surface font-extralight">CSV · Excel</span>
            <span className="font-body-sm text-body-sm text-on-surface-variant md:text-right">Formats de fichiers acceptés</span>
          </div>
        </div>
      </section>

      {/* ============ APPEL À L'ACTION ============ */}
      <section className="w-full px-margin-mobile md:px-margin py-space-xl pb-24">
        <div className="max-w-4xl mx-auto flex flex-col items-center text-center gap-space-lg">
          <div className="w-12 h-12 rounded-full bg-surface-container flex items-center justify-center">
            <span className="material-symbols-outlined text-[24px] text-primary">insights</span>
          </div>
          <div className="flex flex-col gap-space-xs max-w-xl">
            <h2 className="font-headline-lg text-headline-lg text-on-surface font-light">Prêt à tester votre prochain post ?</h2>
            <p className="font-body-md text-body-md text-on-surface-variant">
              Importez votre historique et testez votre prochain post en quelques secondes.
            </p>
          </div>
          <Link
            to="/inscription"
            className={`px-8 py-3.5 rounded-full ${GRADIENT} text-white font-body-md text-body-md font-medium shadow-[0_4px_16px_rgba(225,48,108,0.25)] hover:opacity-95 transition-all transform hover:-translate-y-0.5`}
          >
            Créer un compte
          </Link>
          <p className="font-body-sm text-body-sm text-on-surface-variant">Gratuit pour commencer</p>
        </div>
      </section>
    </div>
  );
}