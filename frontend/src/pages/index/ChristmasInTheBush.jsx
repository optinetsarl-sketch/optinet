import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import christmasFlyerEn from "../../assets/christmas-flyer-en.jpg";
import christmasFlyerFr from "../../assets/christmas-flyer-fr.jpg";
import logoMissionSurLeRocher from "../../assets/partenaires/mission-sur-le-rocher.jpg";
import qrMixx from "../../assets/paiement/qr-mixx.png";
import qrMoov from "../../assets/paiement/qr-moov.png";
import qrEcobank from "../../assets/paiement/qr-ecobank.png";
import galEmerveillement from "../../assets/galerie-noel/01-emerveillement.jpg";
import galCrepuscule from "../../assets/galerie-noel/02-seance-au-crepuscule.jpg";
import galProjection from "../../assets/galerie-noel/03-projection-plein-air.jpg";
import galCinemaLune from "../../assets/galerie-noel/05-cinema-sous-la-lune.jpg";
import galSourires from "../../assets/galerie-noel/07-sourires-de-noel.jpg";
import galJoieVillage from "../../assets/galerie-noel/08-joie-au-village.jpg";
import galRemiseCadeaux from "../../assets/galerie-noel/09-remise-de-cadeaux.jpg";
import galOuvertureCadeaux from "../../assets/galerie-noel/10-ouverture-des-cadeaux.jpg";
import gal2026GarconBonnet from "../../assets/galerie-noel/2026-01-garcon-bonnet.jpg";
import gal2026FilletteBonnet from "../../assets/galerie-noel/2026-02-fillette-bonnet.jpg";
import gal2026GroupeEnfants from "../../assets/galerie-noel/2026-03-groupe-enfants.jpg";
import gal2026EnfantsBonnets from "../../assets/galerie-noel/2026-04-enfants-bonnets.jpg";
import gal2026MainsLevees from "../../assets/galerie-noel/2026-05-mains-levees.jpg";
import gal2026Sourires from "../../assets/galerie-noel/2026-06-sourires.jpg";
import gal2026Chants from "../../assets/galerie-noel/2026-07-chants.jpg";
import gal2026ClasseBiblique from "../../assets/galerie-noel/2026-08-classe-biblique.jpg";
import gal2026PreparationBonnets from "../../assets/galerie-noel/2026-09-preparation-bonnets.jpg";
import gal2026Repas from "../../assets/galerie-noel/2026-10-repas.jpg";
import merciGarconBonnet from "../../assets/merci-noel/01-garcon-bonnet.jpg";
import merciFilletteBonnet from "../../assets/merci-noel/02-fillette-bonnet.jpg";
import merciGroupeEnfants from "../../assets/merci-noel/03-groupe-enfants.jpg";
import merciEnfantsBonnets from "../../assets/merci-noel/04-enfants-bonnets.jpg";
import merciMainsLevees from "../../assets/merci-noel/05-mains-levees.jpg";
import merciSourires from "../../assets/merci-noel/06-sourires.jpg";
import merciChants from "../../assets/merci-noel/07-chants.jpg";
import merciClasseBiblique from "../../assets/merci-noel/08-classe-biblique.jpg";
import merciPreparationBonnets from "../../assets/merci-noel/09-preparation-bonnets.jpg";
import merciRepas from "../../assets/merci-noel/10-repas.jpg";
import galArbre1 from "../../assets/galerie-noel/2026-arbre-01-repas-servi.jpg";
import merciArbre1 from "../../assets/merci-noel/arbre-01-repas-servi.jpg";
import galArbre2 from "../../assets/galerie-noel/2026-arbre-02-repas-ombre.jpg";
import merciArbre2 from "../../assets/merci-noel/arbre-02-repas-ombre.jpg";
import galArbre3 from "../../assets/galerie-noel/2026-arbre-03-plat-chaud.jpg";
import merciArbre3 from "../../assets/merci-noel/arbre-03-plat-chaud.jpg";
import galArbre4 from "../../assets/galerie-noel/2026-arbre-04-repas-partage.jpg";
import merciArbre4 from "../../assets/merci-noel/arbre-04-repas-partage.jpg";
import galArbre5 from "../../assets/galerie-noel/2026-arbre-05-tous-a-table.jpg";
import merciArbre5 from "../../assets/merci-noel/arbre-05-tous-a-table.jpg";
import galArbre6 from "../../assets/galerie-noel/2026-arbre-06-un-village.jpg";
import merciArbre6 from "../../assets/merci-noel/arbre-06-un-village.jpg";
import galArbre7 from "../../assets/galerie-noel/2026-arbre-07-makouya-reuni.jpg";
import merciArbre7 from "../../assets/merci-noel/arbre-07-makouya-reuni.jpg";
import galMarche1 from "../../assets/galerie-noel/2026-marche-01-bonnets-marche.jpg";
import merciMarche1 from "../../assets/merci-noel/marche-01-bonnets-marche.jpg";
import galMarche2 from "../../assets/galerie-noel/2026-marche-02-chants.jpg";
import merciMarche2 from "../../assets/merci-noel/marche-02-chants.jpg";
import galMarche3 from "../../assets/galerie-noel/2026-marche-03-fete.jpg";
import merciMarche3 from "../../assets/merci-noel/marche-03-fete.jpg";
import galMarche4 from "../../assets/galerie-noel/2026-marche-04-applaudissements.jpg";
import merciMarche4 from "../../assets/merci-noel/marche-04-applaudissements.jpg";
import { useLanguage } from "../../context/LanguageContext";
import { createDonPaygate, getActualites, getDonPaygate, getPaygateConfig } from "../../services/authService";
import "./christmas.css";

const PAYPAL_DONATION_URL = "https://www.paypal.com/ncp/payment/462YTWR7AWK6N";
const YOUTUBE_CHANNEL_URL = "https://www.youtube.com/@OptinetSarlu";
// Mettre l'identifiant d'une vidéo (ex. "dQw4w9WgXcQ") pour l'afficher sur la page ; vide = bouton vers la chaîne.
const YOUTUBE_VIDEO_ID = "";
// Identifiant de la playlist publique « Noël en brousse 2026 » (commence par « PL… »).
// Prioritaire sur YOUTUBE_VIDEO_ID : toutes les vidéos ajoutées à la playlist apparaissent ici d'elles-mêmes.
const YOUTUBE_PLAYLIST_ID = "PLcJ8x0MlBdlY";
const YOUTUBE_PLAYLIST_URL = `https://www.youtube.com/playlist?list=${YOUTUBE_PLAYLIST_ID}`;
const SITE_API_URL = import.meta.env.VITE_API_URL || "";
const SHARE_IMAGE_PATH = "/noel-en-brousse-2026-partage.jpg";
// Transfert par alias PI-SPI (plateforme de paiement instantané de la BCEAO).
// Les QR codes sont ceux générés par chaque application ; chacun contient l'alias indiqué
// (sauf Mixx, dont l'alias affiché est le numéro). Retirer une ligne masque le compte.
const ALIAS_HOLDER = "TASSOUNTI NABINE";
const PAYMENT_ALIASES = [
  { id: "mixx", name: "Mixx by Yas", note: "ex-T-Money", alias: "+22890748465", display: "+228 90 74 84 65", qr: qrMixx, color: "#0b3c8c" },
  { id: "moov", name: "Moov Money", note: "Flooz", alias: "05d63f6d-c9a8-4ab4-8f60-6ff99e553846", qr: qrMoov, color: "#e36c0a" },
  { id: "ecobank", name: "Ecobank", note: "", alias: "d9140149-1666-4d4d-b932-06a7a9066de5", qr: qrEcobank, color: "#00629b" },
];
const MOBILE_MONEY_CONFIRM_WHATSAPP = "22890748465";
// Paiement Mobile Money en ligne via PayGate Global (F CFA ; bornes vérifiées aussi par le serveur)
const PAYGATE_MIN = 100;
const PAYGATE_MAX = 1000000;
const PAYGATE_OPERATORS = [
  { name: "Flooz", color: "#f28c00" },
  { name: "Mixx by Yas", color: "#0b3c8c" },
];
// Résultats à remplir après l'événement (laisser null tant que le bilan n'est pas fait)
const IMPACT_RESULTS = {
  children: null,
  families: null,
  gifts: null,
  kits: null,
  meals: null,
  volunteers: null,
  villages: null,
};
const CONTACT_PHONE = "+22890748465";
const CONTACT_PHONE_DISPLAY = "+228 90 74 84 65";
const CONTACT_EMAIL = "optinetsarl@gmail.com";

// Icônes au trait (couleur héritée du texte)
const ICON_PATHS = {
  children: "M9 7a3 3 0 1 0 6 0 3 3 0 1 0-6 0M5 21v-2a5 5 0 0 1 5-5h4a5 5 0 0 1 5 5v2",
  families: "M3 11l9-7 9 7M5 10v10h14V10M10 20v-5h4v5",
  gifts: "M3 9h18v4H3zM5 13h14v8H5zM12 9v12M12 9c-1.5-3-5-3-5-1s3 1 5 1c2 0 5 1 5-1s-3.5-2-5 1",
  kits: "M4 5h7a2 2 0 0 1 2 2v13a2 2 0 0 0-2-2H4zM20 5h-7a2 2 0 0 0-2 2v13a2 2 0 0 1 2-2h7z",
  meals: "M7 3v8M5 3v5a2 2 0 0 0 4 0V3M7 11v10M16 3c-2 2-2 6 0 8v10",
  volunteers: "M7 11l3-3a2 2 0 0 1 3 0l4 4M3 13l4 4 3-1 3 3 4-4 4-4M14 8l2-2 5 5",
  villages: "M12 21s-7-6-7-11a7 7 0 0 1 14 0c0 5-7 11-7 11zM12 8a2 2 0 1 0 0 4 2 2 0 1 0 0-4",
  solidarity: "M12 20s-8-4.5-8-10a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 5.5-8 10-8 10z",
  sharing: "M3 9h18v4H3zM5 13h14v8H5zM12 9v12M12 9c-1.5-3-5-3-5-1s3 1 5 1c2 0 5 1 5-1s-3.5-2-5 1",
  proximity: "M12 21s-7-6-7-11a7 7 0 0 1 14 0c0 5-7 11-7 11zM12 8a2 2 0 1 0 0 4 2 2 0 1 0 0-4",
  dignity: "M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6zM9 12l2 2 4-4",
  commitment: "M7 11l3-3a2 2 0 0 1 3 0l4 4M3 13l4 4 3-1 3 3 4-4 4-4M14 8l2-2 5 5",
  phone: "M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2",
  mail: "M3 6h18v12H3zM3 7l9 6 9-6",
  pin: "M12 21s-7-6-7-11a7 7 0 0 1 14 0c0 5-7 11-7 11zM12 8a2 2 0 1 0 0 4 2 2 0 1 0 0-4",
};
function LineIcon({ name, size = 24 }) {
  const d = ICON_PATHS[name];
  if (!d) return null;
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor"
      strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}

// Fenêtre (pop-up) d'un moyen de don : <dialog> natif, qui gère Échap, le focus et l'arrière-plan.
function DonationDialog({ id, open, title, closeLabel, onClose, wide = false, children }) {
  const ref = useRef(null);
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);
  return (
    <dialog
      ref={ref}
      className={`donate-dialog${wide ? " donate-dialog--wide" : ""}`}
      aria-labelledby={`${id}-title`}
      onClose={onClose}
      onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}
    >
      <div className="donate-dialog__panel">
        <div className="donate-dialog__head">
          <h4 id={`${id}-title`}>{title}</h4>
          <button type="button" className="donate-dialog__close" onClick={onClose} aria-label={closeLabel}>×</button>
        </div>
        {children}
      </div>
    </dialog>
  );
}

// Photos de la galerie (fournies par OPTINET). Les légendes sont dans galleryCaptions.
const GALLERY_PHOTOS = [
  // Noël en brousse 2026, Makouya (24 et 25 décembre 2026)
  { id: "g26-garcon", src: gal2026GarconBonnet },
  { id: "g26-fillette", src: gal2026FilletteBonnet },
  { id: "g26-groupe", src: gal2026GroupeEnfants },
  { id: "g26-bonnets", src: gal2026EnfantsBonnets },
  { id: "g26-mains", src: gal2026MainsLevees },
  { id: "g26-sourires", src: gal2026Sourires },
  { id: "g26-chants", src: gal2026Chants },
  { id: "g26-classe", src: gal2026ClasseBiblique },
  { id: "g26-preparation", src: gal2026PreparationBonnets },
  { id: "g26-repas", src: gal2026Repas },
  { id: "g26-arbre1", src: galArbre1 },
  { id: "g26-arbre2", src: galArbre2 },
  { id: "g26-arbre3", src: galArbre3 },
  { id: "g26-arbre4", src: galArbre4 },
  { id: "g26-arbre5", src: galArbre5 },
  { id: "g26-arbre6", src: galArbre6 },
  { id: "g26-arbre7", src: galArbre7 },
  { id: "g26-marche1", src: galMarche1 },
  { id: "g26-marche2", src: galMarche2 },
  { id: "g26-marche3", src: galMarche3 },
  { id: "g26-marche4", src: galMarche4 },
  { id: "sourires", src: galSourires },
  { id: "remise", src: galRemiseCadeaux },
  { id: "projection", src: galProjection },
  { id: "joie", src: galJoieVillage },
  { id: "ouverture", src: galOuvertureCadeaux },
  { id: "cinema", src: galCinemaLune },
  { id: "emerveillement", src: galEmerveillement },
  { id: "crepuscule", src: galCrepuscule },
];

// Visuels de remerciement bilingues FR / ENG (logo OPTINET et petit mot sous la photo)
const THANKS_VISUALS = [
  { id: "01-garcon-bonnet", src: merciGarconBonnet },
  { id: "02-fillette-bonnet", src: merciFilletteBonnet },
  { id: "03-groupe-enfants", src: merciGroupeEnfants },
  { id: "04-enfants-bonnets", src: merciEnfantsBonnets },
  { id: "05-mains-levees", src: merciMainsLevees },
  { id: "06-sourires", src: merciSourires },
  { id: "07-chants", src: merciChants },
  { id: "08-classe-biblique", src: merciClasseBiblique },
  { id: "09-preparation-bonnets", src: merciPreparationBonnets },
  { id: "10-repas", src: merciRepas },
  { id: "arbre-1", src: merciArbre1 },
  { id: "arbre-2", src: merciArbre2 },
  { id: "arbre-3", src: merciArbre3 },
  { id: "arbre-4", src: merciArbre4 },
  { id: "arbre-5", src: merciArbre5 },
  { id: "arbre-6", src: merciArbre6 },
  { id: "arbre-7", src: merciArbre7 },
  { id: "marche-1", src: merciMarche1 },
  { id: "marche-2", src: merciMarche2 },
  { id: "marche-3", src: merciMarche3 },
  { id: "marche-4", src: merciMarche4 },
];

// Partenaires affichés sur la page (ajouter une entrée par nouveau partenaire)
const PARTNERS = [
  { id: "mission-sur-le-rocher", name: "Ministère Mission Sur Le Rocher International", logo: logoMissionSurLeRocher },
];
const CHRISTMAS_BACKGROUND_IMAGES = [
  "/christmas-bg-2.jpeg",
  "/christmas-bg-5.jpeg",
  "/christmas-bg-4.jpeg",
  "/christmas-bg-1.jpeg",
  "/christmas-bg-3.jpeg",
];

const christmasContent = {
  fr: {
    badge: "OPTINET • Initiative de solidarité",
    title: "Noël en brousse 2026",
    slogan: "Ensemble, apportons le sourire à chaque village !",
    description: "Rejoignez OPTINET pour apporter de la joie, de la solidarité et des moments de partage aux enfants et aux communautés rurales du Togo.",
    donate: "DONNER MAINTENANT",
    learn: "EN SAVOIR PLUS",
    previousSlide: "Affiche précédente",
    nextSlide: "Affiche suivante",
    slideLabel: "Afficher l'affiche",
    flyerAlt: "Affiche de Noël en brousse 2026",
    note: "Les informations de paiement Western Union Business seront ajoutées dès leur confirmation.",
    metaDescription: "Noël en brousse 2026 est une initiative de solidarité OPTINET qui soutient les enfants et les communautés rurales du Togo à travers des cadeaux, du partage alimentaire, le soutien scolaire et des activités éducatives.",
    metaOgDescription: "Ensemble, apportons le sourire à chaque village !",
    aboutEyebrow: "Projet",
    aboutTitle: "À propos de Noël en brousse 2026",
    aboutParagraphs: [
      "Noël en brousse 2026 est une initiative de solidarité organisée par OPTINET SARL-U pour apporter de la joie, du partage et du soutien aux enfants, aux familles et aux communautés rurales du Togo.",
      "L'initiative vise à créer des moments de bonheur à travers des cadeaux, le partage alimentaire, les activités pour enfants, le soutien scolaire et les activités éducatives.",
      "Au-delà de la célébration elle-même, le projet promeut la solidarité, la dignité, la proximité et l'engagement communautaire."
    ],
    objectiveEyebrow: "Objectifs",
    objectiveTitle: "Nos objectifs",
    objectiveList: [
      "Apporter de la joie et des sourires aux enfants des communautés rurales.",
      "Partager la nourriture et les biens essentiels avec les familles et les membres de la communauté.",
      "Offrir des cadeaux et des ressources utiles aux enfants.",
      "Soutenir les élèves grâce aux fournitures scolaires et aux ressources éducatives.",
      "Créer des moments de partage et de cohésion communautaire.",
      "Promouvoir la solidarité et la responsabilité sociale.",
      "Organiser des activités éducatives et récréatives pour les enfants.",
      "Encourager des initiatives de soutien communautaire à long terme."
    ],
    supportEyebrow: "Soutien",
    supportTitle: "Qui nous soutenons",
    beneficiaries: [
      { title: "Enfants", text: "Les enfants vivant dans les communautés rurales.", icon: "" },
      { title: "Familles vulnérables", text: "Les familles et individus qui peuvent avoir besoin d'un soutien supplémentaire.", icon: "" },
      { title: "Personnes âgées", text: "Les personnes âgées et les individus ayant besoin d'une attention particulière.", icon: "" },
      { title: "Étudiants", text: "Les étudiants qui peuvent bénéficier de fournitures scolaires et de ressources éducatives.", icon: "" }
    ],
    activitiesEyebrow: "Activités",
    activitiesTitle: "Nos 5 principales activités",
    activities: [
      { number: "01", title: "Distribution de cadeaux", icon: "", description: "Distribution de cadeaux aux enfants et aux bénéficiaires du projet." },
      { number: "02", title: "Partage alimentaire", icon: "", description: "Organisation d'un moment de partage autour d'un repas communautaire." },
      { number: "03", title: "Activités pour enfants", icon: "", description: "Jeux, animations, musique, danse, concours et activités récréatives destinées aux enfants." },
      { number: "04", title: "Soutien scolaire", icon: "", description: "Distribution de fournitures scolaires, livres et ressources éducatives." },
      { number: "05", title: "Projection de film éducatif sous la lune", icon: "", description: "Projection d'un film éducatif en plein air, sous le clair de lune, afin de proposer aux enfants un moment à la fois divertissant et éducatif." }
    ],
    actionEyebrow: "Action",
    actionTitle: "Comment vous pouvez aider",
    volunteerTitle: "Donner un coup de main",
    volunteerText: "Bénévolat, logistique ou dons en nature : chaque aide contribue à la réussite du projet.",
    volunteerButton: "Proposer mon aide",
    helpOptions: [
      "Soutien financier",
      "Dons alimentaires",
      "Vêtements et chaussures",
      "Jouets, livres et jeux éducatifs",
      "Fournitures scolaires",
      "Produits d'hygiène",
      "Soutien logistique",
      "Bénévolat / assistance humaine"
    ],
    donationEyebrow: "Don",
    donationTitle: "Soutenez Noël en brousse 2026",
    donationText: "Chaque contribution, petite ou grande, peut nous aider à apporter des sourires aux enfants et aux familles des communautés rurales du Togo.",
    donationAmountTitle: "Montant libre",
    donationOptionsLabel: "Moyens de paiement",
    optionMomoTitle: "Mobile Money",
    optionMomoText: "Payez en ligne depuis votre téléphone, du montant de votre choix. Votre don est confirmé automatiquement.",
    optionAliasTitle: "Transfert par alias",
    optionAliasText: "Envoyez votre don depuis votre application Moov Money, Mixx by Yas ou Ecobank, grâce à PI-SPI.",
    optionAliasButton: "Voir les alias",
    optionPaypalTitle: "PayPal",
    optionPaypalText: "Idéal depuis l'étranger : choisissez votre montant sur la page sécurisée PayPal.",
    optionPaypalButton: "Donner avec PayPal",
    westernUnion: "Western Union :",
    westernUnionText: "Les détails seront ajoutés une fois le compte Business configuré.",
    mobileMoneyTitle: "Transfert par alias : Moov Money, Mixx by Yas ou Ecobank",
    mobileMoneyText: "Dans votre application Mobile Money ou bancaire, choisissez « Transfert via alias », puis collez l'un des alias ci-dessous ou scannez son QR code.",
    mobileMoneyPispi: "Ces transferts passent par PI-SPI, la plateforme de paiement instantané de la BCEAO : vous pouvez envoyer vers l'un de ces alias depuis tout opérateur ou banque raccordé à PI-SPI.",
    mobileMoneyHolder: "Bénéficiaire",
    mobileMoneyAlias: "Alias",
    mobileMoneyQrAlt: "QR code de paiement PI-SPI",
    mobileMoneyReason: "Si possible, indiquez « Noël en brousse » en motif.",
    mobileMoneyCopy: "Copier l'alias",
    mobileMoneyCopied: "Alias copié",
    mobileMoneyConfirm: "Confirmer mon don sur WhatsApp",
    mobileMoneyConfirmMessage: "Bonjour OPTINET, je viens d'envoyer une contribution par Mobile Money pour Noël en brousse 2026.",
    momoPayTitle: "Mobile Money (Togo) : Flooz ou Mixx by Yas",
    momoPayText: "Payez directement depuis votre téléphone : saisissez le montant de votre choix, puis validez le paiement sur la page sécurisée PayGate Global.",
    momoAmountLabel: "Montant de votre don (F CFA)",
    momoAmountPlaceholder: "Saisissez le montant",
    momoNameLabel: "Votre nom (facultatif)",
    momoPayButton: "Payer {amount} F CFA",
    momoPayButtonEmpty: "Payer par Mobile Money",
    momoSending: "Redirection vers PayGate…",
    momoRedirectNote: "Vous serez redirigé vers la page de paiement sécurisée PayGate Global, où vous choisirez Flooz ou Mixx by Yas.",
    momoAmountError: "Indiquez un montant entre 100 et 1 000 000 F CFA.",
    momoError: "Le paiement Mobile Money est momentanément indisponible. Réessayez plus tard ou utilisez PayPal.",
    momoReturnPaid: "Merci ! Votre don de {amount} F CFA a bien été reçu.",
    momoReturnPending: "Votre paiement est en cours de confirmation. Si vous l'avez validé sur votre téléphone, il sera confirmé dans quelques instants.",
    momoReturnFailed: "Le paiement n'a pas abouti (annulé ou délai dépassé). Vous pouvez réessayer ci-dessous.",
    momoReturnUnknown: "Nous n'avons pas pu vérifier ce paiement. Si votre compte a été débité, écrivez-nous sur WhatsApp.",
    impactMessageEyebrow: "Impact",
    impactMessageTitle: "Votre soutien fait une différence",
    impactMessageParagraphs: [
      "Les entreprises, associations, particuliers, fournisseurs, employés et partenaires sont invités à soutenir Noël en brousse 2026.",
      "Votre contribution peut aider à fournir des cadeaux, des repas, des vêtements, des fournitures scolaires et des moments de bonheur aux enfants et aux familles des communautés rurales du Togo.",
      "Ensemble, nous pouvons apporter le sourire à chaque village."
    ],
    infoEyebrow: "Informations du projet",
    infoTitle: "Informations du projet",
    infoItems: [
      { label: "Date", value: "24 et 25 décembre 2026" },
      { label: "Pays", value: "Togo" },
      { label: "Lieu", value: "Makouya, canton de Kabou, préfecture de Bassar" },
      { label: "Organisateur", value: "OPTINET SARL-U" }
    ],
    thanksEyebrow: "Merci",
    thanksTitle: "Noël en brousse 2026 a eu lieu !",
    thanksIntro: "Les 24 et 25 décembre 2026, nous avons fêté Noël avec les enfants et les familles de Makouya. Merci à tous nos partenaires, donateurs et bénévoles : ces sourires sont aussi les vôtres.",
    thanksAlt: "Visuel de remerciement Noël en brousse 2026",
    infoNote: "Édition 2026 réalisée à Makouya avec notre partenaire local, le Ministère Mission Sur Le Rocher International.",
    partnersEyebrow: "Partenaire",
    partnersTitle: "Notre partenaire local",
    partnersText: "Noël en brousse 2026 est un projet porté par OPTINET SARL-U. Sur le terrain, OPTINET l'organise avec un partenaire local engagé auprès des communautés rurales.",
    partnerRoles: { "mission-sur-le-rocher": "Partenaire local — Région de la Kara, préfecture de Bassar" },
    partnersCtaText: "Entreprise, association ou institution : vous souhaitez vous associer au projet d'OPTINET ?",
    partnersCta: "Devenir partenaire",
    galleryEyebrow: "Galerie",
    galleryTitle: "Galerie",
    galleryIntro: "Des sourires, du partage et des projections sous les étoiles : l'esprit de Noël en brousse en images.",
    galleryCaptions: {
      "g26-garcon": "Un bonnet, un sourire : Noël est arrivé à Makouya",
      "g26-fillette": "Merci d'avoir offert un Noël à chaque enfant",
      "g26-groupe": "Les enfants de Makouya en bonnets de Noël",
      "g26-bonnets": "Tout un village en fête",
      "g26-mains": "Des mains levées pour dire merci",
      "g26-sourires": "Leurs sourires, notre plus beau cadeau",
      "g26-chants": "Chanter, danser, partager",
      "g26-classe": "Devant la classe d'étude biblique",
      "g26-preparation": "L'équipe prépare les bonnets de Noël",
      "g26-repas": "Le repas partagé cuit au feu de bois",
      "g26-arbre1": "Le repas de Noël est servi sous les arbres",
      "g26-arbre2": "Assis ensemble à l'ombre pour le grand repas",
      "g26-arbre3": "Un plat chaud pour chaque enfant",
      "g26-arbre4": "Le repas partagé de Noël en brousse",
      "g26-arbre5": "Grands et petits, tous à table",
      "g26-arbre6": "Un repas, un village, un même sourire",
      "g26-arbre7": "Tout Makouya réuni autour du repas",
      "g26-marche1": "En bonnets de Noël pour la grande marche",
      "g26-marche2": "Chanter Noël tous ensemble",
      "g26-marche3": "Les enfants de Makouya fêtent Noël",
      "g26-marche4": "Des mains qui applaudissent, des cœurs en fête",
      sourires: "Sourires de Noël", remise: "Remise de cadeaux", projection: "Projection éducative en plein air",
      joie: "Joie partagée au village", ouverture: "Ouverture des cadeaux", cinema: "Cinéma sous la lune",
      emerveillement: "Émerveillement devant l'écran", crepuscule: "Séance au crépuscule"
    },
    galleryOpen: "Agrandir la photo",
    galleryClose: "Fermer",
    galleryPrev: "Photo précédente",
    galleryNext: "Photo suivante",
    galleryCards: ["Préparatifs", "Dons", "Activités enfants", "Partage communautaire", "Moments de l'événement", "Projection éducative sous la lune"],
    galleryNote: "Les photos et vidéos d'enfants doivent être publiées en respectant leur dignité et leur vie privée, et uniquement avec l'autorisation appropriée lorsque cela est nécessaire.",
    impactEyebrow: "Impact",
    impactTitle: "Notre impact",
    impactStats: [
      { label: "Enfants soutenus", key: "children" },
      { label: "Familles touchées", key: "families" },
      { label: "Cadeaux distribués", key: "gifts" },
      { label: "Kits scolaires fournis", key: "kits" },
      { label: "Repas partagés", key: "meals" },
      { label: "Bénévoles impliqués", key: "volunteers" },
      { label: "Villages touchés", key: "villages" }
    ],
    futureEyebrow: "Avenir",
    futureTitle: "À l'avenir",
    futureParagraphs: [
      "Noël en brousse est conçu pour devenir une initiative annuelle.",
      "À l'avenir, l'initiative pourra s'étendre à davantage de villages et d'enfants et impliquer davantage de partenaires.",
      "Les activités futures peuvent inclure des initiatives éducatives, scolaires, sanitaires, hygiéniques et environnementales."
    ],
    valuesEyebrow: "Valeurs",
    valuesTitle: "Nos valeurs",
    values: [
      { title: "Solidarité", text: "Soutenir les personnes et les communautés.", icon: "solidarity" },
      { title: "Partage", text: "Créer des moments de générosité et de cohésion.", icon: "sharing" },
      { title: "Proximité", text: "Être proche des communautés rurales et de leurs besoins.", icon: "proximity" },
      { title: "Dignité", text: "Respecter chaque bénéficiaire, surtout les enfants.", icon: "dignity" },
      { title: "Engagement", text: "Travailler ensemble pour créer un impact significatif et durable.", icon: "commitment" }
    ],
    contactEyebrow: "Contact",
    contactTitle: "Contactez-nous",
    phone: "Téléphone : +228 90 74 84 65",
    location: "Localisation : Agoè-Nyivé – Togo",
    cta: "Contact OPTINET",
    impactIntro: "Ce que Noël en brousse 2026 apportera concrètement aux enfants et aux familles.",
    impactPending: "Bilan à venir",
    impactNote: "Les chiffres réels seront publiés ici après la journée du 24–25 décembre 2026.",
    futureIntro: "Noël en brousse est pensé comme un rendez-vous annuel, appelé à grandir édition après édition.",
    futureSteps: [
      { tag: "2026", title: "Première édition", text: "Une journée de fête et de partage dans un village rural du Togo, avec notre partenaire local." },
      { tag: "Prochaines éditions", title: "Plus de villages", text: "Étendre l'initiative à davantage de villages et d'enfants, avec de nouveaux partenaires." },
      { tag: "Toute l'année", title: "Au-delà de Noël", text: "Des actions éducatives, scolaires, sanitaires, d'hygiène et d'environnement." }
    ],
    contactIntro: "Une question, une proposition d'aide ou de partenariat ? Notre équipe vous répond.",
    contactPhoneLabel: "Téléphone / WhatsApp",
    contactEmailLabel: "E-mail",
    contactLocationLabel: "Adresse",
    contactLocationValue: "Agoè-Nyivé – Togo",
    contactCall: "Appeler",
    contactWhatsapp: "Écrire sur WhatsApp",
    contactWhatsappMessage: "Bonjour OPTINET, je vous contacte au sujet de Noël en brousse 2026.",
    contactForm: "Formulaire de contact",
    shareEyebrow: "Partager",
    shareTitle: "Partager le projet",
    shareText: "Ensemble, apportons le sourire à chaque village !",
    shareButton: "Partager le projet",
    shareCopied: "Lien du projet copié.",
    shareError: "Le lien n'a pas pu être partagé.",
    shareWhatsapp: "Partager sur WhatsApp",
    whatsappMessage: "🎄 Noël en brousse 2026 — OPTINET apporte cadeaux, repas partagés et fournitures scolaires aux enfants des villages du Togo. Découvrez le projet et partagez-le autour de vous :",
    youtubeEyebrow: "YouTube",
    youtubeTitle: "Suivez le projet en vidéo",
    youtubeText: "Préparatifs, coulisses et moments forts de Noël en brousse 2026 : abonnez-vous à la chaîne YouTube d'OPTINET pour ne rien manquer.",
    youtubeButton: "Voir la chaîne YouTube",
    youtubeVideoTitle: "Vidéo Noël en brousse 2026",
    projectName: "Noël en brousse 2026"
  },
  en: {
    badge: "OPTINET • Solidarity Initiative",
    title: "Christmas in the Bush 2026",
    slogan: "Together, Bringing Smiles to Every Village!",
    description: "Join OPTINET in bringing Christmas joy, solidarity and meaningful moments to children and rural communities in Togo.",
    donate: "DONATE NOW",
    learn: "LEARN MORE",
    previousSlide: "Previous flyer",
    nextSlide: "Next flyer",
    slideLabel: "Show flyer",
    flyerAlt: "Christmas in the Bush 2026 campaign flyer",
    note: "Western Union Business payment details will be added once confirmed.",
    metaDescription: "Christmas in the Bush 2026 is an OPTINET solidarity initiative supporting children and rural communities in Togo through gifts, food sharing, school support and educational activities.",
    metaOgDescription: "Together, Bringing Smiles to Every Village!",
    aboutEyebrow: "Project",
    aboutTitle: "About Christmas in the Bush 2026",
    aboutParagraphs: [
      "Christmas in the Bush 2026 is a solidarity initiative organized by OPTINET SARL-U to bring Christmas joy, sharing and support to children, families and rural communities in Togo.",
      "The initiative aims to create meaningful moments of happiness through gifts, food sharing, children's activities, school support and educational activities.",
      "Beyond the celebration itself, the project promotes solidarity, dignity, proximity and community engagement."
    ],
    objectiveEyebrow: "Goals",
    objectiveTitle: "Our Objectives",
    objectiveList: [
      "Bring joy and smiles to children in rural communities.",
      "Share food and essential items with families and community members.",
      "Provide gifts and useful resources to children.",
      "Support students through school supplies and educational materials.",
      "Create meaningful moments of sharing and community togetherness.",
      "Promote solidarity and social responsibility.",
      "Organize educational and entertaining activities for children.",
      "Encourage long-term community support initiatives."
    ],
    supportEyebrow: "Support",
    supportTitle: "Who We Support",
    beneficiaries: [
      { title: "Children", text: "Children living in rural communities.", icon: "" },
      { title: "Vulnerable Families", text: "Families and individuals who may need additional support.", icon: "" },
      { title: "Elderly People", text: "Elderly people and individuals requiring special attention.", icon: "" },
      { title: "Students", text: "Students who can benefit from school supplies and educational resources.", icon: "" }
    ],
    activitiesEyebrow: "Activities",
    activitiesTitle: "Our 5 Main Activities",
    activities: [
      { number: "01", title: "Gift Distribution", icon: "", description: "Distribution of gifts to children and project beneficiaries." },
      { number: "02", title: "Food Sharing", icon: "", description: "Organizing a community meal and a moment of sharing." },
      { number: "03", title: "Activities for Children", icon: "", description: "Games, entertainment, music, dance, competitions and recreational activities for children." },
      { number: "04", title: "School Support", icon: "", description: "Distribution of school supplies, books and educational resources." },
      { number: "05", title: "Educational Film Screening under the Moonlight", icon: "", description: "Open-air educational film screening under the moonlight to provide children with an entertaining and educational experience." }
    ],
    actionEyebrow: "Action",
    actionTitle: "How You Can Help",
    volunteerTitle: "Give a helping hand",
    volunteerText: "Volunteering, logistics or in-kind donations: every contribution helps make this project possible.",
    volunteerButton: "Offer your help",
    helpOptions: [
      "Financial Support",
      "Food Donations",
      "Clothing and shoes",
      "Toys, books and educational games",
      "School Supplies",
      "Hygiene Products",
      "Logistics Support",
      "Volunteer / Human Support"
    ],
    donationEyebrow: "Donation",
    donationTitle: "Support Christmas in the Bush 2026",
    donationText: "Every contribution, big or small, can help us bring smiles to children and families in rural communities in Togo.",
    donationAmountTitle: "Choose your amount",
    donationOptionsLabel: "Payment methods",
    optionMomoTitle: "Mobile Money",
    optionMomoText: "Pay online from your phone, any amount you like. Your donation is confirmed automatically.",
    optionAliasTitle: "Transfer by alias",
    optionAliasText: "Send your donation from your Moov Money, Mixx by Yas or Ecobank app, through PI-SPI.",
    optionAliasButton: "See the aliases",
    optionPaypalTitle: "PayPal",
    optionPaypalText: "Best from abroad: choose your amount on the secure PayPal page.",
    optionPaypalButton: "Give with PayPal",
    westernUnion: "Western Union:",
    westernUnionText: "Details to be added once the Business account is configured.",
    mobileMoneyTitle: "Transfer by alias: Moov Money, Mixx by Yas or Ecobank",
    mobileMoneyText: "In your Mobile Money or banking app, choose “Transfer via alias”, then paste one of the aliases below or scan its QR code.",
    mobileMoneyPispi: "These transfers go through PI-SPI, the BCEAO instant payment platform: you can send to any of these aliases from any operator or bank connected to PI-SPI.",
    mobileMoneyHolder: "Beneficiary",
    mobileMoneyAlias: "Alias",
    mobileMoneyQrAlt: "PI-SPI payment QR code",
    mobileMoneyReason: "If possible, write \u201cNoël en brousse\u201d as the reason.",
    mobileMoneyCopy: "Copy alias",
    mobileMoneyCopied: "Alias copied",
    mobileMoneyConfirm: "Confirm my gift on WhatsApp",
    mobileMoneyConfirmMessage: "Hello OPTINET, I have just sent a Mobile Money contribution for Christmas in the Bush 2026.",
    momoPayTitle: "Mobile Money (Togo): Flooz or Mixx by Yas",
    momoPayText: "Pay straight from your phone: enter the amount of your choice, then confirm the payment on the secure PayGate Global page.",
    momoAmountLabel: "Your donation amount (CFA F)",
    momoAmountPlaceholder: "Enter the amount",
    momoNameLabel: "Your name (optional)",
    momoPayButton: "Pay {amount} CFA F",
    momoPayButtonEmpty: "Pay with Mobile Money",
    momoSending: "Redirecting to PayGate…",
    momoRedirectNote: "You will be redirected to the secure PayGate Global payment page, where you choose Flooz or Mixx by Yas.",
    momoAmountError: "Enter an amount between 100 and 1,000,000 CFA F.",
    momoError: "Mobile Money payment is temporarily unavailable. Please try again later or use PayPal.",
    momoReturnPaid: "Thank you! Your donation of {amount} CFA F has been received.",
    momoReturnPending: "Your payment is being confirmed. If you approved it on your phone, it will be confirmed in a few moments.",
    momoReturnFailed: "The payment did not go through (cancelled or timed out). You can try again below.",
    momoReturnUnknown: "We could not check this payment. If your account was debited, please message us on WhatsApp.",
    impactMessageEyebrow: "Impact",
    impactMessageTitle: "Your Support Makes a Difference",
    impactMessageParagraphs: [
      "Companies, associations, individuals, suppliers, employees and partners are invited to support Christmas in the Bush 2026.",
      "Your contribution can help provide gifts, meals, clothing, school supplies and meaningful moments of happiness to children and families in rural communities in Togo.",
      "Together, we can bring smiles to every village."
    ],
    infoEyebrow: "Project Information",
    infoTitle: "Project Information",
    infoItems: [
      { label: "Date", value: "December 24 and 25, 2026" },
      { label: "Country", value: "Togo" },
      { label: "Location", value: "Makouya, Kabou canton, Bassar prefecture" },
      { label: "Organizer", value: "OPTINET SARL-U" }
    ],
    thanksEyebrow: "Thank you",
    thanksTitle: "Christmas in the Bush 2026 took place!",
    thanksIntro: "On December 24 and 25, 2026, we celebrated Christmas with the children and families of Makouya. Thank you to all our partners, donors and volunteers: these smiles are yours too.",
    thanksAlt: "Christmas in the Bush 2026 thank-you visual",
    infoNote: "The 2026 edition took place in Makouya with our local partner, Ministère Mission Sur Le Rocher International.",
    partnersEyebrow: "Partner",
    partnersTitle: "Our local partner",
    partnersText: "Christmas in the Bush 2026 is a project led by OPTINET SARL-U. On the ground, OPTINET organises it with a local partner committed to rural communities.",
    partnerRoles: { "mission-sur-le-rocher": "Local partner — Kara region, Bassar prefecture" },
    partnersCtaText: "Company, association or institution: would you like to join OPTINET's project?",
    partnersCta: "Become a partner",
    galleryEyebrow: "Gallery",
    galleryTitle: "Gallery",
    galleryIntro: "Smiles, sharing and screenings under the stars: the spirit of Christmas in the Bush in pictures.",
    galleryCaptions: {
      "g26-garcon": "A hat, a smile: Christmas has come to Makouya",
      "g26-fillette": "Thank you for giving every child a Christmas",
      "g26-groupe": "The children of Makouya in Christmas hats",
      "g26-bonnets": "A whole village celebrating",
      "g26-mains": "Hands raised to say thank you",
      "g26-sourires": "Their smiles, our most beautiful gift",
      "g26-chants": "Singing, dancing, sharing",
      "g26-classe": "In front of the Bible study classroom",
      "g26-preparation": "The team preparing the Christmas hats",
      "g26-repas": "The shared meal cooking over a wood fire",
      "g26-arbre1": "The Christmas meal is served under the trees",
      "g26-arbre2": "Sitting together in the shade for the big meal",
      "g26-arbre3": "A hot meal for every child",
      "g26-arbre4": "The shared meal of Christmas in the Bush",
      "g26-arbre5": "Young and old, everyone at the table",
      "g26-arbre6": "One meal, one village, one smile",
      "g26-arbre7": "All of Makouya gathered for the meal",
      "g26-marche1": "In Christmas hats for the big march",
      "g26-marche2": "Singing Christmas all together",
      "g26-marche3": "The children of Makouya celebrate Christmas",
      "g26-marche4": "Clapping hands, joyful hearts",
      sourires: "Christmas smiles", remise: "Gift giving", projection: "Open-air educational screening",
      joie: "Shared joy in the village", ouverture: "Opening the gifts", cinema: "Cinema under the moon",
      emerveillement: "Wonder in front of the screen", crepuscule: "Screening at dusk"
    },
    galleryOpen: "Enlarge photo",
    galleryClose: "Close",
    galleryPrev: "Previous photo",
    galleryNext: "Next photo",
    galleryCards: ["Preparations", "Donations", "Children Activities", "Community Sharing", "Event Moments", "Moonlight Educational Screening"],
    galleryNote: "Photos and videos of children must be published with respect for their dignity and privacy, and only with appropriate authorization when necessary.",
    impactEyebrow: "Impact",
    impactTitle: "Our Impact",
    impactStats: [
      { label: "Children supported", key: "children" },
      { label: "Families reached", key: "families" },
      { label: "Gifts distributed", key: "gifts" },
      { label: "School kits provided", key: "kits" },
      { label: "Meals shared", key: "meals" },
      { label: "Volunteers involved", key: "volunteers" },
      { label: "Villages reached", key: "villages" }
    ],
    futureEyebrow: "Future",
    futureTitle: "Looking Ahead",
    futureParagraphs: [
      "Christmas in the Bush is intended to become an annual initiative.",
      "In the future, the initiative may expand to reach more villages and children and involve additional partners.",
      "Future activities may include educational, school, health, hygiene and environmental initiatives."
    ],
    valuesEyebrow: "Values",
    valuesTitle: "Our Values",
    values: [
      { title: "Solidarity", text: "Supporting people and communities.", icon: "solidarity" },
      { title: "Sharing", text: "Creating moments of generosity and togetherness.", icon: "sharing" },
      { title: "Proximity", text: "Being close to rural communities and their needs.", icon: "proximity" },
      { title: "Dignity", text: "Respecting every beneficiary, especially children.", icon: "dignity" },
      { title: "Commitment", text: "Working together to create meaningful and lasting impact.", icon: "commitment" }
    ],
    contactEyebrow: "Contact",
    contactTitle: "Contact Us",
    phone: "Phone: +228 90 74 84 65",
    location: "Location: Agoè-Nyivé – Togo",
    cta: "Contact OPTINET",
    impactIntro: "What Christmas in the Bush 2026 will concretely bring to children and families.",
    impactPending: "Results coming",
    impactNote: "Actual figures will be published here after the December 24–25, 2026 event.",
    futureIntro: "Christmas in the Bush is designed as an annual event, set to grow with each edition.",
    futureSteps: [
      { tag: "2026", title: "First edition", text: "A day of celebration and sharing in a rural village in Togo, with our local partner." },
      { tag: "Next editions", title: "More villages", text: "Extending the initiative to more villages and children, with new partners." },
      { tag: "All year round", title: "Beyond Christmas", text: "Educational, school, health, hygiene and environmental initiatives." }
    ],
    contactIntro: "A question, an offer of help or a partnership proposal? Our team will get back to you.",
    contactPhoneLabel: "Phone / WhatsApp",
    contactEmailLabel: "Email",
    contactLocationLabel: "Address",
    contactLocationValue: "Agoè-Nyivé – Togo",
    contactCall: "Call",
    contactWhatsapp: "Message on WhatsApp",
    contactWhatsappMessage: "Hello OPTINET, I am contacting you about Christmas in the Bush 2026.",
    contactForm: "Contact form",
    shareEyebrow: "Share",
    shareTitle: "Share the Project",
    shareText: "Together, Bringing Smiles to Every Village!",
    shareButton: "Share this project",
    shareCopied: "Project link copied.",
    shareError: "The project link could not be shared.",
    shareWhatsapp: "Share on WhatsApp",
    whatsappMessage: "🎄 Christmas in the Bush 2026 — OPTINET brings gifts, shared meals and school supplies to children in rural villages of Togo. Discover the project and share it:",
    youtubeEyebrow: "YouTube",
    youtubeTitle: "Follow the project on video",
    youtubeText: "Preparations, behind the scenes and highlights of Christmas in the Bush 2026: subscribe to OPTINET's YouTube channel so you don't miss a thing.",
    youtubeButton: "Visit the YouTube channel",
    youtubeVideoTitle: "Christmas in the Bush 2026 video",
    projectName: "Christmas in the Bush 2026"
  },
  zh: {
    badge: "OPTINET • 公益倡议",
    title: "丛林圣诞2026",
    slogan: "一起，让每个村庄都充满笑声！",
    description: "加入 OPTINET，给多哥乡村社区和儿童带来圣诞欢乐、团结与有意义的时刻。",
    donate: "立即捐赠",
    learn: "了解更多",
    previousSlide: "上一张海报",
    nextSlide: "下一张海报",
    slideLabel: "显示海报",
    flyerAlt: "丛林圣诞2026宣传海报",
    note: "Western Union 商务付款详情将在确认后补充。",
    metaDescription: "丛林圣诞2026 是 OPTINET 的一项公益倡议，支持多哥的儿童和乡村社区，通过礼物、食物分发、学校支持和教育活动带来欢乐与帮助。",
    metaOgDescription: "一起，让每个村庄都充满笑声！",
    aboutEyebrow: "项目",
    aboutTitle: "关于丛林圣诞2026",
    aboutParagraphs: [
      "丛林圣诞2026 是由 OPTINET SARL-U 发起的一项公益倡议，旨在为多哥的儿童、家庭和乡村社区带来圣诞的欢乐、分享与支持。",
      "该倡议旨在通过礼物分发、食物共享、儿童活动、学校支持和教育活动创造有意义的幸福时刻。",
      "除了庆祝本身之外，这个项目还倡导团结、尊严、贴近社区和共同参与。"
    ],
    objectiveEyebrow: "目标",
    objectiveTitle: "我们的目标",
    objectiveList: [
      "为农村社区的儿童带来欢乐和笑声。",
      "与家庭和社区成员分享食物及必要物资。",
      "为儿童提供礼物和实用资源。",
      "通过校具和教育资料支持学生。",
      "创造有意义的分享与社区团结时刻。",
      "促进团结与社会责任感。",
      "为儿童组织教育性和娱乐性的活动。",
      "鼓励长期社区支持计划。"
    ],
    supportEyebrow: "支持对象",
    supportTitle: "我们支持谁",
    beneficiaries: [
      { title: "儿童", text: "居住在农村社区的儿童。", icon: "" },
      { title: "弱势家庭", text: "可能需要额外支持的家庭和个人。", icon: "" },
      { title: "老人", text: "需要特别照顾的老人和弱势人士。", icon: "" },
      { title: "学生", text: "能够受益于学习用品和教育资源的学生。", icon: "" }
    ],
    activitiesEyebrow: "活动",
    activitiesTitle: "我们的五大核心活动",
    activities: [
      { number: "01", title: "礼物分发", icon: "", description: "向儿童及项目受益者分发礼物。" },
      { number: "02", title: "食物共享", icon: "", description: "组织社区聚餐和共享时刻。" },
      { number: "03", title: "儿童活动", icon: "", description: "为儿童举办游戏、娱乐、音乐、舞蹈、比赛和休闲活动。" },
      { number: "04", title: "学校支持", icon: "", description: "分发学习用品、书籍和教育资源。" },
      { number: "05", title: "月光下的教育电影放映", icon: "", description: "在月光下举行户外教育电影放映，为儿童带来既有趣又有教育意义的体验。" }
    ],
    actionEyebrow: "参与方式",
    actionTitle: "您如何帮助",
    volunteerTitle: "伸出援手",
    volunteerText: "志愿服务、后勤支持或实物捐赠：每一份帮助都让项目更进一步。",
    volunteerButton: "提供帮助",
    helpOptions: [
      "财政支持",
      "食品捐赠",
      "衣物与鞋子",
      "玩具、书籍与教育游戏",
      "学习用品",
      "卫生用品",
      "后勤支持",
      "志愿者 / 人力支持"
    ],
    donationEyebrow: "捐赠",
    donationTitle: "支持丛林圣诞2026",
    donationText: "每一份贡献，无论大小，都能帮助我们让多哥乡村社区的儿童和家庭露出笑容。",
    donationAmountTitle: "自选捐赠金额",
    donationOptionsLabel: "付款方式",
    optionMomoTitle: "移动支付",
    optionMomoText: "用手机在线付款，金额自选。您的捐款会自动确认。",
    optionAliasTitle: "别名转账",
    optionAliasText: "通过 PI-SPI，从您的 Moov Money、Mixx by Yas 或 Ecobank 应用转账捐款。",
    optionAliasButton: "查看别名",
    optionPaypalTitle: "PayPal",
    optionPaypalText: "适合海外捐赠者：在 PayPal 安全付款页面输入您的金额。",
    optionPaypalButton: "通过 PayPal 捐赠",
    westernUnion: "西联汇款：",
    westernUnionText: "待商务账户配置完成后，将补充详细信息。",
    mobileMoneyTitle: "别名转账：Moov Money、Mixx by Yas 或 Ecobank",
    mobileMoneyText: "在您的移动支付或银行应用中选择“通过别名转账”，然后粘贴下方任一别名或扫描其二维码。",
    mobileMoneyPispi: "这些转账通过西非国家中央银行（BCEAO）的即时支付平台 PI-SPI 完成：您可以从任何接入 PI-SPI 的运营商或银行向这些别名转账。",
    mobileMoneyHolder: "收款人",
    mobileMoneyAlias: "别名",
    mobileMoneyQrAlt: "PI-SPI 付款二维码",
    mobileMoneyReason: "如可以，请在备注中填写 \u201cNoël en brousse\u201d。",
    mobileMoneyCopy: "复制别名",
    mobileMoneyCopied: "别名已复制",
    mobileMoneyConfirm: "通过 WhatsApp 确认捐款",
    mobileMoneyConfirmMessage: "Bonjour OPTINET, je viens d'envoyer une contribution par Mobile Money pour Noël en brousse 2026.",
    momoPayTitle: "移动支付（多哥）：Flooz 或 Mixx by Yas",
    momoPayText: "直接用手机付款：输入您想捐赠的金额，然后在 PayGate Global 安全支付页面确认付款。",
    momoAmountLabel: "您的捐款金额（西非法郎）",
    momoAmountPlaceholder: "请输入金额",
    momoNameLabel: "您的姓名（选填）",
    momoPayButton: "支付 {amount} 西非法郎",
    momoPayButtonEmpty: "使用移动支付付款",
    momoSending: "正在跳转到 PayGate…",
    momoRedirectNote: "您将跳转到 PayGate Global 安全支付页面，并在那里选择 Flooz 或 Mixx by Yas。",
    momoAmountError: "请输入 100 至 1,000,000 西非法郎之间的金额。",
    momoError: "移动支付暂时无法使用。请稍后再试或使用 PayPal。",
    momoReturnPaid: "谢谢！我们已收到您 {amount} 西非法郎的捐款。",
    momoReturnPending: "您的付款正在确认中。如果您已在手机上确认，稍后即可完成。",
    momoReturnFailed: "付款未完成（已取消或超时）。您可以在下方重试。",
    momoReturnUnknown: "我们无法核实此笔付款。如果您的账户已被扣款，请通过 WhatsApp 联系我们。",
    impactMessageEyebrow: "影响",
    impactMessageTitle: "您的支持能带来改变",
    impactMessageParagraphs: [
      "企业、协会、个人、供应商、员工和合作伙伴都受邀支持丛林圣诞2026。",
      "您的贡献可以为多哥乡村社区的儿童和家庭提供礼物、膳食、衣物、学习用品和幸福时刻。",
      "让我们一起把笑容带给每一个村庄。"
    ],
    infoEyebrow: "项目资料",
    infoTitle: "项目资料",
    infoItems: [
      { label: "日期", value: "2026年12月24日和25日" },
      { label: "国家", value: "多哥" },
      { label: "地点", value: "巴萨尔省卡布区马库亚村" },
      { label: "主办方", value: "OPTINET SARL-U" }
    ],
    thanksEyebrow: "感谢",
    thanksTitle: "丛林圣诞2026 圆满举行！",
    thanksIntro: "2026年12月24日和25日，我们与马库亚村的孩子和家庭一起欢度圣诞。感谢所有合作伙伴、捐赠者和志愿者：这些笑容也属于你们。",
    thanksAlt: "丛林圣诞2026 感谢图片",
    infoNote: "2026 年活动在马库亚村举行，由当地合作伙伴 Ministère Mission Sur Le Rocher International 协办。",
    partnersEyebrow: "合作伙伴",
    partnersTitle: "我们的当地合作伙伴",
    partnersText: "丛林圣诞2026 是由 OPTINET SARL-U 发起的项目。在当地，OPTINET 与一位致力于乡村社区的当地合作伙伴共同组织。",
    partnerRoles: { "mission-sur-le-rocher": "当地合作伙伴 — 卡拉大区，巴萨尔省" },
    partnersCtaText: "企业、协会或机构：希望加入 OPTINET 的这一项目？",
    partnersCta: "成为合作伙伴",
    galleryEyebrow: "相册",
    galleryTitle: "相册",
    galleryIntro: "笑容、分享和星空下的放映：用图片呈现丛林圣诞的精神。",
    galleryCaptions: {
      "g26-garcon": "一顶帽子，一个笑容：圣诞来到了马库亚",
      "g26-fillette": "感谢您让每个孩子都过上圣诞节",
      "g26-groupe": "戴着圣诞帽的马库亚孩子们",
      "g26-bonnets": "全村欢庆",
      "g26-mains": "举起双手说谢谢",
      "g26-sourires": "他们的笑容是我们最美的礼物",
      "g26-chants": "唱歌、跳舞、分享",
      "g26-classe": "在圣经学习教室前",
      "g26-preparation": "团队正在准备圣诞帽",
      "g26-repas": "用柴火烹煮的共享餐食",
      "g26-arbre1": "在树下享用圣诞餐",
      "g26-arbre2": "一起坐在树荫下吃大餐",
      "g26-arbre3": "每个孩子都有一份热饭",
      "g26-arbre4": "丛林圣诞的共享餐",
      "g26-arbre5": "大人小孩，齐聚一堂",
      "g26-arbre6": "一顿饭，一个村庄，同一个笑容",
      "g26-arbre7": "整个马库亚村齐聚共餐",
      "g26-marche1": "戴着圣诞帽参加大游行",
      "g26-marche2": "一起唱圣诞歌",
      "g26-marche3": "马库亚的孩子们欢庆圣诞",
      "g26-marche4": "鼓掌的双手，欢乐的心",
      sourires: "圣诞笑容", remise: "分发礼物", projection: "户外教育放映",
      joie: "村庄里的欢乐", ouverture: "打开礼物", cinema: "月光下的电影",
      emerveillement: "银幕前的惊喜", crepuscule: "黄昏放映"
    },
    galleryOpen: "放大照片",
    galleryClose: "关闭",
    galleryPrev: "上一张",
    galleryNext: "下一张",
    galleryCards: ["筹备工作", "捐赠", "儿童活动", "社区共享", "活动瞬间", "月光下的教育电影放映"],
    galleryNote: "儿童照片和视频必须尊重其尊严和隐私，并在必要时仅在获得适当授权后发布。",
    impactEyebrow: "影响",
    impactTitle: "我们的影响",
    impactStats: [
      { label: "受助儿童", key: "children" },
      { label: "覆盖家庭", key: "families" },
      { label: "分发礼物", key: "gifts" },
      { label: "提供学习包", key: "kits" },
      { label: "共享餐食", key: "meals" },
      { label: "参与志愿者", key: "volunteers" },
      { label: "覆盖村庄", key: "villages" }
    ],
    futureEyebrow: "展望",
    futureTitle: "展望未来",
    futureParagraphs: [
      "丛林圣诞计划旨在成为年度公益活动。",
      "未来，该倡议可能扩展到更多村庄和儿童，并吸纳更多合作伙伴参与。",
      "未来活动可能包括教育、学校、健康、卫生和环境倡议。"
    ],
    valuesEyebrow: "价值观",
    valuesTitle: "我们的价值观",
    values: [
      { title: "团结", text: "支持人们与社区。", icon: "solidarity" },
      { title: "分享", text: "创造慷慨与团结的时刻。", icon: "sharing" },
      { title: "贴近", text: "靠近农村社区及其需求。", icon: "proximity" },
      { title: "尊严", text: "尊重每位受益人，尤其是儿童。", icon: "dignity" },
      { title: "承诺", text: "共同努力，创造有意义且持久的影响。", icon: "commitment" }
    ],
    contactEyebrow: "联系我们",
    contactTitle: "联系我们",
    phone: "电话：+228 90 74 84 65",
    location: "地点：Agoè-Nyivé – 多哥",
    cta: "联系 OPTINET",
    impactIntro: "丛林圣诞2026 将为儿童和家庭带来的具体帮助。",
    impactPending: "成果即将公布",
    impactNote: "实际数据将在 2026 年 12 月 24–25 日活动结束后在此公布。",
    futureIntro: "丛林圣诞被设计为一年一度的活动，并将逐届发展。",
    futureSteps: [
      { tag: "2026", title: "首届活动", text: "与当地合作伙伴一起，在多哥乡村举办一天的庆祝与分享活动。" },
      { tag: "未来各届", title: "更多村庄", text: "将活动扩展到更多村庄和儿童，并吸纳新的合作伙伴。" },
      { tag: "全年", title: "圣诞之外", text: "开展教育、学校、健康、卫生和环境方面的行动。" }
    ],
    contactIntro: "有问题、想提供帮助或合作？我们的团队会回复您。",
    contactPhoneLabel: "电话 / WhatsApp",
    contactEmailLabel: "电子邮件",
    contactLocationLabel: "地址",
    contactLocationValue: "Agoè-Nyivé – 多哥",
    contactCall: "致电",
    contactWhatsapp: "WhatsApp 留言",
    contactWhatsappMessage: "Bonjour OPTINET, je vous contacte au sujet de Noël en brousse 2026.",
    contactForm: "联系表单",
    shareEyebrow: "分享",
    shareTitle: "分享项目",
    shareText: "一起，让每个村庄都充满笑声！",
    shareButton: "分享项目",
    shareCopied: "项目链接已复制。",
    shareError: "无法分享项目链接。",
    shareWhatsapp: "通过 WhatsApp 分享",
    whatsappMessage: "🎄 丛林圣诞2026 — OPTINET 为多哥乡村的孩子们送去礼物、共享餐食和学习用品。了解并分享这个项目：",
    youtubeEyebrow: "YouTube",
    youtubeTitle: "通过视频关注项目",
    youtubeText: "丛林圣诞2026 的筹备、幕后和精彩瞬间：订阅 OPTINET 的 YouTube 频道。",
    youtubeButton: "访问 YouTube 频道",
    youtubeVideoTitle: "丛林圣诞2026 视频",
    projectName: "丛林圣诞2026"
  }
};

export default function ChristmasInTheBushPage() {
  const { language } = useLanguage();
  const content = christmasContent[language] || christmasContent.fr;
  const flyerSlides = language === "fr"
    ? [christmasFlyerFr, christmasFlyerEn]
    : [christmasFlyerEn, christmasFlyerFr];
  const heroBackgrounds = CHRISTMAS_BACKGROUND_IMAGES;
  const [activeFlyerIndex, setActiveFlyerIndex] = useState(0);
  const [activeBackgroundIndex, setActiveBackgroundIndex] = useState(0);
  const [shareStatus, setShareStatus] = useState("");
  const [youtubeVideos, setYoutubeVideos] = useState([]);

  useEffect(() => {
    if (!YOUTUBE_PLAYLIST_ID) return undefined;
    let annule = false;
    fetch(`${SITE_API_URL}/api/youtube/playlist/${YOUTUBE_PLAYLIST_ID}/`)
      .then((r) => (r.ok ? r.json() : { videos: [] }))
      .then((data) => { if (!annule) setYoutubeVideos(Array.isArray(data.videos) ? data.videos.slice(0, 4) : []); })
      .catch(() => {});
    return () => { annule = true; };
  }, []);
  // Photos de la campagne : publications du Journal dans la catégorie « Noël en brousse »
  const [campaignPhotos, setCampaignPhotos] = useState([]);
  const [lightboxIndex, setLightboxIndex] = useState(null);
  useEffect(() => {
    let cancelled = false;
    getActualites("noel")
      .then((res) => {
        const items = Array.isArray(res.data) ? res.data : (res.data && res.data.results) || [];
        const photos = items.filter((item) => item.est_publie !== false && item.image_principale);
        if (!cancelled) setCampaignPhotos(photos);
      })
      .catch(() => {});
    return () => { cancelled = true; };
  }, []);
  const [copiedAlias, setCopiedAlias] = useState("");
  const handleCopyAlias = async (account) => {
    try {
      await navigator.clipboard.writeText(account.alias);
      setCopiedAlias(account.id);
      window.setTimeout(() => setCopiedAlias(""), 2500);
    } catch {
      setCopiedAlias("");
    }
  };
  // Don Mobile Money en ligne (PayGate Global) : le donateur saisit lui-même le montant
  const [momoAmountInput, setMomoAmountInput] = useState("");
  const [momoName, setMomoName] = useState("");
  const [momoSending, setMomoSending] = useState(false);
  const [momoError, setMomoError] = useState("");
  const [donReturn, setDonReturn] = useState(null);
  const [donateDialog, setDonateDialog] = useState(null); // "momo" | "alias" | null
  // L'option PayGate n'apparaît que si le serveur la déclare active (compte marchand activé)
  const [paygateActive, setPaygateActive] = useState(false);
  useEffect(() => {
    let cancelled = false;
    getPaygateConfig()
      .then(({ data }) => { if (!cancelled) setPaygateActive(Boolean(data?.actif)); })
      .catch(() => {});
    return () => { cancelled = true; };
  }, []);
  const donateOptionCount = (paygateActive ? 1 : 0) + (PAYMENT_ALIASES.length > 0 ? 1 : 0) + 1;
  const momoAmount = Number(momoAmountInput) || 0;
  const formatAmount = (amount) => Number(amount).toLocaleString(language === "fr" ? "fr-FR" : "en-US");
  const handleMomoSubmit = async (event) => {
    event.preventDefault();
    if (!momoAmount || momoAmount < PAYGATE_MIN || momoAmount > PAYGATE_MAX) {
      setMomoError(content.momoAmountError);
      return;
    }
    setMomoError("");
    setMomoSending(true);
    try {
      const { data } = await createDonPaygate({
        montant: momoAmount,
        nom: momoName.trim(),
        url_retour: window.location.origin + window.location.pathname,
      });
      window.location.assign(data.url_paiement);
    } catch (error) {
      setMomoSending(false);
      setMomoError(error?.response?.status === 400 ? content.momoAmountError : content.momoError);
    }
  };

  // Retour de PayGate (?don=…) : on affiche le statut et on le revérifie tant qu'il est en attente
  useEffect(() => {
    const identifiant = new URLSearchParams(window.location.search).get("don");
    if (!identifiant) return undefined;
    let cancelled = false;
    let timer;
    let attempts = 0;
    const check = () => {
      getDonPaygate(identifiant)
        .then(({ data }) => {
          if (cancelled) return;
          setDonReturn(data);
          attempts += 1;
          if (data.statut === "en_attente" && attempts < 12) timer = window.setTimeout(check, 5000);
        })
        .catch(() => {
          if (!cancelled) setDonReturn({ statut: "inconnu" });
        });
    };
    check();
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, []);
  const hasDonReturn = donReturn !== null;
  useEffect(() => {
    if (hasDonReturn) document.getElementById("don-retour")?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, [hasDonReturn]);
  const donReturnMessage = !donReturn ? "" : {
    paye: content.momoReturnPaid.replace("{amount}", formatAmount(donReturn.montant)),
    en_attente: content.momoReturnPending,
    expire: content.momoReturnFailed,
    annule: content.momoReturnFailed,
  }[donReturn.statut] || content.momoReturnUnknown;

  const activeFlyer = flyerSlides[activeFlyerIndex];
  const seasonalTextStyles = [
    { title: "#fffaf0", accent: "#f7d78c", panel: "rgba(22, 18, 15, 0.38)" },
    { title: "#fffdf9", accent: "#f9d68e", panel: "rgba(18, 26, 21, 0.42)" },
    { title: "#fff9f0", accent: "#ffdf9c", panel: "rgba(23, 12, 16, 0.44)" },
    { title: "#fefaf5", accent: "#ffd97f", panel: "rgba(24, 12, 12, 0.45)" },
    { title: "#fff6eb", accent: "#f7d98d", panel: "rgba(13, 27, 22, 0.42)" }
  ];
  const activeTextStyle = seasonalTextStyles[activeBackgroundIndex] || seasonalTextStyles[0];

  const handleShare = async () => {
    const shareData = {
      title: content.projectName,
      text: content.shareText,
      url: window.location.href,
    };

    try {
      if (navigator.share) {
        await navigator.share(shareData);
        return;
      }

      await navigator.clipboard.writeText(shareData.url);
      setShareStatus(content.shareCopied);
    } catch (error) {
      if (error.name !== "AbortError") setShareStatus(content.shareError);
    }
  };

  // Galerie : d'abord les photos publiées dans le Journal (catégorie Noël en brousse), puis les photos fournies
  const galleryItems = [
    ...campaignPhotos.map((photo) => ({ id: `journal-${photo.id}`, src: photo.image_principale, caption: photo.titre, link: `/journal/${photo.id}` })),
    ...GALLERY_PHOTOS.map((photo) => ({ id: photo.id, src: photo.src, caption: content.galleryCaptions[photo.id] })),
  ];

  useEffect(() => {
    if (lightboxIndex === null) return undefined;
    const onKey = (event) => {
      if (event.key === "Escape") setLightboxIndex(null);
      if (event.key === "ArrowRight") setLightboxIndex((i) => (i + 1) % galleryItems.length);
      if (event.key === "ArrowLeft") setLightboxIndex((i) => (i - 1 + galleryItems.length) % galleryItems.length);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightboxIndex, galleryItems.length]);

  const whatsappShareUrl = `https://wa.me/?text=${encodeURIComponent(
    `${content.whatsappMessage} ${typeof window !== "undefined" ? window.location.origin + window.location.pathname : ""}`
  )}`;

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;

    const intervalId = window.setInterval(() => {
      setActiveFlyerIndex((currentIndex) => (currentIndex + 1) % flyerSlides.length);
    }, 6000);

    return () => window.clearInterval(intervalId);
  }, [language, flyerSlides.length]);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;

    const intervalId = window.setInterval(() => {
      setActiveBackgroundIndex((currentIndex) => (currentIndex + 1) % heroBackgrounds.length);
    }, 7000);

    return () => window.clearInterval(intervalId);
  }, [heroBackgrounds.length]);

  useEffect(() => {
    document.title = `${content.title} | OPTINET`;

    const setMeta = (name, contentText, attr = "name") => {
      let tag = document.querySelector(`meta[${attr}="${name}"]`);
      if (!tag) {
        tag = document.createElement("meta");
        tag.setAttribute(attr, name);
        document.head.appendChild(tag);
      }
      tag.setAttribute("content", contentText);
    };

    setMeta("description", content.metaDescription);
    setMeta("og:title", `${content.title} | OPTINET`, "property");
    setMeta("og:description", content.metaOgDescription, "property");
    setMeta("og:type", "website", "property");
    const pageUrl = window.location.origin + window.location.pathname;
    const imageUrl = window.location.origin + SHARE_IMAGE_PATH;
    setMeta("og:url", pageUrl, "property");
    setMeta("og:image", imageUrl, "property");
    setMeta("og:image:width", "1200", "property");
    setMeta("og:image:height", "630", "property");
    setMeta("twitter:card", "summary_large_image");
    setMeta("twitter:title", `${content.title} | OPTINET`);
    setMeta("twitter:description", content.metaOgDescription);
    setMeta("twitter:image", imageUrl);
  }, [content]);

  return (
    <div className="christmas-page">
      <section className="christmas-hero" aria-label="Arrière-plan Noël défilant">
        <div className="christmas-hero__slides" aria-hidden="true">
          {heroBackgrounds.map((background, index) => (
            <div
              key={background}
              className={`christmas-hero__slide ${index === activeBackgroundIndex ? "is-active" : ""}`}
              style={{ backgroundImage: `url(${background})` }}
            />
          ))}
        </div>
        <div className="christmas-hero__overlay" />
        <div className="christmas-hero__layout container">
          <div
            className="christmas-hero__content"
            style={{ background: activeTextStyle.panel, border: `1px solid ${activeTextStyle.accent}33` }}
          >
            <div className="christmas-hero__badge">{content.badge}</div>
            <h1 style={{ color: activeTextStyle.title }}>
              <span className="christmas-hero__title-main">{content.title.replace(/\s*2026$/, "")}</span>
              <span className="christmas-hero__year">{"\u00a0"}2026</span>
            </h1>
            <h2 style={{ color: activeTextStyle.accent }}>{content.slogan}</h2>
            <p style={{ color: activeTextStyle.title }}>{content.description}</p>
            <div className="christmas-hero__actions">
              <a className="btn btn-primary" href="#support-donation">
                {content.donate}
              </a>
              <a className="btn btn-secondary" href="#about-project">
                {content.learn}
              </a>
            </div>
            <div className="christmas-hero__note">{content.note}</div>
          </div>
          <div
            className="christmas-hero__visual"
            role="region"
            aria-roledescription="carousel"
            aria-label={content.projectName}
          >
            <img key={activeFlyer} src={activeFlyer} alt={content.flyerAlt} />
            <div className="christmas-flyer-controls">
              <button
                type="button"
                aria-label={content.previousSlide}
                onClick={() => setActiveFlyerIndex((activeFlyerIndex + flyerSlides.length - 1) % flyerSlides.length)}
              >
                ‹
              </button>
              <div className="christmas-flyer-dots">
                {flyerSlides.map((flyer, index) => (
                  <button
                    key={flyer}
                    type="button"
                    aria-label={`${content.slideLabel} ${index + 1}`}
                    aria-pressed={activeFlyerIndex === index}
                    onClick={() => setActiveFlyerIndex(index)}
                  />
                ))}
              </div>
              <button
                type="button"
                aria-label={content.nextSlide}
                onClick={() => setActiveFlyerIndex((activeFlyerIndex + 1) % flyerSlides.length)}
              >
                ›
              </button>
            </div>
          </div>
        </div>
      </section>

      <main className="container christmas-main">
        <section className="campaign-facts" aria-label={content.infoTitle}>
          {content.infoItems.map(({ label, value }) => (
            <div className="campaign-facts__item" key={label}>
              <span>{label}</span>
              <strong>{value}</strong>
            </div>
          ))}
        </section>

        <section id="merci" className="christmas-section christmas-thanks">
          <div className="section-heading">
            <span className="eyebrow">{content.thanksEyebrow}</span>
            <h3>{content.thanksTitle}</h3>
          </div>
          <p className="section-intro">{content.thanksIntro}</p>
          <div className="christmas-thanks__track">
            {THANKS_VISUALS.map((visual) => (
              <figure key={visual.id} className="christmas-thanks__card">
                <img src={visual.src} alt={content.thanksAlt} loading="lazy" width="1080" height="1350" />
              </figure>
            ))}
          </div>
        </section>

        <section id="about-project" className="christmas-section">
          <div className="section-heading">
            <span className="eyebrow">{content.aboutEyebrow}</span>
            <h3>{content.aboutTitle}</h3>
          </div>
          <div className="christmas-copy">
            {content.aboutParagraphs.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
        </section>

        <section className="christmas-section">
          <div className="section-heading">
            <span className="eyebrow">{content.objectiveEyebrow}</span>
            <h3>{content.objectiveTitle}</h3>
          </div>
          <ul className="christmas-list">
            {content.objectiveList.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>

        <section className="christmas-section">
          <div className="section-heading">
            <span className="eyebrow">{content.supportEyebrow}</span>
            <h3>{content.supportTitle}</h3>
          </div>
          <div className="card-grid beneficiary-grid">
            {content.beneficiaries.map(({ title, text, icon }) => (
              <div key={title} className="info-card">
                {icon ? <div className="info-card__icon" aria-hidden="true">{icon}</div> : null}
                <h4>{title}</h4>
                <p>{text}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="christmas-section">
          <div className="section-heading">
            <span className="eyebrow">{content.activitiesEyebrow}</span>
            <h3>{content.activitiesTitle}</h3>
          </div>
          <div className="activity-list">
            {content.activities.map(({ number, title, icon, description }) => (
              <div key={number} className="activity-card">
                <div className="activity-card__number">{number}</div>
                <div className="activity-card__content">
                  <div className="activity-card__title-row">
                    {icon ? <span className="activity-card__icon" aria-hidden="true">{icon}</span> : null}
                    <h4>{title}</h4>
                  </div>
                  <p>{description}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="christmas-section help-section">
          <div className="section-heading">
            <span className="eyebrow">{content.actionEyebrow}</span>
            <h3>{content.actionTitle}</h3>
          </div>
          <div className="help-action-grid">
            <article className="help-action-card">
              <span className="help-action-card__number">01</span>
              <h4>{content.donationAmountTitle}</h4>
              <p>{content.donationText}</p>
              <a className="help-action-card__link" href="#support-donation">
                {content.donate}
              </a>
            </article>

            <article className="help-action-card">
              <span className="help-action-card__number">02</span>
              <h4>{content.volunteerTitle}</h4>
              <p>{content.volunteerText}</p>
              <ul className="help-option-list">
                {content.helpOptions.map((option) => <li key={option}>{option}</li>)}
              </ul>
              <Link className="help-action-card__link" to="/contact">
                {content.volunteerButton}
              </Link>
            </article>

            <article className="help-action-card">
              <span className="help-action-card__number">03</span>
              <h4>{content.shareTitle}</h4>
              <p>{content.shareText}</p>
              <div className="share-actions">
                <a
                  className="help-action-card__link share-whatsapp"
                  href={whatsappShareUrl}
                  target="_blank"
                  rel="noreferrer"
                >
                  {content.shareWhatsapp}
                </a>
                <button className="help-action-card__link" type="button" onClick={handleShare}>
                  {content.shareButton}
                </button>
              </div>
              <span className="share-status" role="status" aria-live="polite">{shareStatus}</span>
            </article>
          </div>
        </section>

        <section id="project-youtube" className="christmas-section christmas-youtube">
          <div className="section-heading">
            <span className="eyebrow">{content.youtubeEyebrow}</span>
            <h3>{content.youtubeTitle}</h3>
          </div>
          {youtubeVideos.length ? (
            <div className="christmas-youtube__grid">
              {youtubeVideos.map((v) => (
                <a key={v.id} className="christmas-youtube__card" href={v.url} target="_blank" rel="noreferrer">
                  <span className="christmas-youtube__thumb">
                    <img src={v.miniature} alt="" loading="lazy" />
                    <span className="christmas-youtube__play" aria-hidden="true">
                      <svg viewBox="0 0 24 24" width="26" height="26"><path fill="currentColor" d="M8 5v14l11-7z"/></svg>
                    </span>
                  </span>
                  <span className="christmas-youtube__title">{v.titre}</span>
                </a>
              ))}
            </div>
          ) : YOUTUBE_VIDEO_ID ? (
            <div className="christmas-youtube__video">
              <iframe
                src={`https://www.youtube-nocookie.com/embed/${YOUTUBE_VIDEO_ID}`}
                title={content.youtubeVideoTitle}
                loading="lazy"
                allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
              />
            </div>
          ) : null}
          <div className="christmas-youtube__cta">
            <p>{content.youtubeText}</p>
            <a className="btn christmas-youtube__button" href={YOUTUBE_PLAYLIST_ID ? YOUTUBE_PLAYLIST_URL : YOUTUBE_CHANNEL_URL} target="_blank" rel="noreferrer">
              <svg viewBox="0 0 24 24" aria-hidden="true" width="22" height="22"><path fill="currentColor" d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/></svg>
              {content.youtubeButton}
            </a>
          </div>
        </section>

        <section id="support-donation" className="christmas-section christmas-donate">
          <div className="section-heading">
            <span className="eyebrow">{content.donationEyebrow}</span>
            <h3>{content.donationTitle}</h3>
          </div>
          {donReturnMessage ? (
            <p id="don-retour" className={`momo-return momo-return--${donReturn.statut}`} role="status" aria-live="polite">
              {donReturnMessage}
            </p>
          ) : null}
          <p className="donate-options__intro">{content.donationText}</p>
          <div className="donate-options" aria-label={content.donationOptionsLabel}
            style={{ "--donate-cols": donateOptionCount }}>
            {paygateActive ? (
              <article className="donate-option">
                <div className="donate-option__brands">
                  {PAYGATE_OPERATORS.map((operator) => (
                    <span key={operator.name} style={{ "--momo-color": operator.color }}>{operator.name}</span>
                  ))}
                </div>
                <h4>{content.optionMomoTitle}</h4>
                <p>{content.optionMomoText}</p>
                <button type="button" className="btn btn-primary donate-option__button" aria-haspopup="dialog"
                  onClick={() => setDonateDialog("momo")}>
                  {content.momoPayButtonEmpty}
                </button>
              </article>
            ) : null}
            {PAYMENT_ALIASES.length > 0 ? (
              <article className="donate-option">
                <div className="donate-option__brands">
                  {PAYMENT_ALIASES.map((account) => (
                    <span key={account.id} style={{ "--momo-color": account.color }}>{account.name}</span>
                  ))}
                </div>
                <h4>{content.optionAliasTitle}</h4>
                <p>{content.optionAliasText}</p>
                <button type="button" className="btn btn-primary donate-option__button" aria-haspopup="dialog"
                  onClick={() => setDonateDialog("alias")}>
                  {content.optionAliasButton}
                </button>
              </article>
            ) : null}
            <article className="donate-option">
              <div className="donate-option__brands">
                <span style={{ "--momo-color": "#003087" }}>PayPal</span>
              </div>
              <h4>{content.optionPaypalTitle}</h4>
              <p>{content.optionPaypalText}</p>
              <a className="btn btn-primary donate-option__button" href={PAYPAL_DONATION_URL} target="_blank" rel="noreferrer">
                {content.optionPaypalButton}
              </a>
            </article>
          </div>

          <DonationDialog id="don-momo" open={donateDialog === "momo"} title={content.momoPayTitle}
            closeLabel={content.galleryClose} onClose={() => setDonateDialog(null)}>
            <form className="momo-pay" onSubmit={handleMomoSubmit} noValidate>
              <p>{content.momoPayText}</p>
              <div className="momo-pay__fields">
                <label>
                  <span>{content.momoAmountLabel}</span>
                  <input
                    type="text"
                    inputMode="numeric"
                    placeholder={content.momoAmountPlaceholder}
                    value={momoAmountInput}
                    onChange={(event) => { setMomoAmountInput(event.target.value.replace(/\D/g, "").slice(0, 7)); setMomoError(""); }}
                  />
                </label>
                <label>
                  <span>{content.momoNameLabel}</span>
                  <input type="text" maxLength={150} autoComplete="name" value={momoName}
                    onChange={(event) => setMomoName(event.target.value)} />
                </label>
              </div>
              <button type="submit" className="btn btn-primary momo-pay__submit" disabled={momoSending}>
                {momoSending
                  ? content.momoSending
                  : momoAmount > 0 ? content.momoPayButton.replace("{amount}", formatAmount(momoAmount)) : content.momoPayButtonEmpty}
              </button>
              {momoError ? <p className="momo-pay__error" role="alert">{momoError}</p> : null}
              <p className="momo-pay__note">{content.momoRedirectNote}</p>
            </form>
          </DonationDialog>

          <DonationDialog id="don-alias" wide open={donateDialog === "alias"} title={content.mobileMoneyTitle}
            closeLabel={content.galleryClose} onClose={() => setDonateDialog(null)}>
            <div className="mobile-money">
              <p>{content.mobileMoneyText}</p>
              <div className="mobile-money__grid">
                {PAYMENT_ALIASES.map((account) => (
                  <div key={account.id} className="mobile-money__card" style={{ "--momo-color": account.color }}>
                    <span className="mobile-money__name">
                      {account.name} {account.note ? <small>{account.note}</small> : null}
                    </span>
                    <img
                      className="mobile-money__qr"
                      src={account.qr}
                      alt={`${content.mobileMoneyQrAlt} ${account.name}`}
                      width="360"
                      height="360"
                      loading="lazy"
                    />
                    <span className="mobile-money__label">{content.mobileMoneyAlias}</span>
                    <strong className={`mobile-money__alias${account.display ? "" : " mobile-money__alias--long"}`}>
                      {account.display || account.alias}
                    </strong>
                    <button type="button" className="mobile-money__copy" onClick={() => handleCopyAlias(account)}>
                      {copiedAlias === account.id ? content.mobileMoneyCopied : content.mobileMoneyCopy}
                    </button>
                  </div>
                ))}
              </div>
              <p className="mobile-money__holder">
                {content.mobileMoneyHolder} : <strong>{ALIAS_HOLDER}</strong>
              </p>
              <p className="mobile-money__note">{content.mobileMoneyPispi}</p>
              <p className="mobile-money__note">{content.mobileMoneyReason}</p>
              <a
                className="mobile-money__confirm"
                href={`https://wa.me/${MOBILE_MONEY_CONFIRM_WHATSAPP}?text=${encodeURIComponent(content.mobileMoneyConfirmMessage)}`}
                target="_blank"
                rel="noreferrer"
              >
                {content.mobileMoneyConfirm}
              </a>
            </div>
          </DonationDialog>

          <p className="donation-western-union">
            <strong>{content.westernUnion}</strong> {content.westernUnionText}
          </p>
        </section>

        <section className="christmas-section">
          <div className="section-heading">
            <span className="eyebrow">{content.impactMessageEyebrow}</span>
            <h3>{content.impactMessageTitle}</h3>
          </div>
          <div className="christmas-copy">
            {content.impactMessageParagraphs.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
        </section>

        <section className="christmas-section project-info">
          <div className="section-heading">
            <span className="eyebrow">{content.infoEyebrow}</span>
            <h3>{content.infoTitle}</h3>
          </div>
          <div className="project-info__grid">
            {content.infoItems.map(({ label, value }) => (
              <div key={label} className="project-info__item">
                <span>{label}</span>
                <strong>{value}</strong>
              </div>
            ))}
          </div>
          <p className="project-info__note">{content.infoNote}</p>
        </section>

        <section id="project-partners" className="christmas-section christmas-partners">
          <div className="section-heading">
            <span className="eyebrow">{content.partnersEyebrow}</span>
            <h3>{content.partnersTitle}</h3>
          </div>
          <p className="christmas-partners__intro">{content.partnersText}</p>
          <div className="christmas-partners__grid">
            {PARTNERS.map((partner) => (
              <figure key={partner.id} className="partner-card">
                <img src={partner.logo} alt={partner.name} loading="lazy" />
                <figcaption>
                  <strong>{partner.name}</strong>
                  <span>{content.partnerRoles[partner.id]}</span>
                </figcaption>
              </figure>
            ))}
          </div>
          <div className="christmas-partners__cta">
            <p>{content.partnersCtaText}</p>
            <Link to="/contact" className="btn btn-secondary">{content.partnersCta}</Link>
          </div>
        </section>

        <section className="christmas-section">
          <div className="section-heading">
            <span className="eyebrow">{content.galleryEyebrow}</span>
            <h3>{content.galleryTitle}</h3>
          </div>
          <p className="section-intro">{content.galleryIntro}</p>
          <div className="photo-gallery">
            {galleryItems.map((item, index) => (
              <button
                key={item.id}
                type="button"
                className={`photo-gallery__item${index === 0 ? " photo-gallery__item--wide" : ""}`}
                style={index > 0 && index === galleryItems.length - 1 ? { "--span": 1 + ((4 - ((galleryItems.length + 3) % 4)) % 4) } : undefined}
                onClick={() => setLightboxIndex(index)}
                aria-label={`${content.galleryOpen} : ${item.caption}`}
              >
                <img src={item.src} alt={item.caption} loading="lazy" />
                <span className="photo-gallery__caption">{item.caption}</span>
              </button>
            ))}
          </div>
          {lightboxIndex !== null && galleryItems[lightboxIndex] ? (
            <div className="lightbox" role="dialog" aria-modal="true" aria-label={galleryItems[lightboxIndex].caption}
              onClick={() => setLightboxIndex(null)}>
              <figure className="lightbox__figure" onClick={(event) => event.stopPropagation()}>
                <img src={galleryItems[lightboxIndex].src} alt={galleryItems[lightboxIndex].caption} />
                <figcaption>
                  {galleryItems[lightboxIndex].caption}
                  {galleryItems[lightboxIndex].link ? (
                    <Link to={galleryItems[lightboxIndex].link} onClick={() => setLightboxIndex(null)}> →</Link>
                  ) : null}
                  <span className="lightbox__count">{lightboxIndex + 1} / {galleryItems.length}</span>
                </figcaption>
                <button type="button" className="lightbox__btn lightbox__close" onClick={() => setLightboxIndex(null)} aria-label={content.galleryClose}>×</button>
                <button type="button" className="lightbox__btn lightbox__prev" aria-label={content.galleryPrev}
                  onClick={() => setLightboxIndex((lightboxIndex - 1 + galleryItems.length) % galleryItems.length)}>‹</button>
                <button type="button" className="lightbox__btn lightbox__next" aria-label={content.galleryNext}
                  onClick={() => setLightboxIndex((lightboxIndex + 1) % galleryItems.length)}>›</button>
              </figure>
            </div>
          ) : null}
          <p className="gallery-note">{content.galleryNote}</p>
        </section>

        <section id="project-impact" className="christmas-section christmas-impact">
          <div className="section-heading">
            <span className="eyebrow">{content.impactEyebrow}</span>
            <h3>{content.impactTitle}</h3>
          </div>
          <p className="section-intro">{content.impactIntro}</p>
          <div className="impact-tiles">
            {content.impactStats.map(({ key, label }) => {
              const result = IMPACT_RESULTS[key];
              const hasResult = result !== null && result !== undefined && result !== "";
              return (
                <div key={key} className={`impact-tile${hasResult ? " impact-tile--done" : ""}`}>
                  <span className="impact-tile__icon"><LineIcon name={key} /></span>
                  <strong className="impact-tile__value">
                    {hasResult ? Number(result).toLocaleString(language === "fr" ? "fr-FR" : "en-US") : content.impactPending}
                  </strong>
                  <span className="impact-tile__label">{label}</span>
                </div>
              );
            })}
          </div>
          <p className="impact-note">{content.impactNote}</p>
        </section>

        <section id="project-future" className="christmas-section christmas-future">
          <div className="section-heading">
            <span className="eyebrow">{content.futureEyebrow}</span>
            <h3>{content.futureTitle}</h3>
          </div>
          <p className="section-intro">{content.futureIntro}</p>
          <ol className="future-steps">
            {content.futureSteps.map(({ tag, title, text }, index) => (
              <li key={title} className="future-step">
                <span className="future-step__number">{index + 1}</span>
                <div>
                  <span className="future-step__tag">{tag}</span>
                  <h4>{title}</h4>
                  <p>{text}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section id="project-values" className="christmas-section christmas-values">
          <div className="section-heading">
            <span className="eyebrow">{content.valuesEyebrow}</span>
            <h3>{content.valuesTitle}</h3>
          </div>
          <div className="values-row">
            {content.values.map(({ title, text, icon }) => (
              <div key={title} className="value-tile">
                <span className="value-tile__icon"><LineIcon name={icon} size={26} /></span>
                <h4>{title}</h4>
                <p>{text}</p>
              </div>
            ))}
          </div>
        </section>

        <section id="project-contact" className="christmas-section christmas-contact">
          <div className="section-heading">
            <span className="eyebrow">{content.contactEyebrow}</span>
            <h3>{content.contactTitle}</h3>
          </div>
          <div className="contact-panel">
            <div className="contact-panel__info">
              <h4>OPTINET SARL-U</h4>
              <p className="contact-panel__intro">{content.contactIntro}</p>
              <ul className="contact-panel__list">
                <li>
                  <span className="contact-panel__icon"><LineIcon name="phone" size={20} /></span>
                  <div><small>{content.contactPhoneLabel}</small><a href={`tel:${CONTACT_PHONE}`}>{CONTACT_PHONE_DISPLAY}</a></div>
                </li>
                <li>
                  <span className="contact-panel__icon"><LineIcon name="mail" size={20} /></span>
                  <div><small>{content.contactEmailLabel}</small><a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a></div>
                </li>
                <li>
                  <span className="contact-panel__icon"><LineIcon name="pin" size={20} /></span>
                  <div><small>{content.contactLocationLabel}</small><span>{content.contactLocationValue}</span></div>
                </li>
              </ul>
            </div>
            <div className="contact-panel__actions">
              <a className="contact-action contact-action--whatsapp" target="_blank" rel="noreferrer"
                href={`https://wa.me/${CONTACT_PHONE.replace("+", "")}?text=${encodeURIComponent(content.contactWhatsappMessage)}`}>
                {content.contactWhatsapp}
              </a>
              <a className="contact-action contact-action--call" href={`tel:${CONTACT_PHONE}`}>{content.contactCall}</a>
              <Link className="contact-action contact-action--form" to="/contact">{content.contactForm}</Link>
            </div>
          </div>
        </section>

      </main>
    </div>
  );
}
