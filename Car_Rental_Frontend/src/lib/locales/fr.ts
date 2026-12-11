import { TranslationKeys } from './en';
import { home } from './fr/home';
import { navbar } from './fr/navbar';
import { auth } from './fr/auth';
import { admin } from './fr/admin';
import { payment } from './fr/payment';
import { booking } from './fr/booking';
import { documents } from './fr/documents';
import { adminCars, cars } from './fr/cars';
import { layout } from './fr/layout';

export const fr = {
  common: {
    loading: "Chargement...",
    submit: "Soumettre",
    cancel: "Annuler",
    confirm: "Confirmer",
    save: "Enregistrer",
    delete: "Supprimer",
    edit: "Modifier",
    back: "Retour",
    actions: "Actions",
    noData: "Aucune donnee disponible",
    error: "Une erreur est survenue. Veuillez reessayer.",
    yes: "Oui",
    no: "Non",
  },
  navbar,
  home,
  auth,
  admin,
  payment,
  booking,
  documents,
  layout,
  cars,
  adminCars,
  flow: {
    pickupLocation: "Lieu de prise en charge",
    dropoffLocation: "Lieu de restitution",
    allPickupLocations: "Toutes les agences",
    sameAsPickup: "Même agence de retour",
    pickupDate: "Date de départ",
    returnDate: "Date de retour",
    pickupTime: "Heure de départ",
    returnTime: "Heure de retour",
    findCars: "Rechercher",
    book: "Réserver",
    sortBy: "Trier par",
    priceLowHigh: "Prix : croissant",
    priceHighLow: "Prix : décroissant",
    vehicleAZ: "Véhicule : A–Z",
    yourTrip: "Votre trajet",
    pickupBranch: "Agence de départ",
    returnBranch: "Agence de retour",
    sameAsPickupBranch: "Même agence de départ",
    acceptPolicy: "J'accepte les conditions de location et la politique d'annulation",
    changeCar: "Changer de véhicule",
    applyFiltersFirst: "Sélectionnez d'abord l'agence et les dates",
    applyFiltersBody: "Veuillez sélectionner un lieu de prise en charge, une date de départ et une date de retour dans les filtres ci-dessus avant de réserver.",
    goToFilters: "Aller aux filtres",
    steps: {
      trip: "Trajet & Infos",
      drivers: "Conducteurs",
      documents: "Documents",
      payment: "Paiement",
    },
  },
} as unknown as TranslationKeys;
