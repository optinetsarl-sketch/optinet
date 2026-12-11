import { useEffect } from "react";
import { useLanguage } from "../../context/LanguageContext";
import "./sgp-pharma.css";

// Coordonnées OPTINET (mêmes valeurs que sur le reste du site)
const CONTACT_PHONE = "+22890748465";
const CONTACT_PHONE_DISPLAY = "+228 90 74 84 65";
const CONTACT_EMAIL = "optinetsarl@gmail.com";
const WHATSAPP_URL = "https://wa.me/22890748465";

// Prix des packs, payés une seule fois (HT, TVA 18 % en sus) : à ajuster ici, ils alimentent
// toute la page. Un pack = licence définitive + matériel de caisse + mise en route + formation
// + première année de maintenance. Le prix du matériel n'est jamais affiché séparément.
const PLAN_PRICES = {
  pharmacie: { price: "650 000 F", ttc: "767 000 F" },
  centre: { price: "950 000 F", ttc: "1 121 000 F" },
  complet: { price: "1 400 000 F", ttc: "1 652 000 F" },
};
const OPTION_ASSURANCES = { price: "150 000 F", ttc: "177 000 F" };
// Contrat de maintenance, facultatif, à partir de la deuxième année (prix annuel : un mois offert)
const MAINTENANCE_PRICES = {
  essentiel: { month: "10 000 F", year: "110 000 F" },
  confort: { month: "20 000 F", year: "220 000 F" },
  premium: { month: "35 000 F", year: "385 000 F" },
};

// Textes de démonstration des écrans (données fictives)
const APP_NAV = ["Tableau de bord", "Caisse", "Produits", "Stock et lots", "Réception", "Commandes", "Fournisseurs", "Pertes", "Rapports"];
const KPIS = [
  { label: "CA DU JOUR", value: "148 500 FCFA", sub: "23 ventes", tone: "green" },
  { label: "VALEUR DU STOCK", value: "3 245 800 FCFA", sub: "41 260 unités", tone: "plain" },
  { label: "À ÉCOULER, MOINS DE 6 MOIS", value: "14 lots", sub: "à surveiller", tone: "orange" },
  { label: "LOTS PÉRIMÉS", value: "1 lot", sub: "bloqué à la vente", tone: "red" },
];
const BARS = [["L", 46], ["M", 62], ["M", 54], ["J", 74], ["V", 58], ["S", 92], ["D", 70]];
const ALERTS = [
  ["Paracétamol 500 mg", "Périmé", "red"],
  ["Amoxicilline 500 mg", "Dans 3 mois", "orange"],
  ["Cotrimoxazole 480 mg", "Dans 5 mois", "orange"],
];
const TILES = [
  ["Amoxicilline 500 mg", "Amoxicilline", "2 500 F", "120", true],
  ["Albendazole 400 mg", "Albendazole", "800 F", "86"],
  ["Acide folique 5 mg", "Acide folique", "500 F", "198"],
  ["Artésunate-Amodiaquine", "Antipaludique", "3 000 F", "64"],
  ["Amlodipine 5 mg", "Amlodipine", "1 800 F", "140"],
  ["Aspirine 500 mg", "Acide acétylsalicylique", "400 F", "52"],
];
const CART = [
  ["Amoxicilline 500 mg", "2", "5 000"],
  ["Albendazole 400 mg", "1", "800"],
  ["Acide folique 5 mg", "3", "1 500"],
];
const STOCK = [
  ["Paracétamol 500 mg", "P2406", "2026-10-31", "29", "Périmé", "red"],
  ["Amoxicilline 500 mg", "A2511", "2027-03-15", "80", "Dans 3 mois", "orange"],
  ["Cotrimoxazole 480 mg", "C2502", "2027-05-20", "120", "Dans 5 mois", "orange"],
  ["Albendazole 400 mg", "L2412", "2027-09-30", "86", "Dans 10 mois", "green"],
  ["Acide folique 5 mg", "F2603", "2028-01-31", "198", "Dans 14 mois", "green"],
  ["Amlodipine 5 mg", "M2609", "2028-06-30", "140", "Dans 19 mois", "green"],
];
const BARCODE = [2, 1, 3, 1, 1, 2, 1, 3, 2, 1, 1, 3, 1, 2, 2, 1, 3, 1, 1, 2, 3, 1, 2, 1, 1, 3, 1, 2];

const MODULE_ICONS = [
  "M3 4h2l2.4 10.2a1 1 0 001 .8h8.9a1 1 0 001-.8L20 8H6 M9 20a1 1 0 100-2 1 1 0 000 2z M17 20a1 1 0 100-2 1 1 0 000 2z",
  "M3 7l9-4 9 4v10l-9 4-9-4V7z M3 7l9 4 9-4 M12 11v10",
  "M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6l8-3z M9 12l2 2 4-4",
  "M9 4h6v3H9z M7 5H5v16h14V5h-2 M9 12h6 M9 16h4",
  "M4 7h16 M9 7V4h6v3 M6 7l1 13h10l1-13",
  "M3 12h4l2-5 4 10 2-5h6",
  "M9 3h6 M10 3v6L5 19a1 1 0 00.9 1.5h12.2A1 1 0 0019 19l-5-10V3",
  "M4 20h16 M7 20v-7 M12 20V6 M17 20v-10",
  "M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6l8-3z",
  "M4 21V7l8-4 8 4v14 M9 21v-6h6v6 M9 10h.01 M15 10h.01",
];

const COPY = {
  fr: {
    docTitle: "SGP-PHARMA | Logiciel de gestion de pharmacie | OPTINET",
    navCta: "Demander une démonstration",
    pill: "Conçu à Lomé pour les officines togolaises",
    h1: "Votre pharmacie sous contrôle, même quand Internet disparaît.",
    lead: "SGP-PHARMA rassemble caisse, stock par lots, commandes, actes médicaux et laboratoire, avec le tiers payant INAM et CNSS en préparation. Il travaille sur votre poste sans dépendre du réseau, puis envoie vos données vers votre espace Cloud dès que la connexion revient.",
    cta1: "Demander une démonstration",
    cta2: "Voir le logiciel",
    madeBy: "Développé par OPTINET SARLU, à Lomé.",
    soon: "Prochainement",
    promises: [
      ["INAM et CNSS à la caisse", "Part de l'assureur et ticket modérateur calculés pour vous. Module en préparation."],
      ["Il tourne sans Internet", "Caisse et stock restent disponibles. La synchronisation reprend d'elle-même au retour du réseau."],
      ["Le FEFO sans y penser", "À la vente, le lot qui périme le plus tôt est proposé en premier."],
      ["Une base par pharmacie", "Vos produits, vos clients et vos ventes ne se mélangent jamais avec ceux d'une autre officine."],
    ],
    insTitle: "INAM, CNSS, mutuelles : le tiers payant directement à la caisse",
    insLead: "Au Togo, l'assurance maladie universelle prend en charge 80 % du prix de référence des médicaments, le patient réglant les 20 % restants. SGP-PHARMA fait ce calcul à votre place, garde la trace de chaque dossier et vous montre ce que chaque organisme vous doit.",
    insItems: [
      "Choix de l'organisme à la vente : INAM, CNSS, mutuelle privée",
      "Taux de prise en charge réglables, 80 % par défaut",
      "Ordonnance exigée, attestation pour maladie chronique et entente préalable quand le produit le demande",
      "Part de l'assureur et ticket modérateur imprimés sur le ticket",
      "Créances par organisme et bordereau mensuel à envoyer",
      "Alertes sur les délivrances rapprochées, pour vous protéger des litiges et des suspensions",
    ],
    insCta: "Être prévenu de la sortie",
    insNote: "Écran de démonstration, données fictives.",
    audTitle: "À qui s'adresse SGP-PHARMA",
    audiences: [
      ["L'officine", "Vente au comptoir, ordonnances, ventes à crédit, tiers payant, stock par lots et commandes aux grossistes."],
      ["Le dépôt pharmaceutique", "Réception avec lot et péremption obligatoires, suivi des fournisseurs, enregistrement des pertes."],
      ["Le centre de santé", "Actes médicaux, analyses de laboratoire et dispensation de médicaments, au même endroit."],
    ],
    stepsTitle: "De la première visite à la première vente",
    steps: [
      ["On vous montre", "Une démonstration du logiciel, module par module, sur des données d'exemple."],
      ["On l'installe", "Un assistant crée votre pharmacie, son administrateur et le catalogue CAMEG de départ."],
      ["On forme votre équipe", "Caissiers, magasiniers et pharmaciens apprennent avec des guides de prise en main."],
      ["Vous vendez", "Le travail du jour commence, et vos données partent vers votre base Cloud en arrière-plan."],
    ],
    modTitle: "Chaque tâche de la journée a son écran",
    modLead: "Vendre, réceptionner une livraison, repérer un lot qui approche de sa date limite, facturer un acte, encaisser un assuré : les modules suivent le travail réel d'une pharmacie.",
    modules: [
      ["Caisse et pré-vente", "Recherche par nom, DCI ou code-barres, photo d'ordonnance, acompte et échéance pour les ventes à crédit. Le vendeur prépare, le caissier encaisse."],
      ["Stock et lots FEFO", "Une date de péremption par lot, un code couleur vert, orange ou rouge, et la possibilité de bloquer un lot en un clic."],
      ["Tiers payant INAM et CNSS", "Part assureur, ticket modérateur, créances par organisme et bordereaux. Module en préparation."],
      ["Commandes et réception", "Bons de commande aux fournisseurs, réception avec lot et date obligatoires, refus des produits déjà périmés."],
      ["Pertes", "Péremption, casse ou vol : chaque sortie est justifiée, enregistrée et retirée du stock."],
      ["Actes médicaux", "Un catalogue d'actes et de prestations avec leurs prix, facturés comme une vente."],
      ["Laboratoire", "Des analyses classées par catégorie, prêtes à facturer au patient."],
      ["Rapports", "Historique des ventes, produits qui sortent le plus, marges, et export CSV pour votre comptable."],
      ["Rôles et traçabilité", "Administrateur, pharmacien, caissier, magasinier, vendeur : chacun accède à ce qui le concerne, et les actions sensibles sont tracées."],
      ["Plusieurs pharmacies", "Un compte central crée et suit plusieurs officines, chacune avec sa base et ses utilisateurs."],
    ],
    imgTitle: "Le logiciel en images",
    imgLead: "Écrans de démonstration, avec des produits et des montants fictifs.",
    capCaisse: "Un panier prêt en quelques secondes, avec l'ordonnance au dossier.",
    capTicket: "Un ticket de 80 mm clair, avec le suivi du crédit client.",
    capStock: "Chaque lot a sa date : les plus proches de l'échéance passent en premier, les périmés sont bloqués.",
    offTitle: "Une coupure réseau ne doit jamais arrêter votre caisse.",
    offText: "SGP-PHARMA s'appuie sur une base installée dans votre pharmacie : on continue de vendre, de réceptionner et de contrôler le stock, réseau ou pas. Chaque opération attend son tour dans une file, puis part vers votre base Cloud au retour de la connexion, sans être enregistrée deux fois. Votre base reste la vôtre, isolée de toutes les autres.",
    offCta: "Discuter de votre situation",
    planTitle: "Choisir sa formule",
    planLead: "Trois packs payés une seule fois : le logiciel vous appartient, sans abonnement. Le matériel de caisse, l'installation, la formation et la première année de maintenance sont compris.",
    priceTail: "HT, payé une seule fois, soit",
    ttc: "TTC",
    packLabel: "Matériel compris",
    quote: "Recevoir un devis",
    plans: [
      { key: "pharmacie", name: "Pharmacie simple", for: "Officine", lead: "Le quotidien de la pharmacie :", items: ["Caisse, pré-vente, dettes et avoirs", "Stock par lots FEFO, commandes et réception", "Liste AMU des médicaments", "2 postes inclus"], pack: "1 imprimante ticket thermique 80 mm et 1 lecteur code-barres 2D" },
      { key: "centre", name: "Centre de santé", for: "USP, CMS, polyclinique avec dépôt de médicaments", lead: "La pharmacie, et en plus :", items: ["Actes et soins au barème AMU", "Laboratoire d'analyses", "Option Assurances incluse (dès sa sortie)", "3 postes inclus"], pack: "1 imprimante ticket thermique 80 mm et 1 lecteur code-barres 2D", featured: true },
      { key: "complet", name: "Complet", for: "Pharmacie + centre, ou plusieurs sites", lead: "Le centre de santé, et en plus :", items: ["Plusieurs pharmacies ou centres reliés", "Supervision depuis un compte central", "Barèmes pharmacie et centre de santé", "5 postes inclus"], pack: "2 imprimantes ticket thermiques 80 mm et 2 lecteurs code-barres 2D" },
    ],
    planNote: "TVA de 18 % en sus des prix HT. Postes ou caisses supplémentaires, déplacement hors de Lomé : nous établissons un devis adapté.",
    optName: "Option Assurances : INAM, CNSS et mutuelles",
    optText: "Le tiers payant à la caisse, le suivi des créances par organisme et les bordereaux mensuels.",
    optSetup: "Paramétrage des conventions compris.",
    optIncluded: "Incluse dans les formules Centre de santé et Complet. En option pour la Pharmacie simple.",
    mntTitle: "Après la première année : le contrat de maintenance",
    mntLead: "Le logiciel continue de fonctionner sans contrat. Le contrat garde vos sauvegardes Cloud actives, vos listes AMU à jour et une équipe à votre écoute. Il est facultatif et se discute selon vos besoins.",
    mntPerMonth: "par mois HT",
    mntPerYear: "ou par an HT, un mois offert",
    mntTiers: [
      { key: "essentiel", name: "Essentiel", items: ["Assistance par téléphone et WhatsApp", "Correctifs", "Sauvegarde Cloud surveillée", "Intervention à distance sous 72 h"] },
      { key: "confort", name: "Confort", items: ["Tout l'Essentiel", "Nouvelles versions et nouveaux modules", "Listes AMU et CAMEG mises à jour", "Intervention à distance sous 24 h", "Une visite sur site par an"], featured: true },
      { key: "premium", name: "Premium", items: ["Tout le Confort", "Assistance prioritaire", "Intervention à distance sous 4 h", "Deux visites par an, urgences sur site sous 48 h", "Formation des nouveaux employés"] },
    ],
    mntNote: "Sans contrat : intervention à la demande, sur devis.",
    includedTitle: "Dans tous les packs",
    included: [
      ["Matériel de caisse", "Imprimante ticket thermique 80 mm et lecteur code-barres 2D, installés et réglés."],
      ["Mise en route", "Installation et chargement des listes AMU et CAMEG."],
      ["Formation de l'équipe", "Caisse, stock et direction, chacun à son poste."],
      ["Première année de maintenance", "Assistance, mises à jour et sauvegarde Cloud pendant 12 mois."],
    ],
    faqTitle: "Ce que l'on nous demande souvent",
    faq: [
      ["Ai-je besoin d'Internet pour vendre ?", "Non. Le logiciel travaille sur une base installée dans votre pharmacie. Le réseau ne sert qu'à envoyer vos données vers votre espace Cloud, quand il est disponible."],
      ["Gérez-vous les assurés de l'INAM et de la CNSS ?", "Le module de tiers payant est en préparation. Il calculera la part de l'assureur et le ticket modérateur du patient à la caisse, et suivra ce que chaque organisme vous doit. Dites-nous quels organismes vous facturez : cela guide l'ordre de nos priorités."],
      ["Mes données sont-elles séparées de celles des autres pharmacies ?", "Oui. Chaque pharmacie a sa propre base, avec ses utilisateurs, ses produits, ses fournisseurs, ses stocks et ses historiques."],
      ["Comment sont gérées les dates de péremption ?", "Chaque réception enregistre le lot et sa date. À la vente, le système propose d'abord le lot qui périme le plus tôt (méthode FEFO) et signale en orange ou en rouge ce qui approche de l'échéance ou la dépasse déjà."],
      ["Dois-je payer chaque mois ?", "Non. Le pack se paie une seule fois et le logiciel vous appartient. La première année de maintenance est comprise ; ensuite, le contrat de maintenance est facultatif et se discute selon vos besoins."],
      ["Le matériel est-il fourni ?", "Oui. Chaque pack comprend une imprimante ticket thermique 80 mm et un lecteur code-barres 2D (deux de chaque dans le Complet), que nous installons et réglons avec vous."],
      ["Quels médicaments trouve-t-on dès le départ ?", "Le logiciel arrive avec un catalogue de médicaments CAMEG, des catégories thérapeutiques, des fournisseurs, des actes médicaux et des analyses de laboratoire. Les stocks démarrent à zéro : vous saisissez les vôtres."],
      ["Combien de personnes peuvent travailler en même temps ?", "Deux postes sont inclus dans la Pharmacie simple, trois dans le Centre de santé et cinq dans le Complet ; d'autres peuvent être ajoutés sur devis. Chacun a son compte et un rôle précis, et ses actions sont consignées dans le journal d'audit."],
    ],
    ctaTitle: "Voyons si SGP-PHARMA convient à votre pharmacie",
    ctaText: "Appelez-nous ou écrivez-nous. Nous vous présentons le logiciel avec vos propres produits et répondons à toutes vos questions.",
    ctaCall: "Appeler le",
    ctaWhatsapp: "Écrire sur WhatsApp",
    ctaAddr: "OPTINET SARLU, Lomé, Togo",
    insFormOrg: "Organisme",
    insFormNo: "N° d'assuré",
    insFormBenef: "Bénéficiaire : titulaire",
    insTotal: "Total de la vente",
    insShareInam: "Part INAM (80 %)",
    insShareSelf: "Ticket modérateur (20 %)",
    insRx: "Ordonnance jointe",
    insChronic: "Attestation maladie chronique : non requise",
    insDue: "Créances INAM, décembre",
    insValidate: "Valider la vente assurée",
  },
  en: {
    docTitle: "SGP-PHARMA | Pharmacy management software | OPTINET",
    navCta: "Request a demo",
    pill: "Designed in Lomé for Togolese pharmacies",
    h1: "Your pharmacy under control, even when the Internet goes down.",
    lead: "SGP-PHARMA brings together the till, batch-level stock, purchase orders, medical acts and laboratory, with INAM and CNSS third-party payment on the way. It runs on your own computer without depending on the network, then sends your data to your Cloud space as soon as the connection returns.",
    cta1: "Request a demo",
    cta2: "See the software",
    madeBy: "Developed by OPTINET SARLU, in Lomé.",
    soon: "Coming soon",
    promises: [
      ["INAM and CNSS at the till", "The insurer's share and the patient's co-payment are worked out for you. Module in preparation."],
      ["Works without Internet", "The till and the stock stay available. Synchronisation resumes by itself when the network is back."],
      ["FEFO without thinking", "At the point of sale, the batch that expires first is offered first."],
      ["One database per pharmacy", "Your products, customers and sales are never mixed with another pharmacy's."],
    ],
    insTitle: "INAM, CNSS, private insurers: third-party payment right at the till",
    insLead: "In Togo, universal health insurance covers 80% of the reference price of medicines, and the patient pays the remaining 20%. SGP-PHARMA does that calculation for you, keeps a record of every claim and shows what each insurer owes you.",
    insItems: [
      "Pick the insurer at the sale: INAM, CNSS or a private insurer",
      "Adjustable coverage rates, 80% by default",
      "Prescription required, chronic-illness certificate and prior approval when the product calls for it",
      "Insurer's share and patient's co-payment printed on the receipt",
      "Amounts owed by insurer and a monthly statement to send",
      "Alerts on repeated dispensing, to protect you from disputes and suspensions",
    ],
    insCta: "Get notified at launch",
    insNote: "Demo screen, fictitious data.",
    audTitle: "Who SGP-PHARMA is for",
    audiences: [
      ["The pharmacy", "Counter sales, prescriptions, credit sales, third-party payment, batch stock and orders to wholesalers."],
      ["The pharmaceutical depot", "Receiving with mandatory batch and expiry, supplier follow-up, recording of losses."],
      ["The health centre", "Medical acts, laboratory tests and dispensing of medicines in one place."],
    ],
    stepsTitle: "From the first visit to the first sale",
    steps: [
      ["We show you", "A demo of the software, module by module, on sample data."],
      ["We install it", "A wizard creates your pharmacy, its administrator and the starting CAMEG catalogue."],
      ["We train your team", "Cashiers, storekeepers and pharmacists learn with quick-start guides."],
      ["You sell", "The working day begins, and your data flows to your Cloud database in the background."],
    ],
    modTitle: "Every task of the day has its screen",
    modLead: "Selling, receiving a delivery, spotting a batch close to its expiry date, billing an act, serving an insured patient: the modules follow the real work of a pharmacy.",
    modules: [
      ["Till and pre-sale", "Search by name, INN or barcode, prescription photo, deposit and due date for credit sales. The seller prepares, the cashier collects."],
      ["Stock and FEFO batches", "One expiry date per batch, a green, orange or red colour code, and one click to block a batch."],
      ["INAM and CNSS third-party payment", "Insurer's share, patient co-payment, amounts owed per insurer and statements. Module in preparation."],
      ["Orders and receiving", "Purchase orders to suppliers, receiving with mandatory batch and date, refusal of already expired products."],
      ["Losses", "Expiry, breakage or theft: each write-off is justified, recorded and removed from stock."],
      ["Medical acts", "A catalogue of acts and services with their prices, billed like a sale."],
      ["Laboratory", "Tests sorted by category, ready to bill to the patient."],
      ["Reports", "Sales history, best sellers, margins, and CSV export for your accountant."],
      ["Roles and traceability", "Administrator, pharmacist, cashier, storekeeper, seller: everyone sees what concerns them, and sensitive actions are logged."],
      ["Several pharmacies", "A central account creates and follows several pharmacies, each with its own database and users."],
    ],
    imgTitle: "The software in pictures",
    imgLead: "Demo screens, with fictitious products and amounts.",
    capCaisse: "A basket ready in seconds, with the prescription on file.",
    capTicket: "A clear 80 mm receipt, with customer credit tracking.",
    capStock: "Each batch has its date: those nearest expiry go first, expired ones are blocked.",
    offTitle: "A network outage should never stop your till.",
    offText: "SGP-PHARMA relies on a database installed in your pharmacy: you keep selling, receiving and checking stock, network or not. Each operation waits its turn in a queue, then goes to your Cloud database when the connection returns, without being recorded twice. Your database stays yours, isolated from all the others.",
    offCta: "Talk about your situation",
    planTitle: "Choose your plan",
    planLead: "Three packs paid once: the software is yours, with no subscription. Till hardware, installation, training and the first year of maintenance are included.",
    priceTail: "excl. VAT, paid once, i.e.",
    ttc: "incl. VAT",
    packLabel: "Hardware included",
    quote: "Get a quote",
    plans: [
      { key: "pharmacie", name: "Pharmacy", for: "Retail pharmacy", lead: "The pharmacy's daily work:", items: ["Till, pre-sale, debts and credit notes", "FEFO batch stock, orders and receiving", "AMU medicine list", "2 workstations included"], pack: "1 80 mm thermal receipt printer and 1 2D barcode scanner" },
      { key: "centre", name: "Health centre", for: "Health unit, medical centre, polyclinic with a medicine depot", lead: "The pharmacy, plus:", items: ["Medical acts on the AMU scale", "Laboratory tests", "Insurance option included (once released)", "3 workstations included"], pack: "1 80 mm thermal receipt printer and 1 2D barcode scanner", featured: true },
      { key: "complet", name: "Complete", for: "Pharmacy + health centre, or several sites", lead: "The health centre, plus:", items: ["Several pharmacies or centres linked", "Supervision from a central account", "Pharmacy and health centre scales", "5 workstations included"], pack: "2 80 mm thermal receipt printers and 2 2D barcode scanners" },
    ],
    planNote: "18% VAT is added to prices excluding VAT. Extra workstations or tills, travel outside Lomé: we will draw up a tailored quote.",
    optName: "Insurance option: INAM, CNSS and private insurers",
    optText: "Third-party payment at the till, follow-up of amounts owed per insurer and monthly statements.",
    optSetup: "Setting up the agreements included.",
    optIncluded: "Included in the Health centre and Complete plans. Optional for the Pharmacy plan.",
    mntTitle: "After the first year: the maintenance contract",
    mntLead: "The software keeps working without a contract. The contract keeps your Cloud backups active, your AMU lists up to date and a team at your service. It is optional and discussed according to your needs.",
    mntPerMonth: "per month excl. VAT",
    mntPerYear: "or per year excl. VAT, one month free",
    mntTiers: [
      { key: "essentiel", name: "Essential", items: ["Phone and WhatsApp support", "Bug fixes", "Monitored Cloud backup", "Remote intervention within 72 h"] },
      { key: "confort", name: "Comfort", items: ["Everything in Essential", "New versions and new modules", "Updated AMU and CAMEG lists", "Remote intervention within 24 h", "One on-site visit per year"], featured: true },
      { key: "premium", name: "Premium", items: ["Everything in Comfort", "Priority support", "Remote intervention within 4 h", "Two visits per year, on-site emergencies within 48 h", "Training for new staff"] },
    ],
    mntNote: "Without a contract: on-demand intervention, on quotation.",
    includedTitle: "In every pack",
    included: [
      ["Till hardware", "80 mm thermal receipt printer and 2D barcode scanner, installed and set up."],
      ["Getting started", "Installation and loading of the AMU and CAMEG lists."],
      ["Team training", "Till, stock and management, each at their post."],
      ["First year of maintenance", "Support, updates and Cloud backup for 12 months."],
    ],
    faqTitle: "What people often ask us",
    faq: [
      ["Do I need Internet to sell?", "No. The software runs on a database installed in your pharmacy. The network is only used to send your data to your Cloud space, when it is available."],
      ["Do you handle INAM and CNSS insured patients?", "The third-party payment module is in preparation. It will calculate the insurer's share and the patient's co-payment at the till, and track what each insurer owes you. Tell us which insurers you bill: it guides the order of our priorities."],
      ["Is my data kept apart from other pharmacies' data?", "Yes. Each pharmacy has its own database, with its own users, products, suppliers, stocks and histories."],
      ["How are expiry dates handled?", "Each receipt records the batch and its date. At the point of sale, the system offers the batch that expires first (FEFO method) and flags in orange or red what is close to or past its deadline."],
      ["Do I have to pay every month?", "No. The pack is paid once and the software is yours. The first year of maintenance is included; after that, the maintenance contract is optional and discussed according to your needs."],
      ["Is the hardware provided?", "Yes. Each pack includes an 80 mm thermal receipt printer and a 2D barcode scanner (two of each in the Complete plan), which we install and set up with you."],
      ["Which medicines are there from the start?", "The software comes with a CAMEG medicine catalogue, therapeutic categories, suppliers, medical acts and laboratory tests. Stock starts at zero: you enter your own."],
      ["How many people can work at the same time?", "Two workstations are included in the Pharmacy plan, three in the Health centre plan and five in the Complete plan; more can be added on quotation. Each person has an account and a precise role, and their actions are recorded in the audit log."],
    ],
    ctaTitle: "Let's see if SGP-PHARMA suits your pharmacy",
    ctaText: "Call us or write to us. We show you the software with your own products and answer all your questions.",
    ctaCall: "Call",
    ctaWhatsapp: "Write on WhatsApp",
    ctaAddr: "OPTINET SARLU, Lomé, Togo",
    insFormOrg: "Insurer",
    insFormNo: "Insured no.",
    insFormBenef: "Beneficiary: policyholder",
    insTotal: "Sale total",
    insShareInam: "INAM share (80%)",
    insShareSelf: "Co-payment (20%)",
    insRx: "Prescription attached",
    insChronic: "Chronic-illness certificate: not required",
    insDue: "INAM receivables, December",
    insValidate: "Confirm insured sale",
  },
};

// Empêche le retour à la ligne au milieu de « SGP-PHARMA » (coupure « SGP- / PHARMA » sur mobile)
const BRAND = "SGP-PHARMA";
function nb(text) {
  return text.split(BRAND).flatMap((part, i) =>
    i === 0 ? [part] : [<span key={i} className="sgp-nowrap">{BRAND}</span>, part]
  );
}

function Dots({ title }) {
  return (
    <div className="sgp-win__bar">
      <i /><i /><i />
      <span>{title}</span>
    </div>
  );
}

function AppWindow({ title, active, children }) {
  return (
    <div className="sgp-win">
      <Dots title={title} />
      <div className="sgp-win__body">
        <aside className="sgp-win__nav" aria-hidden="true">
          {APP_NAV.map((item) => (
            <div key={item} className={`sgp-win__item${item === active ? " is-active" : ""}`}>{item}</div>
          ))}
        </aside>
        <div className="sgp-win__main">{children}</div>
      </div>
    </div>
  );
}

function Pill({ tone, children }) {
  return <span className={`sgp-pill sgp-pill--${tone}`}>{children}</span>;
}

function DashboardMock() {
  return (
    <AppWindow title="SGP-PHARMA · Tableau de bord" active="Tableau de bord">
      <div className="sgp-mock__head"><strong>Tableau de bord</strong><span>2 déc. 2026</span></div>
      <div className="sgp-kpis">
        {KPIS.map((k) => (
          <div key={k.label} className={`sgp-kpi sgp-kpi--${k.tone}`}>
            <small>{k.label}</small>
            <b>{k.value}</b>
            <span>{k.sub}</span>
          </div>
        ))}
      </div>
      <div className="sgp-mock__row">
        <div className="sgp-card-mini">
          <small>VENTES DES 7 DERNIERS JOURS</small>
          <div className="sgp-bars">
            {BARS.map(([d, h], i) => (
              <div key={i} className="sgp-bars__col"><div style={{ height: `${h}%` }} /><span>{d}</span></div>
            ))}
          </div>
        </div>
        <div className="sgp-card-mini">
          <small>ALERTES PÉREMPTION</small>
          <div className="sgp-alerts">
            {ALERTS.map(([name, tag, tone]) => (
              <div key={name} className={`sgp-alert sgp-alert--${tone}`}><b>{name}</b><span>{tag}</span></div>
            ))}
          </div>
        </div>
      </div>
    </AppWindow>
  );
}

function CaisseMock() {
  return (
    <AppWindow title="SGP-PHARMA · Caisse" active="Caisse">
      <div className="sgp-pos">
        <div className="sgp-pos__left">
          <strong className="sgp-mock__title">Nouvelle vente</strong>
          <div className="sgp-search">Rechercher un nom, une DCI ou un code-barres</div>
          <div className="sgp-tiles">
            {TILES.map(([name, dci, price, stock, sel]) => (
              <div key={name} className={`sgp-tile${sel ? " is-selected" : ""}`}>
                <b>{name}</b>
                <small>{dci}</small>
                <div><em>{price}</em><span>Stock : {stock}</span></div>
              </div>
            ))}
          </div>
        </div>
        <div className="sgp-pos__right">
          <b>Panier · 3 articles</b>
          {CART.map(([name, qty, total]) => (
            <div key={name} className="sgp-cartline"><span>{name} <i>× {qty}</i></span><b>{total}</b></div>
          ))}
          <div className="sgp-rx">Ordonnance jointe (photo)</div>
          <div className="sgp-total"><span>TOTAL</span><b>7 300 FCFA</b></div>
          <div className="sgp-pay">Paiement : Espèces</div>
          <div className="sgp-btn-mock">Encaisser</div>
        </div>
      </div>
    </AppWindow>
  );
}

function TicketMock() {
  return (
    <div className="sgp-ticket">
      <div className="sgp-ticket__c sgp-ticket__b">PHARMACIE DE DÉMONSTRATION</div>
      <div className="sgp-ticket__c">Lomé, Togo · Tél : 90 00 00 00</div>
      <hr />
      <div className="sgp-ticket__r"><span>#TK-20261202-014</span><span>10:52</span></div>
      <div>Caisse : Démo</div>
      <hr />
      <div className="sgp-ticket__r"><span>2x Amoxicilline 500</span><span>5 000</span></div>
      <div className="sgp-ticket__r"><span>1x Albendazole 400</span><span>800</span></div>
      <div className="sgp-ticket__r"><span>3x Acide folique 5</span><span>1 500</span></div>
      <hr />
      <div className="sgp-ticket__r sgp-ticket__total"><span>TOTAL</span><span>7 300 FCFA</span></div>
      <div className="sgp-ticket__box">
        <div className="sgp-ticket__c sgp-ticket__b">VENTE À CRÉDIT</div>
        <div className="sgp-ticket__r"><span>Acompte versé</span><span>3 000</span></div>
        <div className="sgp-ticket__r sgp-ticket__b"><span>Reste à devoir</span><span>4 300</span></div>
        <div className="sgp-ticket__r"><span>Échéance</span><span>2026-12-09</span></div>
      </div>
      <div className="sgp-barcode" aria-hidden="true">
        {BARCODE.map((w, i) => (
          <span key={i} style={{ width: `${w}px`, background: i % 2 === 0 ? "#111827" : "#ffffff" }} />
        ))}
      </div>
      <div className="sgp-ticket__c">Merci de votre visite</div>
    </div>
  );
}

function StockMock() {
  return (
    <AppWindow title="SGP-PHARMA · Stock et lots" active="Stock et lots">
      <strong className="sgp-mock__title">Stock et lots</strong>
      <div className="sgp-table" role="table" aria-label="Stock par lots">
        <div className="sgp-table__head" role="row">
          <span>PRODUIT</span><span>LOT</span><span>PÉREMPTION</span><span className="r">QTÉ</span><span>STATUT FEFO</span>
        </div>
        {STOCK.map(([name, lot, date, qty, tag, tone]) => (
          <div key={lot} className="sgp-table__row" role="row">
            <b>{name}</b><span data-label="LOT">{lot}</span><span data-label="PÉR.">{date}</span><span className="r" data-label="QTÉ">{qty}</span>
            <span><Pill tone={tone}>{tag}</Pill></span>
          </div>
        ))}
      </div>
    </AppWindow>
  );
}

function InsuranceMock({ c }) {
  return (
    <div className="sgp-win sgp-ins">
      <Dots title="SGP-PHARMA · Caisse · Vente assurée" />
      <div className="sgp-ins__body">
        <div className="sgp-ins__grid">
          <div className="sgp-field"><small>{c.insFormOrg}</small><b>INAM (AMU)</b></div>
          <div className="sgp-field"><small>{c.insFormNo}</small><b>•••• 4821</b></div>
        </div>
        <div className="sgp-field"><small>{c.insFormBenef}</small></div>
        <div className="sgp-ins__lines">
          <div><span>{c.insTotal}</span><b>7 300 F</b></div>
          <div className="is-insurer"><span>{c.insShareInam}</span><b>5 840 F</b></div>
          <div className="is-patient"><span>{c.insShareSelf}</span><b>1 460 F</b></div>
        </div>
        <div className="sgp-ins__flags">
          <Pill tone="green">{c.insRx}</Pill>
          <Pill tone="plain">{c.insChronic}</Pill>
        </div>
        <div className="sgp-btn-mock">{c.insValidate}</div>
        <div className="sgp-ins__due">{c.insDue} : <b>38 120 F</b></div>
      </div>
    </div>
  );
}

function ModuleIcon({ d }) {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}

export default function SgpPharma() {
  const { language } = useLanguage();
  const c = COPY[language === "fr" ? "fr" : "en"];

  useEffect(() => {
    const previous = document.title;
    document.title = c.docTitle;
    return () => { document.title = previous; };
  }, [c.docTitle]);

  return (
    <div className="sgp-page">
      {/* Hero */}
      <section className="sgp-hero">
        <div className="sgp-wrap sgp-hero__grid">
          <div className="sgp-hero__text">
            <span className="sgp-badge">{c.pill}</span>
            <h1>{c.h1}</h1>
            <p>{nb(c.lead)}</p>
            <div className="sgp-actions">
              <a className="sgp-btn sgp-btn--primary" href="#contact">{c.cta1}</a>
              <a className="sgp-btn sgp-btn--ghost" href="#apercu">{c.cta2}</a>
            </div>
            <div className="sgp-hero__by">{c.madeBy}</div>
          </div>
          <div className="sgp-hero__shot"><DashboardMock /></div>
        </div>
      </section>

      {/* Promesses */}
      <section className="sgp-wrap sgp-promises">
        {c.promises.map(([title, text], i) => (
          <div key={title} className={`sgp-promise${i === 0 ? " is-lead" : ""}`}>
            <h3 className="sgp-h3-tag">{title}{i === 0 && <span className="sgp-soon">{c.soon}</span>}</h3>
            <p>{text}</p>
          </div>
        ))}
      </section>

      {/* Assurances */}
      <section id="assurances" className="sgp-band sgp-band--ins">
        <div className="sgp-wrap sgp-ins-grid">
          <div>
            <span className="sgp-soon sgp-soon--big">{c.soon}</span>
            <h2>{c.insTitle}</h2>
            <p className="sgp-lead">{nb(c.insLead)}</p>
            <ul className="sgp-checks">
              {c.insItems.map((item) => <li key={item}>{item}</li>)}
            </ul>
            <a className="sgp-btn sgp-btn--primary" href="#contact">{c.insCta}</a>
          </div>
          <div>
            <InsuranceMock c={c} />
            <p className="sgp-note">{c.insNote}</p>
          </div>
        </div>
      </section>

      {/* Pour qui */}
      <section className="sgp-band">
        <div className="sgp-wrap">
          <h2 className="sgp-center">{nb(c.audTitle)}</h2>
          <div className="sgp-cards sgp-cards--3 sgp-cards--trio">
            {c.audiences.map(([title, text]) => (
              <div key={title} className="sgp-card"><h3>{title}</h3><p>{text}</p></div>
            ))}
          </div>
        </div>
      </section>

      {/* Étapes */}
      <section className="sgp-wrap sgp-section">
        <h2 className="sgp-center">{c.stepsTitle}</h2>
        <div className="sgp-steps">
          {c.steps.map(([title, text], i) => (
            <div key={title} className="sgp-step"><div className="sgp-step__n">{i + 1}</div><h3>{title}</h3><p>{text}</p></div>
          ))}
        </div>
      </section>

      {/* Modules */}
      <section id="modules" className="sgp-band">
        <div className="sgp-wrap">
          <h2 className="sgp-center">{c.modTitle}</h2>
          <p className="sgp-lead sgp-center">{c.modLead}</p>
          <div className="sgp-cards sgp-cards--mods">
            {c.modules.map(([title, text], i) => (
              <div key={title} className={`sgp-card sgp-card--mod${i === 2 ? " sgp-card--feature" : ""}`}>
                <div className="sgp-icon"><ModuleIcon d={MODULE_ICONS[i]} /></div>
                <h3 className="sgp-h3-tag">{title}{i === 2 && <span className="sgp-soon">{c.soon}</span>}</h3>
                <p>{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* En images */}
      <section id="apercu" className="sgp-wrap sgp-section">
        <h2 className="sgp-center">{c.imgTitle}</h2>
        <p className="sgp-lead sgp-center">{c.imgLead}</p>
        <div className="sgp-shots">
          <figure className="sgp-shots__wide"><CaisseMock /><figcaption>{c.capCaisse}</figcaption></figure>
          <figure className="sgp-shots__ticket"><TicketMock /><figcaption>{c.capTicket}</figcaption></figure>
        </div>
        <figure className="sgp-shots__full"><StockMock /><figcaption>{c.capStock}</figcaption></figure>
      </section>

      {/* Sans réseau */}
      <section id="horsligne" className="sgp-wrap sgp-section sgp-section--tight">
        <div className="sgp-offline">
          <div>
            <h2>{c.offTitle}</h2>
            <p>{nb(c.offText)}</p>
          </div>
          <a className="sgp-btn sgp-btn--light" href="#contact">{c.offCta}</a>
        </div>
      </section>

      {/* Formules */}
      <section id="offres" className="sgp-band">
        <div className="sgp-wrap">
          <h2 className="sgp-center">{c.planTitle}</h2>
          <p className="sgp-lead sgp-center">{c.planLead}</p>
          <div className="sgp-cards sgp-cards--3 sgp-cards--trio sgp-plans">
            {c.plans.map((p) => {
              const price = PLAN_PRICES[p.key];
              return (
                <div key={p.key} className={`sgp-plan${p.featured ? " is-featured" : ""}`}>
                  <h3>{p.name}</h3>
                  <div className="sgp-plan__for">{p.for}</div>
                  <div className="sgp-plan__price">{price.price}</div>
                  <div className="sgp-plan__sub">{c.priceTail} {price.ttc} {c.ttc}</div>
                  <strong>{p.lead}</strong>
                  <ul>{p.items.map((it) => <li key={it}>{it}</li>)}</ul>
                  <div className="sgp-plan__setup">{c.packLabel} : {p.pack}</div>
                  <a className={`sgp-btn ${p.featured ? "sgp-btn--primary" : "sgp-btn--ghost"} sgp-btn--block`} href="#contact">{c.quote}</a>
                </div>
              );
            })}
          </div>
          <p className="sgp-note sgp-center">{c.planNote}</p>

          <div className="sgp-option">
            <div>
              <h3 className="sgp-h3-tag">{c.optName}<span className="sgp-soon">{c.soon}</span></h3>
              <p>{c.optText}</p>
              <strong>{c.optIncluded}</strong>
            </div>
            <div className="sgp-option__price">
              <b>{OPTION_ASSURANCES.price}</b>
              <span>{c.priceTail} {OPTION_ASSURANCES.ttc} {c.ttc}</span>
              <small>{c.optSetup}</small>
            </div>
          </div>

          {/* Contrat de maintenance, à partir de la deuxième année */}
          <h3 className="sgp-center sgp-included-title">{c.mntTitle}</h3>
          <p className="sgp-lead sgp-center">{c.mntLead}</p>
          <div className="sgp-cards sgp-cards--3 sgp-cards--trio sgp-plans">
            {c.mntTiers.map((t) => {
              const price = MAINTENANCE_PRICES[t.key];
              return (
                <div key={t.key} className={`sgp-plan${t.featured ? " is-featured" : ""}`}>
                  <h3>{t.name}</h3>
                  <div className="sgp-plan__price">{price.month}</div>
                  <div className="sgp-plan__sub">{c.mntPerMonth}, {c.mntPerYear} : {price.year}</div>
                  <ul>{t.items.map((it) => <li key={it}>{it}</li>)}</ul>
                </div>
              );
            })}
          </div>
          <p className="sgp-note sgp-center">{c.mntNote}</p>

          <h3 className="sgp-center sgp-included-title">{c.includedTitle}</h3>
          <div className="sgp-cards sgp-cards--4">
            {c.included.map(([title, text]) => (
              <div key={title} className="sgp-included"><b>{title}</b><p>{text}</p></div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="sgp-wrap sgp-section sgp-faq">
        <h2 className="sgp-center">{c.faqTitle}</h2>
        {c.faq.map(([q, a]) => (
          <details key={q}><summary>{q}</summary><p>{a}</p></details>
        ))}
      </section>

      {/* Contact */}
      <section id="contact" className="sgp-wrap sgp-section sgp-section--tight">
        <div className="sgp-cta">
          <h2>{nb(c.ctaTitle)}</h2>
          <p>{c.ctaText}</p>
          <div className="sgp-actions sgp-actions--center">
            <a className="sgp-btn sgp-btn--light" href={`tel:${CONTACT_PHONE}`}>{c.ctaCall} {CONTACT_PHONE_DISPLAY}</a>
            <a className="sgp-btn sgp-btn--outline" href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer">{c.ctaWhatsapp}</a>
            <a className="sgp-btn sgp-btn--outline" href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
          </div>
          <div className="sgp-cta__addr">{c.ctaAddr}</div>
        </div>
      </section>
    </div>
  );
}
