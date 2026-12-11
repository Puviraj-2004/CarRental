import { home } from './en/home';
import { navbar } from './en/navbar';
import { auth } from './en/auth';
import { admin } from './en/admin';
import { payment } from './en/payment';
import { booking } from './en/booking';
import { documents } from './en/documents';
import { adminCars, cars } from './en/cars';
import { layout } from './en/layout';

// Recursively maps literal string values to the general 'string' type
export type DeepStringify<T> = {
  [K in keyof T]: T[K] extends object
    ? DeepStringify<T[K]>
    : string;
};

export const en = {
  common: {
    loading: "Loading...",
    submit: "Submit",
    cancel: "Cancel",
    confirm: "Confirm",
    save: "Save",
    delete: "Delete",
    edit: "Edit",
    back: "Back",
    actions: "Actions",
    noData: "No data available",
    error: "An error occurred. Please try again.",
    yes: "Yes",
    no: "No",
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
    pickupLocation: "Pickup location",
    dropoffLocation: "Drop-off location",
    allPickupLocations: "All pickup locations",
    sameAsPickup: "Same as pickup location",
    pickupDate: "Pickup date",
    returnDate: "Return date",
    pickupTime: "Pickup time",
    returnTime: "Return time",
    findCars: "Find cars",
    book: "Book",
    sortBy: "Sort by",
    priceLowHigh: "Price: Low to High",
    priceHighLow: "Price: High to Low",
    vehicleAZ: "Vehicle: A–Z",
    yourTrip: "Your trip",
    pickupBranch: "Pickup branch",
    returnBranch: "Return branch",
    sameAsPickupBranch: "Same as pickup branch",
    acceptPolicy: "I accept the rental terms and cancellation policy",
    changeCar: "Change car",
    applyFiltersFirst: "Apply branch and dates first",
    applyFiltersBody: "Please select a Pickup location (branch), Pickup date, and Return date in the filter bar above before booking a vehicle.",
    goToFilters: "Go to filters",
    steps: {
      trip: "Trip & Details",
      drivers: "Drivers",
      documents: "Documents",
      payment: "Payment",
    },
  },
} as const;

// The keys and structure remain strictly checked, but any string value is accepted
export type TranslationKeys = DeepStringify<typeof en>;
