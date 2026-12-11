import { GraphQLResolveInfo, GraphQLScalarType, GraphQLScalarTypeConfig } from 'graphql';
import { UserWithRelations, PrismaDocuments, BookingWithRelations, CarWithRelations, ModelWithBrand, PaymentWithMethod } from '../../prisma/types';
import { GraphQLContext } from '../context';
export type Maybe<T> = T | null;
export type InputMaybe<T> = Maybe<T>;
export type Omit<T, K extends keyof T> = Pick<T, Exclude<keyof T, K>>;
export type RequireFields<T, K extends keyof T> = Omit<T, K> & { [P in K]-?: NonNullable<T[P]> };
/** All built-in and custom scalars, mapped to their actual values */
export type Scalars = {
  ID: { input: string; output: string; }
  String: { input: string; output: string; }
  Boolean: { input: boolean; output: boolean; }
  Int: { input: number; output: number; }
  Float: { input: number; output: number; }
  DateTime: { input: Date; output: Date; }
  JSON: { input: unknown; output: unknown; }
  Upload: { input: Promise<import("graphql-upload-ts").FileUpload>; output: Promise<import("graphql-upload-ts").FileUpload>; }
};

export type AddCarInput = {
  basePrice: Scalars['Float']['input'];
  branchId: Scalars['ID']['input'];
  fuelTypeId?: InputMaybe<Scalars['ID']['input']>;
  modelId: Scalars['ID']['input'];
  plateNumber: Scalars['String']['input'];
  primaryImage?: InputMaybe<ImageInput>;
  status?: InputMaybe<CarStatus>;
};

export type AdminBookingLane =
  | 'COURTESY'
  | 'ONLINE'
  | 'ONSITE';

export type AdminDashboardBooking = {
  __typename?: 'AdminDashboardBooking';
  car: AdminDashboardCar;
  createdAt: Scalars['DateTime']['output'];
  guestEmail?: Maybe<Scalars['String']['output']>;
  guestName?: Maybe<Scalars['String']['output']>;
  guestPhone?: Maybe<Scalars['String']['output']>;
  id: Scalars['ID']['output'];
  isWalkIn: Scalars['Boolean']['output'];
  reminderSentAt?: Maybe<Scalars['DateTime']['output']>;
  status: BookingStatus;
  totalPrice: Scalars['Float']['output'];
  user?: Maybe<User>;
};

export type AdminDashboardCar = {
  __typename?: 'AdminDashboardCar';
  brand: Brand;
  model: VehicleModel;
};

export type AdminReportBookingLanes = {
  __typename?: 'AdminReportBookingLanes';
  courtesy: Scalars['Int']['output'];
  online: Scalars['Int']['output'];
  onsite: Scalars['Int']['output'];
};

export type AdminReportFilterInput = {
  endDate?: InputMaybe<Scalars['String']['input']>;
  startDate?: InputMaybe<Scalars['String']['input']>;
};

export type AdminReportMoneyMetric = {
  __typename?: 'AdminReportMoneyMetric';
  amount: Scalars['Float']['output'];
  count: Scalars['Int']['output'];
};

export type AdminReportPaymentMethod = {
  __typename?: 'AdminReportPaymentMethod';
  amount: Scalars['Float']['output'];
  count: Scalars['Int']['output'];
  id?: Maybe<Scalars['ID']['output']>;
  name: Scalars['String']['output'];
};

export type AdminReportStatusBreakdown = {
  __typename?: 'AdminReportStatusBreakdown';
  cancelled: Scalars['Int']['output'];
  completed: Scalars['Int']['output'];
  confirmed: Scalars['Int']['output'];
  expired: Scalars['Int']['output'];
  ongoing: Scalars['Int']['output'];
  rejected: Scalars['Int']['output'];
  reserved: Scalars['Int']['output'];
};

export type AdminReports = {
  __typename?: 'AdminReports';
  availableCars: Scalars['Int']['output'];
  bookingLanes: AdminReportBookingLanes;
  bookingStatuses: AdminReportStatusBreakdown;
  paid: AdminReportMoneyMetric;
  paymentMethods: Array<AdminReportPaymentMethod>;
  pendingDocuments: Scalars['Int']['output'];
  pendingPayments: AdminReportMoneyMetric;
  refunded: AdminReportMoneyMetric;
  rentedCars: Scalars['Int']['output'];
  totalRevenue: Scalars['Float']['output'];
};

export type Booking = {
  __typename?: 'Booking';
  basePrice: Scalars['Float']['output'];
  car: Car;
  carId: Scalars['String']['output'];
  createdAt: Scalars['DateTime']['output'];
  documentRejectedAt?: Maybe<Scalars['DateTime']['output']>;
  documentReuploadDeadline?: Maybe<Scalars['DateTime']['output']>;
  documents?: Maybe<Documents>;
  drivers: Array<BookingDriver>;
  dropFee: Scalars['Float']['output'];
  endDate: Scalars['DateTime']['output'];
  guestName?: Maybe<Scalars['String']['output']>;
  guestPhone?: Maybe<Scalars['String']['output']>;
  id: Scalars['ID']['output'];
  notes?: Maybe<Scalars['String']['output']>;
  numberOfDays: Scalars['Int']['output'];
  payment?: Maybe<Payment>;
  pickupAt: Scalars['DateTime']['output'];
  pickupBranchId?: Maybe<Scalars['ID']['output']>;
  reminderSentAt?: Maybe<Scalars['DateTime']['output']>;
  returnAt: Scalars['DateTime']['output'];
  returnBranchId?: Maybe<Scalars['ID']['output']>;
  startDate: Scalars['DateTime']['output'];
  status: BookingStatus;
  subtotal: Scalars['Float']['output'];
  taxAmount: Scalars['Float']['output'];
  taxRate: Scalars['Float']['output'];
  totalPrice: Scalars['Float']['output'];
  type: BookingType;
  updatedAt: Scalars['DateTime']['output'];
  user?: Maybe<User>;
  userId?: Maybe<Scalars['String']['output']>;
};

export type BookingDriver = {
  __typename?: 'BookingDriver';
  bookingId: Scalars['ID']['output'];
  consentAt?: Maybe<Scalars['DateTime']['output']>;
  createdAt: Scalars['DateTime']['output'];
  dateOfBirth: Scalars['DateTime']['output'];
  email?: Maybe<Scalars['String']['output']>;
  fullName: Scalars['String']['output'];
  id: Scalars['ID']['output'];
  licenseCountry: Scalars['String']['output'];
  licenseDocumentId?: Maybe<Scalars['ID']['output']>;
  licenseExpiry: Scalars['DateTime']['output'];
  licenseNumber: Scalars['String']['output'];
  phone?: Maybe<Scalars['String']['output']>;
  rejectionReason?: Maybe<Scalars['String']['output']>;
  reviewedAt?: Maybe<Scalars['DateTime']['output']>;
  reviewedBy?: Maybe<Scalars['ID']['output']>;
  role: DriverRole;
  status: DriverEligibilityStatus;
  updatedAt: Scalars['DateTime']['output'];
};

export type BookingFilterInput = {
  carId?: InputMaybe<Scalars['ID']['input']>;
  endDate?: InputMaybe<Scalars['String']['input']>;
  lane?: InputMaybe<AdminBookingLane>;
  startDate?: InputMaybe<Scalars['String']['input']>;
  status?: InputMaybe<BookingStatus>;
  type?: InputMaybe<BookingType>;
  userId?: InputMaybe<Scalars['ID']['input']>;
};

export type BookingPaymentLink = {
  __typename?: 'BookingPaymentLink';
  emailed: Scalars['Boolean']['output'];
  sessionId: Scalars['String']['output'];
  url: Scalars['String']['output'];
};

export type BookingQuote = {
  __typename?: 'BookingQuote';
  basePrice: Scalars['Float']['output'];
  carId: Scalars['ID']['output'];
  currency: Scalars['String']['output'];
  endDate: Scalars['DateTime']['output'];
  numberOfDays: Scalars['Int']['output'];
  startDate: Scalars['DateTime']['output'];
  subtotal: Scalars['Float']['output'];
  taxAmount: Scalars['Float']['output'];
  taxRate: Scalars['Float']['output'];
  totalPrice: Scalars['Float']['output'];
};

export type BookingStatus =
  | 'CANCELLED'
  | 'COMPLETED'
  | 'CONFIRMED'
  | 'EXPIRED'
  | 'ONGOING'
  | 'REJECTED'
  | 'RESERVED';

export type BookingType =
  | 'COURTESY'
  | 'RENTAL';

export type Branch = {
  __typename?: 'Branch';
  active: Scalars['Boolean']['output'];
  address: Scalars['String']['output'];
  hours: Scalars['String']['output'];
  id: Scalars['ID']['output'];
  name: Scalars['String']['output'];
  phone: Scalars['String']['output'];
};

export type BranchInput = {
  address: Scalars['String']['input'];
  hours: Scalars['String']['input'];
  name: Scalars['String']['input'];
  phone: Scalars['String']['input'];
};

export type Brand = {
  __typename?: 'Brand';
  id: Scalars['ID']['output'];
  name: Scalars['String']['output'];
};

export type CalendarDay = {
  __typename?: 'CalendarDay';
  available: Scalars['Boolean']['output'];
  bookingId?: Maybe<Scalars['String']['output']>;
  date: Scalars['String']['output'];
};

export type Car = {
  __typename?: 'Car';
  basePrice: Scalars['Float']['output'];
  branchId?: Maybe<Scalars['ID']['output']>;
  fuelLevelPercent?: Maybe<Scalars['Int']['output']>;
  fuelType?: Maybe<FuelType>;
  id: Scalars['ID']['output'];
  images: Array<CarImage>;
  inspections: Array<VehicleInspection>;
  maintenanceRecords: Array<MaintenanceRecord>;
  model: VehicleModel;
  odometerKm: Scalars['Int']['output'];
  plateNumber: Scalars['String']['output'];
  primaryImagePublicId?: Maybe<Scalars['String']['output']>;
  primaryImageUrl: Scalars['String']['output'];
  status: CarStatus;
};

export type CarFilterInput = {
  branchId?: InputMaybe<Scalars['ID']['input']>;
  brandId?: InputMaybe<Scalars['ID']['input']>;
  fuelTypeId?: InputMaybe<Scalars['ID']['input']>;
  maxPrice?: InputMaybe<Scalars['Float']['input']>;
  minPrice?: InputMaybe<Scalars['Float']['input']>;
  modelId?: InputMaybe<Scalars['ID']['input']>;
  search?: InputMaybe<Scalars['String']['input']>;
  status?: InputMaybe<CarStatus>;
  statusNot?: InputMaybe<CarStatus>;
};

export type CarImage = {
  __typename?: 'CarImage';
  carId: Scalars['String']['output'];
  id: Scalars['ID']['output'];
  publicId: Scalars['String']['output'];
  url: Scalars['String']['output'];
};

export type CarStatus =
  | 'AVAILABLE'
  | 'MAINTENANCE'
  | 'RENTED'
  | 'RESERVED'
  | 'UNAVAILABLE';

export type CheckoutSession = {
  __typename?: 'CheckoutSession';
  sessionId: Scalars['String']['output'];
  url: Scalars['String']['output'];
};

export type ConfigurationAuditEvent = {
  __typename?: 'ConfigurationAuditEvent';
  action: Scalars['String']['output'];
  actorId: Scalars['ID']['output'];
  afterValue?: Maybe<Scalars['JSON']['output']>;
  beforeValue?: Maybe<Scalars['JSON']['output']>;
  createdAt: Scalars['DateTime']['output'];
  id: Scalars['ID']['output'];
  policyId?: Maybe<Scalars['ID']['output']>;
  reason?: Maybe<Scalars['String']['output']>;
};

export type ConfigurationPolicy = {
  __typename?: 'ConfigurationPolicy';
  activeVersion?: Maybe<Scalars['Int']['output']>;
  category: ConfigurationPolicyCategory;
  createdAt: Scalars['DateTime']['output'];
  description: Scalars['String']['output'];
  id: Scalars['ID']['output'];
  key: ConfigurationPolicyKey;
  updatedAt: Scalars['DateTime']['output'];
  versions: Array<ConfigurationPolicyVersion>;
};

export type ConfigurationPolicyCategory =
  | 'BOOKING'
  | 'BRANCH'
  | 'DOCUMENT'
  | 'NOTIFICATION';

export type ConfigurationPolicyKey =
  | 'BOOKING_TIMING'
  | 'BRANCH_OPERATIONS'
  | 'DOCUMENT_RETENTION'
  | 'DRIVER_POLICY'
  | 'NOTIFICATION_TEMPLATES'
  | 'OCR_POLICY'
  | 'REFUND_RULES';

export type ConfigurationPolicyStatus =
  | 'ARCHIVED'
  | 'DRAFT'
  | 'PUBLISHED';

export type ConfigurationPolicyVersion = {
  __typename?: 'ConfigurationPolicyVersion';
  createdAt: Scalars['DateTime']['output'];
  createdById: Scalars['ID']['output'];
  effectiveFrom?: Maybe<Scalars['DateTime']['output']>;
  id: Scalars['ID']['output'];
  publishedAt?: Maybe<Scalars['DateTime']['output']>;
  status: ConfigurationPolicyStatus;
  value: Scalars['JSON']['output'];
  version: Scalars['Int']['output'];
};

export type CreateBookingInput = {
  carId: Scalars['ID']['input'];
  endDate: Scalars['String']['input'];
  guestName?: InputMaybe<Scalars['String']['input']>;
  guestPhone?: InputMaybe<Scalars['String']['input']>;
  notes?: InputMaybe<Scalars['String']['input']>;
  pickupBranchId?: InputMaybe<Scalars['ID']['input']>;
  returnBranchId?: InputMaybe<Scalars['ID']['input']>;
  startDate: Scalars['String']['input'];
  type?: InputMaybe<BookingType>;
};

export type DashboardStats = {
  __typename?: 'DashboardStats';
  availableCars: Scalars['Int']['output'];
  cancelledBookings: Scalars['Int']['output'];
  completedBookings: Scalars['Int']['output'];
  confirmedBookings: Scalars['Int']['output'];
  ongoingBookings: Scalars['Int']['output'];
  pendingDocuments: Scalars['Int']['output'];
  pendingPayments: Scalars['Int']['output'];
  recentBookings: Array<AdminDashboardBooking>;
  rejectedBookings: Scalars['Int']['output'];
  reservedBookings: Scalars['Int']['output'];
  totalBookings: Scalars['Int']['output'];
  totalCars: Scalars['Int']['output'];
  totalRevenue: Scalars['Float']['output'];
  totalUsers: Scalars['Int']['output'];
};

export type DocumentReuseStatus = {
  __typename?: 'DocumentReuseStatus';
  documents?: Maybe<Documents>;
  hasApprovedDocuments: Scalars['Boolean']['output'];
};

export type DocumentReviewDecision =
  | 'APPROVED'
  | 'REJECTED';

export type DocumentUploadField =
  | 'ADDRESS_PROOF'
  | 'ID_CARD_BACK'
  | 'ID_CARD_FRONT'
  | 'LICENSE_BACK'
  | 'LICENSE_FRONT';

export type DocumentUploadRequestInput = {
  contentType: Scalars['String']['input'];
  field: DocumentUploadField;
  fileName: Scalars['String']['input'];
  size: Scalars['Int']['input'];
};

export type DocumentUploadTarget = {
  __typename?: 'DocumentUploadTarget';
  expiresAt: Scalars['DateTime']['output'];
  field: DocumentUploadField;
  key: Scalars['String']['output'];
  uploadUrl: Scalars['String']['output'];
};

export type Documents = {
  __typename?: 'Documents';
  address?: Maybe<Scalars['String']['output']>;
  addressProofUrl?: Maybe<Scalars['String']['output']>;
  age?: Maybe<Scalars['Int']['output']>;
  bookingId?: Maybe<Scalars['ID']['output']>;
  createdAt: Scalars['DateTime']['output'];
  id: Scalars['ID']['output'];
  idCardBackUrl?: Maybe<Scalars['String']['output']>;
  idCardFrontUrl?: Maybe<Scalars['String']['output']>;
  idExpiry?: Maybe<Scalars['DateTime']['output']>;
  idNumber?: Maybe<Scalars['String']['output']>;
  licenseBackUrl?: Maybe<Scalars['String']['output']>;
  licenseExpiry?: Maybe<Scalars['DateTime']['output']>;
  licenseFrontUrl?: Maybe<Scalars['String']['output']>;
  licenseNumber?: Maybe<Scalars['String']['output']>;
  ocrConfidence?: Maybe<Scalars['Float']['output']>;
  ocrFieldConfidence?: Maybe<Scalars['JSON']['output']>;
  ocrProcessorVersion?: Maybe<Scalars['String']['output']>;
  ocrReviewRequired: Scalars['Boolean']['output'];
  status: VerificationStatus;
  updatedAt: Scalars['DateTime']['output'];
  userId?: Maybe<Scalars['ID']['output']>;
};

export type DriverEligibilityStatus =
  | 'APPROVED'
  | 'PENDING'
  | 'REJECTED';

export type DriverRole =
  | 'ADDITIONAL'
  | 'PRIMARY';

export type DropRule = {
  __typename?: 'DropRule';
  enabled: Scalars['Boolean']['output'];
  fee: Scalars['Float']['output'];
  fromBranchId: Scalars['ID']['output'];
  id: Scalars['ID']['output'];
  toBranchId: Scalars['ID']['output'];
};

export type FleetMovementEvent = {
  __typename?: 'FleetMovementEvent';
  action: Scalars['String']['output'];
  actorId: Scalars['ID']['output'];
  carId: Scalars['ID']['output'];
  createdAt: Scalars['DateTime']['output'];
  fromBranchId?: Maybe<Scalars['ID']['output']>;
  id: Scalars['ID']['output'];
  toBranchId: Scalars['ID']['output'];
  transferId?: Maybe<Scalars['ID']['output']>;
};

export type FleetScheduleBooking = {
  __typename?: 'FleetScheduleBooking';
  carId: Scalars['ID']['output'];
  endDate: Scalars['DateTime']['output'];
  id: Scalars['ID']['output'];
  startDate: Scalars['DateTime']['output'];
  status: BookingStatus;
};

export type FuelType = {
  __typename?: 'FuelType';
  id: Scalars['ID']['output'];
  name: Scalars['String']['output'];
};

export type ImageInput = {
  publicId: Scalars['String']['input'];
  url: Scalars['String']['input'];
};

export type InspectionPhoto = {
  __typename?: 'InspectionPhoto';
  id: Scalars['ID']['output'];
  label?: Maybe<Scalars['String']['output']>;
  publicId?: Maybe<Scalars['String']['output']>;
  url: Scalars['String']['output'];
};

export type InspectionType =
  | 'PICKUP'
  | 'RETURN';

export type LoginInput = {
  email: Scalars['String']['input'];
  password: Scalars['String']['input'];
};

export type LoginPayload = {
  __typename?: 'LoginPayload';
  accessToken: Scalars['String']['output'];
  refreshToken: Scalars['String']['output'];
  user: User;
};

export type MaintenanceRecord = {
  __typename?: 'MaintenanceRecord';
  carId: Scalars['ID']['output'];
  completedAt?: Maybe<Scalars['DateTime']['output']>;
  createdAt: Scalars['DateTime']['output'];
  createdBy: Scalars['ID']['output'];
  id: Scalars['ID']['output'];
  notes?: Maybe<Scalars['String']['output']>;
  reason: Scalars['String']['output'];
  scheduledAt?: Maybe<Scalars['DateTime']['output']>;
  startedAt?: Maybe<Scalars['DateTime']['output']>;
  status: MaintenanceStatus;
};

export type MaintenanceStatus =
  | 'CANCELLED'
  | 'COMPLETED'
  | 'IN_PROGRESS'
  | 'SCHEDULED';

export type Mutation = {
  __typename?: 'Mutation';
  addBookingDriver: BookingDriver;
  addCar: Car;
  adminCreateBooking: Booking;
  adminRecordBookingPayment: Payment;
  adminRefundBookingPayment: Payment;
  adminUpdateBookingStatus: Booking;
  assignCarBranch: Scalars['Boolean']['output'];
  assignUserBranch: User;
  cancelBooking: Booking;
  changePassword: Scalars['Boolean']['output'];
  correctPrivateBookingDocument: Documents;
  createBooking: Booking;
  createBookingPaymentLink: BookingPaymentLink;
  createBrand: Brand;
  createCheckoutSession: CheckoutSession;
  createDocumentUploadTargets: Array<DocumentUploadTarget>;
  createFuelType: FuelType;
  createMaintenanceRecord: MaintenanceRecord;
  createModel: VehicleModel;
  createPaymentMethod: PaymentMethod;
  createVehicleImageUploadTargets: Array<VehicleImageUploadTarget>;
  createVehicleInspection: VehicleInspection;
  deleteBrand: Scalars['Boolean']['output'];
  deleteCar: Scalars['Boolean']['output'];
  deleteCarImage: Scalars['Boolean']['output'];
  deleteFuelType: Scalars['Boolean']['output'];
  deleteModel: Scalars['Boolean']['output'];
  deletePaymentMethod: Scalars['Boolean']['output'];
  deleteUser: Scalars['Boolean']['output'];
  extendBookingDates: Booking;
  login: LoginPayload;
  logout?: Maybe<Scalars['Boolean']['output']>;
  processAccountErasure: Scalars['Boolean']['output'];
  processPrivateBookingDocuments: Documents;
  publishConfigurationPolicy: ConfigurationPolicyVersion;
  recordPrivacyConsent: PrivacyConsentEvent;
  refreshTokens: RefreshTokensPayload;
  refundPayment: Payment;
  register: RegisterPayload;
  removeBookingDriver: Scalars['Boolean']['output'];
  requestAccountErasure: PrivacyRequest;
  requestDataExport: PrivacyRequest;
  requestVehicleTransfer: VehicleTransfer;
  resendOTP: ResendOtpPayload;
  reuseDocumentsForBooking: Documents;
  reviewBookingDriver: BookingDriver;
  reviewPrivateBookingDocuments: Documents;
  saveBranch: Branch;
  saveConfigurationPolicyDraft: ConfigurationPolicyVersion;
  saveDropRule: DropRule;
  savePrivateR2BookingDocuments: Documents;
  scheduleCarMaintenance: Car;
  setPrimaryImage: Car;
  transitionVehicleTransfer: VehicleTransfer;
  updateBooking: Booking;
  updateBrand: Brand;
  updateCar: Car;
  updateCarPricing: Car;
  updateCarStatus: Car;
  updateFuelType: FuelType;
  updateMaintenanceRecord: MaintenanceRecord;
  updateModel: VehicleModel;
  updateMyProfile: User;
  updatePaymentMethod: PaymentMethod;
  updateUserRole: User;
  uploadCarImages: Car;
  verifyOTP: VerifyOtpPayload;
};


export type MutationAddBookingDriverArgs = {
  bookingId: Scalars['ID']['input'];
  consent: Scalars['Boolean']['input'];
  dateOfBirth: Scalars['DateTime']['input'];
  email?: InputMaybe<Scalars['String']['input']>;
  fullName: Scalars['String']['input'];
  licenseCountry: Scalars['String']['input'];
  licenseDocumentId?: InputMaybe<Scalars['ID']['input']>;
  licenseExpiry: Scalars['DateTime']['input'];
  licenseNumber: Scalars['String']['input'];
  phone?: InputMaybe<Scalars['String']['input']>;
  role: DriverRole;
};


export type MutationAddCarArgs = {
  input: AddCarInput;
};


export type MutationAdminCreateBookingArgs = {
  input: CreateBookingInput;
};


export type MutationAdminRecordBookingPaymentArgs = {
  amount: Scalars['Float']['input'];
  bookingId: Scalars['ID']['input'];
  paymentMethodId: Scalars['ID']['input'];
};


export type MutationAdminRefundBookingPaymentArgs = {
  bookingId: Scalars['ID']['input'];
};


export type MutationAdminUpdateBookingStatusArgs = {
  id: Scalars['ID']['input'];
  status: BookingStatus;
};


export type MutationAssignCarBranchArgs = {
  branchId: Scalars['ID']['input'];
  carId: Scalars['ID']['input'];
};


export type MutationAssignUserBranchArgs = {
  branchId?: InputMaybe<Scalars['ID']['input']>;
  userId: Scalars['ID']['input'];
};


export type MutationCancelBookingArgs = {
  id: Scalars['ID']['input'];
};


export type MutationChangePasswordArgs = {
  currentPassword: Scalars['String']['input'];
  newPassword: Scalars['String']['input'];
};


export type MutationCorrectPrivateBookingDocumentArgs = {
  address?: InputMaybe<Scalars['String']['input']>;
  bookingId: Scalars['ID']['input'];
  idExpiry?: InputMaybe<Scalars['DateTime']['input']>;
  idNumber?: InputMaybe<Scalars['String']['input']>;
  licenseExpiry?: InputMaybe<Scalars['DateTime']['input']>;
  licenseNumber?: InputMaybe<Scalars['String']['input']>;
  reason: Scalars['String']['input'];
};


export type MutationCreateBookingArgs = {
  input: CreateBookingInput;
};


export type MutationCreateBookingPaymentLinkArgs = {
  bookingId: Scalars['ID']['input'];
};


export type MutationCreateBrandArgs = {
  name: Scalars['String']['input'];
};


export type MutationCreateCheckoutSessionArgs = {
  bookingId: Scalars['ID']['input'];
};


export type MutationCreateDocumentUploadTargetsArgs = {
  bookingId: Scalars['ID']['input'];
  files: Array<DocumentUploadRequestInput>;
};


export type MutationCreateFuelTypeArgs = {
  name: Scalars['String']['input'];
};


export type MutationCreateMaintenanceRecordArgs = {
  carId: Scalars['ID']['input'];
  notes?: InputMaybe<Scalars['String']['input']>;
  reason: Scalars['String']['input'];
  scheduledAt?: InputMaybe<Scalars['DateTime']['input']>;
};


export type MutationCreateModelArgs = {
  brandId: Scalars['ID']['input'];
  name: Scalars['String']['input'];
};


export type MutationCreatePaymentMethodArgs = {
  name: Scalars['String']['input'];
};


export type MutationCreateVehicleImageUploadTargetsArgs = {
  carId: Scalars['ID']['input'];
  files: Array<VehicleImageUploadRequestInput>;
};


export type MutationCreateVehicleInspectionArgs = {
  bookingId?: InputMaybe<Scalars['ID']['input']>;
  carId: Scalars['ID']['input'];
  fuelLevelPercent?: InputMaybe<Scalars['Int']['input']>;
  notes?: InputMaybe<Scalars['String']['input']>;
  odometerKm: Scalars['Int']['input'];
  photos?: InputMaybe<Array<ImageInput>>;
  type: InspectionType;
};


export type MutationDeleteBrandArgs = {
  id: Scalars['ID']['input'];
};


export type MutationDeleteCarArgs = {
  id: Scalars['ID']['input'];
};


export type MutationDeleteCarImageArgs = {
  imageId: Scalars['ID']['input'];
};


export type MutationDeleteFuelTypeArgs = {
  id: Scalars['ID']['input'];
};


export type MutationDeleteModelArgs = {
  id: Scalars['ID']['input'];
};


export type MutationDeletePaymentMethodArgs = {
  id: Scalars['ID']['input'];
};


export type MutationDeleteUserArgs = {
  id: Scalars['ID']['input'];
};


export type MutationExtendBookingDatesArgs = {
  id: Scalars['ID']['input'];
  newEndDate: Scalars['String']['input'];
};


export type MutationLoginArgs = {
  input: LoginInput;
};


export type MutationLogoutArgs = {
  refreshToken: Scalars['String']['input'];
};


export type MutationProcessAccountErasureArgs = {
  requestId: Scalars['ID']['input'];
  userId: Scalars['ID']['input'];
};


export type MutationProcessPrivateBookingDocumentsArgs = {
  bookingId: Scalars['ID']['input'];
};


export type MutationPublishConfigurationPolicyArgs = {
  key: ConfigurationPolicyKey;
  reason?: InputMaybe<Scalars['String']['input']>;
  version: Scalars['Int']['input'];
};


export type MutationRecordPrivacyConsentArgs = {
  granted: Scalars['Boolean']['input'];
  legalBasis: Scalars['String']['input'];
  policyVersion: Scalars['String']['input'];
  purpose: Scalars['String']['input'];
};


export type MutationRefreshTokensArgs = {
  refreshToken: Scalars['String']['input'];
};


export type MutationRefundPaymentArgs = {
  paymentId: Scalars['ID']['input'];
};


export type MutationRegisterArgs = {
  input: RegisterInput;
};


export type MutationRemoveBookingDriverArgs = {
  id: Scalars['ID']['input'];
};


export type MutationRequestVehicleTransferArgs = {
  carId: Scalars['ID']['input'];
  toBranchId: Scalars['ID']['input'];
};


export type MutationResendOtpArgs = {
  email: Scalars['String']['input'];
};


export type MutationReuseDocumentsForBookingArgs = {
  bookingId: Scalars['ID']['input'];
};


export type MutationReviewBookingDriverArgs = {
  id: Scalars['ID']['input'];
  rejectionReason?: InputMaybe<Scalars['String']['input']>;
  status: DriverEligibilityStatus;
};


export type MutationReviewPrivateBookingDocumentsArgs = {
  bookingId: Scalars['ID']['input'];
  decision: DocumentReviewDecision;
  reason?: InputMaybe<Scalars['String']['input']>;
};


export type MutationSaveBranchArgs = {
  id?: InputMaybe<Scalars['ID']['input']>;
  input: BranchInput;
};


export type MutationSaveConfigurationPolicyDraftArgs = {
  input: SaveConfigurationPolicyDraftInput;
};


export type MutationSaveDropRuleArgs = {
  enabled: Scalars['Boolean']['input'];
  fee: Scalars['Float']['input'];
  fromBranchId: Scalars['ID']['input'];
  toBranchId: Scalars['ID']['input'];
};


export type MutationSavePrivateR2BookingDocumentsArgs = {
  bookingId: Scalars['ID']['input'];
  keys: PrivateDocumentObjectKeysInput;
  saveToProfile: Scalars['Boolean']['input'];
};


export type MutationScheduleCarMaintenanceArgs = {
  id: Scalars['ID']['input'];
};


export type MutationSetPrimaryImageArgs = {
  carId: Scalars['ID']['input'];
  imageId: Scalars['ID']['input'];
};


export type MutationTransitionVehicleTransferArgs = {
  action: Scalars['String']['input'];
  id: Scalars['ID']['input'];
};


export type MutationUpdateBookingArgs = {
  id: Scalars['ID']['input'];
  input: UpdateBookingInput;
};


export type MutationUpdateBrandArgs = {
  id: Scalars['ID']['input'];
  name: Scalars['String']['input'];
};


export type MutationUpdateCarArgs = {
  id: Scalars['ID']['input'];
  input: UpdateCarInput;
};


export type MutationUpdateCarPricingArgs = {
  basePrice: Scalars['Float']['input'];
  id: Scalars['ID']['input'];
};


export type MutationUpdateCarStatusArgs = {
  id: Scalars['ID']['input'];
  status: CarStatus;
};


export type MutationUpdateFuelTypeArgs = {
  id: Scalars['ID']['input'];
  name: Scalars['String']['input'];
};


export type MutationUpdateMaintenanceRecordArgs = {
  id: Scalars['ID']['input'];
  notes?: InputMaybe<Scalars['String']['input']>;
  status: MaintenanceStatus;
};


export type MutationUpdateModelArgs = {
  brandId?: InputMaybe<Scalars['ID']['input']>;
  id: Scalars['ID']['input'];
  name?: InputMaybe<Scalars['String']['input']>;
};


export type MutationUpdateMyProfileArgs = {
  input: UpdateProfileInput;
};


export type MutationUpdatePaymentMethodArgs = {
  id: Scalars['ID']['input'];
  name: Scalars['String']['input'];
};


export type MutationUpdateUserRoleArgs = {
  id: Scalars['ID']['input'];
  role: Role;
};


export type MutationUploadCarImagesArgs = {
  carId: Scalars['ID']['input'];
  images: Array<ImageInput>;
  setPrimary?: InputMaybe<Scalars['Boolean']['input']>;
};


export type MutationVerifyOtpArgs = {
  email: Scalars['String']['input'];
  otp: Scalars['String']['input'];
};

export type PageInfo = {
  __typename?: 'PageInfo';
  currentPage: Scalars['Int']['output'];
  hasNextPage: Scalars['Boolean']['output'];
  hasPreviousPage: Scalars['Boolean']['output'];
  totalCount: Scalars['Int']['output'];
  totalPages: Scalars['Int']['output'];
};

export type PaginatedBookings = {
  __typename?: 'PaginatedBookings';
  items: Array<Booking>;
  pageInfo: PageInfo;
};

export type PaginatedCars = {
  __typename?: 'PaginatedCars';
  items: Array<Car>;
  pageInfo: PageInfo;
};

export type PaginatedPayments = {
  __typename?: 'PaginatedPayments';
  items: Array<Payment>;
  pageInfo: PageInfo;
};

export type PaginatedUsers = {
  __typename?: 'PaginatedUsers';
  items: Array<User>;
  pageInfo: PageInfo;
};

export type PaginationInput = {
  page?: InputMaybe<Scalars['Int']['input']>;
  pageSize?: InputMaybe<Scalars['Int']['input']>;
  search?: InputMaybe<Scalars['String']['input']>;
};

export type Payment = {
  __typename?: 'Payment';
  amount: Scalars['Float']['output'];
  bookingId: Scalars['ID']['output'];
  createdAt: Scalars['DateTime']['output'];
  id: Scalars['ID']['output'];
  paymentMethod?: Maybe<PaymentMethod>;
  refundPolicy?: Maybe<Scalars['String']['output']>;
  refundedAmount: Scalars['Float']['output'];
  refundedAt?: Maybe<Scalars['DateTime']['output']>;
  status: PaymentStatus;
  stripeId?: Maybe<Scalars['String']['output']>;
  updatedAt: Scalars['DateTime']['output'];
};

export type PaymentMethod = {
  __typename?: 'PaymentMethod';
  id: Scalars['ID']['output'];
  name: Scalars['String']['output'];
};

export type PaymentStatus =
  | 'FAILED'
  | 'PAID'
  | 'PARTIALLY_REFUNDED'
  | 'PENDING'
  | 'REFUNDED';

export type PrivacyConsentEvent = {
  __typename?: 'PrivacyConsentEvent';
  createdAt: Scalars['DateTime']['output'];
  grantedAt?: Maybe<Scalars['DateTime']['output']>;
  id: Scalars['ID']['output'];
  legalBasis: Scalars['String']['output'];
  policyVersion: Scalars['String']['output'];
  purpose: Scalars['String']['output'];
  revokedAt?: Maybe<Scalars['DateTime']['output']>;
};

export type PrivacyRequest = {
  __typename?: 'PrivacyRequest';
  id: Scalars['ID']['output'];
  processedAt?: Maybe<Scalars['DateTime']['output']>;
  processedBy?: Maybe<Scalars['ID']['output']>;
  rejectionReason?: Maybe<Scalars['String']['output']>;
  requestedAt: Scalars['DateTime']['output'];
  result?: Maybe<Scalars['JSON']['output']>;
  status: PrivacyRequestStatus;
  type: PrivacyRequestType;
  userId?: Maybe<Scalars['ID']['output']>;
};

export type PrivacyRequestStatus =
  | 'COMPLETED'
  | 'PROCESSING'
  | 'REJECTED'
  | 'REQUESTED';

export type PrivacyRequestType =
  | 'ERASURE'
  | 'EXPORT';

export type PrivateDocumentObjectKeysInput = {
  addressProofKey: Scalars['String']['input'];
  idCardBackKey: Scalars['String']['input'];
  idCardFrontKey: Scalars['String']['input'];
  licenseBackKey: Scalars['String']['input'];
  licenseFrontKey: Scalars['String']['input'];
};

export type PrivateDocumentReview = {
  __typename?: 'PrivateDocumentReview';
  address?: Maybe<Scalars['String']['output']>;
  addressProofDownloadUrl: Scalars['String']['output'];
  age?: Maybe<Scalars['Int']['output']>;
  id: Scalars['ID']['output'];
  idCardBackDownloadUrl: Scalars['String']['output'];
  idCardFrontDownloadUrl: Scalars['String']['output'];
  idExpiry?: Maybe<Scalars['DateTime']['output']>;
  idNumber?: Maybe<Scalars['String']['output']>;
  licenseBackDownloadUrl: Scalars['String']['output'];
  licenseExpiry?: Maybe<Scalars['DateTime']['output']>;
  licenseFrontDownloadUrl: Scalars['String']['output'];
  licenseNumber?: Maybe<Scalars['String']['output']>;
  ocrConfidence?: Maybe<Scalars['Float']['output']>;
  ocrFieldConfidence?: Maybe<Scalars['JSON']['output']>;
  ocrProcessedAt?: Maybe<Scalars['DateTime']['output']>;
  ocrProcessorVersion?: Maybe<Scalars['String']['output']>;
  ocrReviewRequired: Scalars['Boolean']['output'];
  status: VerificationStatus;
};

export type Query = {
  __typename?: 'Query';
  adminReports: AdminReports;
  availableCars: PaginatedCars;
  booking?: Maybe<Booking>;
  bookingDocuments?: Maybe<Documents>;
  bookingDrivers: Array<BookingDriver>;
  bookingQuote: BookingQuote;
  bookings: PaginatedBookings;
  branches: Array<Branch>;
  brands: Array<Brand>;
  car?: Maybe<Car>;
  carAvailabilityCalendar: Array<CalendarDay>;
  carInspections: Array<VehicleInspection>;
  carMaintenance: Array<MaintenanceRecord>;
  cars: PaginatedCars;
  carsByStatus: PaginatedCars;
  configurationAuditEvents: Array<ConfigurationAuditEvent>;
  configurationPolicies: Array<ConfigurationPolicy>;
  configurationPolicyHistory: Array<ConfigurationPolicyVersion>;
  dashboardStats: DashboardStats;
  dropRules: Array<DropRule>;
  exportMyData: Scalars['JSON']['output'];
  fleetMovementEvents: Array<FleetMovementEvent>;
  fleetSchedule: Array<FleetScheduleBooking>;
  fuelTypes: Array<FuelType>;
  hasApprovedDocuments: DocumentReuseStatus;
  isEmailAvailable: Scalars['Boolean']['output'];
  me?: Maybe<User>;
  models: Array<VehicleModel>;
  myBookings: PaginatedBookings;
  myPayments: PaginatedPayments;
  myPrivacyConsents: Array<PrivacyConsentEvent>;
  myPrivacyRequests: Array<PrivacyRequest>;
  payment?: Maybe<Payment>;
  paymentByBooking?: Maybe<Payment>;
  paymentMethods: Array<PaymentMethod>;
  payments: PaginatedPayments;
  privacyRequests: Array<PrivacyRequest>;
  privateBookingDocumentReview: PrivateDocumentReview;
  refundPreview?: Maybe<RefundPreview>;
  user?: Maybe<User>;
  users: PaginatedUsers;
  vehicleOperationAudit: Array<VehicleOperationAuditEvent>;
  vehicleTransfers: Array<VehicleTransfer>;
};


export type QueryAdminReportsArgs = {
  filter?: InputMaybe<AdminReportFilterInput>;
};


export type QueryAvailableCarsArgs = {
  endDate: Scalars['String']['input'];
  filter?: InputMaybe<CarFilterInput>;
  pagination?: InputMaybe<PaginationInput>;
  startDate: Scalars['String']['input'];
};


export type QueryBookingArgs = {
  id: Scalars['ID']['input'];
};


export type QueryBookingDocumentsArgs = {
  bookingId: Scalars['ID']['input'];
};


export type QueryBookingDriversArgs = {
  bookingId: Scalars['ID']['input'];
};


export type QueryBookingQuoteArgs = {
  carId: Scalars['ID']['input'];
  endDate: Scalars['String']['input'];
  pickupBranchId?: InputMaybe<Scalars['ID']['input']>;
  returnBranchId?: InputMaybe<Scalars['ID']['input']>;
  startDate: Scalars['String']['input'];
  type?: InputMaybe<BookingType>;
};


export type QueryBookingsArgs = {
  filter?: InputMaybe<BookingFilterInput>;
  pagination?: InputMaybe<PaginationInput>;
};


export type QueryCarArgs = {
  id: Scalars['ID']['input'];
};


export type QueryCarAvailabilityCalendarArgs = {
  carId: Scalars['ID']['input'];
  month: Scalars['Int']['input'];
  year: Scalars['Int']['input'];
};


export type QueryCarInspectionsArgs = {
  carId: Scalars['ID']['input'];
};


export type QueryCarMaintenanceArgs = {
  carId: Scalars['ID']['input'];
};


export type QueryCarsArgs = {
  filter?: InputMaybe<CarFilterInput>;
  pagination?: InputMaybe<PaginationInput>;
};


export type QueryCarsByStatusArgs = {
  pagination?: InputMaybe<PaginationInput>;
  status: CarStatus;
};


export type QueryConfigurationAuditEventsArgs = {
  limit?: InputMaybe<Scalars['Int']['input']>;
};


export type QueryConfigurationPolicyHistoryArgs = {
  key: ConfigurationPolicyKey;
};


export type QueryFleetMovementEventsArgs = {
  carId: Scalars['ID']['input'];
};


export type QueryFleetScheduleArgs = {
  carIds: Array<Scalars['ID']['input']>;
  endDate: Scalars['DateTime']['input'];
  startDate: Scalars['DateTime']['input'];
};


export type QueryIsEmailAvailableArgs = {
  email: Scalars['String']['input'];
};


export type QueryMyBookingsArgs = {
  pagination?: InputMaybe<PaginationInput>;
};


export type QueryMyPaymentsArgs = {
  pagination?: InputMaybe<PaginationInput>;
};


export type QueryPaymentArgs = {
  id: Scalars['ID']['input'];
};


export type QueryPaymentByBookingArgs = {
  bookingId: Scalars['ID']['input'];
};


export type QueryPaymentsArgs = {
  pagination?: InputMaybe<PaginationInput>;
};


export type QueryPrivacyRequestsArgs = {
  status?: InputMaybe<PrivacyRequestStatus>;
};


export type QueryPrivateBookingDocumentReviewArgs = {
  bookingId: Scalars['ID']['input'];
};


export type QueryRefundPreviewArgs = {
  bookingId: Scalars['ID']['input'];
};


export type QueryUserArgs = {
  id: Scalars['ID']['input'];
};


export type QueryUsersArgs = {
  pagination?: InputMaybe<PaginationInput>;
};


export type QueryVehicleOperationAuditArgs = {
  carId: Scalars['ID']['input'];
};

export type RefreshTokensPayload = {
  __typename?: 'RefreshTokensPayload';
  accessToken: Scalars['String']['output'];
  refreshToken: Scalars['String']['output'];
};

export type RefundPreview = {
  __typename?: 'RefundPreview';
  hoursUntilPickup: Scalars['Float']['output'];
  keepAmount: Scalars['Float']['output'];
  policy: Scalars['String']['output'];
  refundAmount: Scalars['Float']['output'];
};

export type RegisterInput = {
  email: Scalars['String']['input'];
  password: Scalars['String']['input'];
  phoneNumber?: InputMaybe<Scalars['String']['input']>;
};

export type RegisterPayload = {
  __typename?: 'RegisterPayload';
  email: Scalars['String']['output'];
  message: Scalars['String']['output'];
};

export type ResendOtpPayload = {
  __typename?: 'ResendOTPPayload';
  expiresAt: Scalars['DateTime']['output'];
  message: Scalars['String']['output'];
  success: Scalars['Boolean']['output'];
};

export type Role =
  | 'ADMIN'
  | 'CUSTOMER'
  | 'STAFF'
  | 'SUPER_ADMIN';

export type SaveConfigurationPolicyDraftInput = {
  effectiveFrom?: InputMaybe<Scalars['DateTime']['input']>;
  key: ConfigurationPolicyKey;
  reason?: InputMaybe<Scalars['String']['input']>;
  value: Scalars['JSON']['input'];
};

export type UpdateBookingInput = {
  guestName?: InputMaybe<Scalars['String']['input']>;
  guestPhone?: InputMaybe<Scalars['String']['input']>;
  notes?: InputMaybe<Scalars['String']['input']>;
};

export type UpdateCarInput = {
  basePrice?: InputMaybe<Scalars['Float']['input']>;
  fuelTypeId?: InputMaybe<Scalars['ID']['input']>;
  plateNumber?: InputMaybe<Scalars['String']['input']>;
  primaryImage?: InputMaybe<ImageInput>;
};

export type UpdateProfileInput = {
  phoneNumber?: InputMaybe<Scalars['String']['input']>;
};

export type User = {
  __typename?: 'User';
  bookings: Array<Booking>;
  branch?: Maybe<Branch>;
  branchId?: Maybe<Scalars['ID']['output']>;
  documents?: Maybe<Documents>;
  email: Scalars['String']['output'];
  emailVerified: Scalars['Boolean']['output'];
  fullName?: Maybe<Scalars['String']['output']>;
  id: Scalars['ID']['output'];
  phoneNumber?: Maybe<Scalars['String']['output']>;
  role: Role;
};

export type VehicleImageUploadRequestInput = {
  contentType: Scalars['String']['input'];
  fileName: Scalars['String']['input'];
  size: Scalars['Int']['input'];
};

export type VehicleImageUploadTarget = {
  __typename?: 'VehicleImageUploadTarget';
  expiresAt: Scalars['DateTime']['output'];
  key: Scalars['String']['output'];
  publicUrl: Scalars['String']['output'];
  uploadUrl: Scalars['String']['output'];
};

export type VehicleInspection = {
  __typename?: 'VehicleInspection';
  bookingId?: Maybe<Scalars['ID']['output']>;
  carId: Scalars['ID']['output'];
  createdAt: Scalars['DateTime']['output'];
  createdBy: Scalars['ID']['output'];
  fuelLevelPercent?: Maybe<Scalars['Int']['output']>;
  id: Scalars['ID']['output'];
  notes?: Maybe<Scalars['String']['output']>;
  odometerKm: Scalars['Int']['output'];
  photos: Array<InspectionPhoto>;
  type: InspectionType;
};

export type VehicleModel = {
  __typename?: 'VehicleModel';
  brand: Brand;
  id: Scalars['ID']['output'];
  name: Scalars['String']['output'];
};

export type VehicleOperationAuditEvent = {
  __typename?: 'VehicleOperationAuditEvent';
  action: Scalars['String']['output'];
  actorId: Scalars['ID']['output'];
  carId: Scalars['ID']['output'];
  createdAt: Scalars['DateTime']['output'];
  id: Scalars['ID']['output'];
  metadata?: Maybe<Scalars['JSON']['output']>;
};

export type VehicleTransfer = {
  __typename?: 'VehicleTransfer';
  carId: Scalars['ID']['output'];
  createdAt: Scalars['DateTime']['output'];
  dispatchedBy?: Maybe<Scalars['ID']['output']>;
  fromBranchId: Scalars['ID']['output'];
  id: Scalars['ID']['output'];
  receivedBy?: Maybe<Scalars['ID']['output']>;
  requestedBy: Scalars['ID']['output'];
  status: Scalars['String']['output'];
  toBranchId: Scalars['ID']['output'];
};

export type VerificationStatus =
  | 'APPROVED'
  | 'EXPIRED'
  | 'MANUAL_REVIEW'
  | 'OCR_PROCESSING'
  | 'PENDING'
  | 'REJECTED'
  | 'UPLOADED';

export type VerifyOtpPayload = {
  __typename?: 'VerifyOTPPayload';
  message: Scalars['String']['output'];
  success: Scalars['Boolean']['output'];
};

export type WithIndex<TObject> = TObject & Record<string, any>;
export type ResolversObject<TObject> = WithIndex<TObject>;

export type ResolverTypeWrapper<T> = Promise<T> | T;


export type ResolverWithResolve<TResult, TParent, TContext, TArgs> = {
  resolve: ResolverFn<TResult, TParent, TContext, TArgs>;
};
export type Resolver<TResult, TParent = Record<PropertyKey, never>, TContext = Record<PropertyKey, never>, TArgs = Record<PropertyKey, never>> = ResolverFn<TResult, TParent, TContext, TArgs> | ResolverWithResolve<TResult, TParent, TContext, TArgs>;

export type ResolverFn<TResult, TParent, TContext, TArgs> = (
  parent: TParent,
  args: TArgs,
  context: TContext,
  info: GraphQLResolveInfo
) => Promise<TResult> | TResult;

export type SubscriptionSubscribeFn<TResult, TParent, TContext, TArgs> = (
  parent: TParent,
  args: TArgs,
  context: TContext,
  info: GraphQLResolveInfo
) => AsyncIterable<TResult> | Promise<AsyncIterable<TResult>>;

export type SubscriptionResolveFn<TResult, TParent, TContext, TArgs> = (
  parent: TParent,
  args: TArgs,
  context: TContext,
  info: GraphQLResolveInfo
) => TResult | Promise<TResult>;

export interface SubscriptionSubscriberObject<TResult, TKey extends string, TParent, TContext, TArgs> {
  subscribe: SubscriptionSubscribeFn<{ [key in TKey]: TResult }, TParent, TContext, TArgs>;
  resolve?: SubscriptionResolveFn<TResult, { [key in TKey]: TResult }, TContext, TArgs>;
}

export interface SubscriptionResolverObject<TResult, TParent, TContext, TArgs> {
  subscribe: SubscriptionSubscribeFn<any, TParent, TContext, TArgs>;
  resolve: SubscriptionResolveFn<TResult, any, TContext, TArgs>;
}

export type SubscriptionObject<TResult, TKey extends string, TParent, TContext, TArgs> =
  | SubscriptionSubscriberObject<TResult, TKey, TParent, TContext, TArgs>
  | SubscriptionResolverObject<TResult, TParent, TContext, TArgs>;

export type SubscriptionResolver<TResult, TKey extends string, TParent = Record<PropertyKey, never>, TContext = Record<PropertyKey, never>, TArgs = Record<PropertyKey, never>> =
  | ((...args: any[]) => SubscriptionObject<TResult, TKey, TParent, TContext, TArgs>)
  | SubscriptionObject<TResult, TKey, TParent, TContext, TArgs>;

export type TypeResolveFn<TTypes, TParent = Record<PropertyKey, never>, TContext = Record<PropertyKey, never>> = (
  parent: TParent,
  context: TContext,
  info: GraphQLResolveInfo
) => Maybe<TTypes> | Promise<Maybe<TTypes>>;

export type IsTypeOfResolverFn<T = Record<PropertyKey, never>, TContext = Record<PropertyKey, never>> = (obj: T, context: TContext, info: GraphQLResolveInfo) => boolean | Promise<boolean>;

export type NextResolverFn<T> = () => Promise<T>;

export type DirectiveResolverFn<TResult = Record<PropertyKey, never>, TParent = Record<PropertyKey, never>, TContext = Record<PropertyKey, never>, TArgs = Record<PropertyKey, never>> = (
  next: NextResolverFn<TResult>,
  parent: TParent,
  args: TArgs,
  context: TContext,
  info: GraphQLResolveInfo
) => TResult | Promise<TResult>;





/** Mapping between all available schema types and the resolvers types */
export type ResolversTypes = ResolversObject<{
  AddCarInput: AddCarInput;
  AdminBookingLane: AdminBookingLane;
  AdminDashboardBooking: ResolverTypeWrapper<Omit<AdminDashboardBooking, 'car' | 'user'> & { car: ResolversTypes['AdminDashboardCar'], user?: Maybe<ResolversTypes['User']> }>;
  AdminDashboardCar: ResolverTypeWrapper<Omit<AdminDashboardCar, 'model'> & { model: ResolversTypes['VehicleModel'] }>;
  AdminReportBookingLanes: ResolverTypeWrapper<AdminReportBookingLanes>;
  AdminReportFilterInput: AdminReportFilterInput;
  AdminReportMoneyMetric: ResolverTypeWrapper<AdminReportMoneyMetric>;
  AdminReportPaymentMethod: ResolverTypeWrapper<AdminReportPaymentMethod>;
  AdminReportStatusBreakdown: ResolverTypeWrapper<AdminReportStatusBreakdown>;
  AdminReports: ResolverTypeWrapper<AdminReports>;
  Booking: ResolverTypeWrapper<BookingWithRelations>;
  BookingDriver: ResolverTypeWrapper<BookingDriver>;
  BookingFilterInput: BookingFilterInput;
  BookingPaymentLink: ResolverTypeWrapper<BookingPaymentLink>;
  BookingQuote: ResolverTypeWrapper<BookingQuote>;
  BookingStatus: BookingStatus;
  BookingType: BookingType;
  Boolean: ResolverTypeWrapper<Scalars['Boolean']['output']>;
  Branch: ResolverTypeWrapper<Branch>;
  BranchInput: BranchInput;
  Brand: ResolverTypeWrapper<Brand>;
  CalendarDay: ResolverTypeWrapper<CalendarDay>;
  Car: ResolverTypeWrapper<CarWithRelations>;
  CarFilterInput: CarFilterInput;
  CarImage: ResolverTypeWrapper<CarImage>;
  CarStatus: CarStatus;
  CheckoutSession: ResolverTypeWrapper<CheckoutSession>;
  ConfigurationAuditEvent: ResolverTypeWrapper<ConfigurationAuditEvent>;
  ConfigurationPolicy: ResolverTypeWrapper<ConfigurationPolicy>;
  ConfigurationPolicyCategory: ConfigurationPolicyCategory;
  ConfigurationPolicyKey: ConfigurationPolicyKey;
  ConfigurationPolicyStatus: ConfigurationPolicyStatus;
  ConfigurationPolicyVersion: ResolverTypeWrapper<ConfigurationPolicyVersion>;
  CreateBookingInput: CreateBookingInput;
  DashboardStats: ResolverTypeWrapper<Omit<DashboardStats, 'recentBookings'> & { recentBookings: Array<ResolversTypes['AdminDashboardBooking']> }>;
  DateTime: ResolverTypeWrapper<Scalars['DateTime']['output']>;
  DocumentReuseStatus: ResolverTypeWrapper<Omit<DocumentReuseStatus, 'documents'> & { documents?: Maybe<ResolversTypes['Documents']> }>;
  DocumentReviewDecision: DocumentReviewDecision;
  DocumentUploadField: DocumentUploadField;
  DocumentUploadRequestInput: DocumentUploadRequestInput;
  DocumentUploadTarget: ResolverTypeWrapper<DocumentUploadTarget>;
  Documents: ResolverTypeWrapper<PrismaDocuments>;
  DriverEligibilityStatus: DriverEligibilityStatus;
  DriverRole: DriverRole;
  DropRule: ResolverTypeWrapper<DropRule>;
  FleetMovementEvent: ResolverTypeWrapper<FleetMovementEvent>;
  FleetScheduleBooking: ResolverTypeWrapper<FleetScheduleBooking>;
  Float: ResolverTypeWrapper<Scalars['Float']['output']>;
  FuelType: ResolverTypeWrapper<FuelType>;
  ID: ResolverTypeWrapper<Scalars['ID']['output']>;
  ImageInput: ImageInput;
  InspectionPhoto: ResolverTypeWrapper<InspectionPhoto>;
  InspectionType: InspectionType;
  Int: ResolverTypeWrapper<Scalars['Int']['output']>;
  JSON: ResolverTypeWrapper<Scalars['JSON']['output']>;
  LoginInput: LoginInput;
  LoginPayload: ResolverTypeWrapper<Omit<LoginPayload, 'user'> & { user: ResolversTypes['User'] }>;
  MaintenanceRecord: ResolverTypeWrapper<MaintenanceRecord>;
  MaintenanceStatus: MaintenanceStatus;
  Mutation: ResolverTypeWrapper<Record<PropertyKey, never>>;
  PageInfo: ResolverTypeWrapper<PageInfo>;
  PaginatedBookings: ResolverTypeWrapper<Omit<PaginatedBookings, 'items'> & { items: Array<ResolversTypes['Booking']> }>;
  PaginatedCars: ResolverTypeWrapper<Omit<PaginatedCars, 'items'> & { items: Array<ResolversTypes['Car']> }>;
  PaginatedPayments: ResolverTypeWrapper<Omit<PaginatedPayments, 'items'> & { items: Array<ResolversTypes['Payment']> }>;
  PaginatedUsers: ResolverTypeWrapper<Omit<PaginatedUsers, 'items'> & { items: Array<ResolversTypes['User']> }>;
  PaginationInput: PaginationInput;
  Payment: ResolverTypeWrapper<PaymentWithMethod>;
  PaymentMethod: ResolverTypeWrapper<PaymentMethod>;
  PaymentStatus: PaymentStatus;
  PrivacyConsentEvent: ResolverTypeWrapper<PrivacyConsentEvent>;
  PrivacyRequest: ResolverTypeWrapper<PrivacyRequest>;
  PrivacyRequestStatus: PrivacyRequestStatus;
  PrivacyRequestType: PrivacyRequestType;
  PrivateDocumentObjectKeysInput: PrivateDocumentObjectKeysInput;
  PrivateDocumentReview: ResolverTypeWrapper<PrivateDocumentReview>;
  Query: ResolverTypeWrapper<Record<PropertyKey, never>>;
  RefreshTokensPayload: ResolverTypeWrapper<RefreshTokensPayload>;
  RefundPreview: ResolverTypeWrapper<RefundPreview>;
  RegisterInput: RegisterInput;
  RegisterPayload: ResolverTypeWrapper<RegisterPayload>;
  ResendOTPPayload: ResolverTypeWrapper<ResendOtpPayload>;
  Role: Role;
  SaveConfigurationPolicyDraftInput: SaveConfigurationPolicyDraftInput;
  String: ResolverTypeWrapper<Scalars['String']['output']>;
  UpdateBookingInput: UpdateBookingInput;
  UpdateCarInput: UpdateCarInput;
  UpdateProfileInput: UpdateProfileInput;
  Upload: ResolverTypeWrapper<Scalars['Upload']['output']>;
  User: ResolverTypeWrapper<UserWithRelations>;
  VehicleImageUploadRequestInput: VehicleImageUploadRequestInput;
  VehicleImageUploadTarget: ResolverTypeWrapper<VehicleImageUploadTarget>;
  VehicleInspection: ResolverTypeWrapper<VehicleInspection>;
  VehicleModel: ResolverTypeWrapper<ModelWithBrand>;
  VehicleOperationAuditEvent: ResolverTypeWrapper<VehicleOperationAuditEvent>;
  VehicleTransfer: ResolverTypeWrapper<VehicleTransfer>;
  VerificationStatus: VerificationStatus;
  VerifyOTPPayload: ResolverTypeWrapper<VerifyOtpPayload>;
}>;

/** Mapping between all available schema types and the resolvers parents */
export type ResolversParentTypes = ResolversObject<{
  AddCarInput: AddCarInput;
  AdminDashboardBooking: Omit<AdminDashboardBooking, 'car' | 'user'> & { car: ResolversParentTypes['AdminDashboardCar'], user?: Maybe<ResolversParentTypes['User']> };
  AdminDashboardCar: Omit<AdminDashboardCar, 'model'> & { model: ResolversParentTypes['VehicleModel'] };
  AdminReportBookingLanes: AdminReportBookingLanes;
  AdminReportFilterInput: AdminReportFilterInput;
  AdminReportMoneyMetric: AdminReportMoneyMetric;
  AdminReportPaymentMethod: AdminReportPaymentMethod;
  AdminReportStatusBreakdown: AdminReportStatusBreakdown;
  AdminReports: AdminReports;
  Booking: BookingWithRelations;
  BookingDriver: BookingDriver;
  BookingFilterInput: BookingFilterInput;
  BookingPaymentLink: BookingPaymentLink;
  BookingQuote: BookingQuote;
  Boolean: Scalars['Boolean']['output'];
  Branch: Branch;
  BranchInput: BranchInput;
  Brand: Brand;
  CalendarDay: CalendarDay;
  Car: CarWithRelations;
  CarFilterInput: CarFilterInput;
  CarImage: CarImage;
  CheckoutSession: CheckoutSession;
  ConfigurationAuditEvent: ConfigurationAuditEvent;
  ConfigurationPolicy: ConfigurationPolicy;
  ConfigurationPolicyVersion: ConfigurationPolicyVersion;
  CreateBookingInput: CreateBookingInput;
  DashboardStats: Omit<DashboardStats, 'recentBookings'> & { recentBookings: Array<ResolversParentTypes['AdminDashboardBooking']> };
  DateTime: Scalars['DateTime']['output'];
  DocumentReuseStatus: Omit<DocumentReuseStatus, 'documents'> & { documents?: Maybe<ResolversParentTypes['Documents']> };
  DocumentUploadRequestInput: DocumentUploadRequestInput;
  DocumentUploadTarget: DocumentUploadTarget;
  Documents: PrismaDocuments;
  DropRule: DropRule;
  FleetMovementEvent: FleetMovementEvent;
  FleetScheduleBooking: FleetScheduleBooking;
  Float: Scalars['Float']['output'];
  FuelType: FuelType;
  ID: Scalars['ID']['output'];
  ImageInput: ImageInput;
  InspectionPhoto: InspectionPhoto;
  Int: Scalars['Int']['output'];
  JSON: Scalars['JSON']['output'];
  LoginInput: LoginInput;
  LoginPayload: Omit<LoginPayload, 'user'> & { user: ResolversParentTypes['User'] };
  MaintenanceRecord: MaintenanceRecord;
  Mutation: Record<PropertyKey, never>;
  PageInfo: PageInfo;
  PaginatedBookings: Omit<PaginatedBookings, 'items'> & { items: Array<ResolversParentTypes['Booking']> };
  PaginatedCars: Omit<PaginatedCars, 'items'> & { items: Array<ResolversParentTypes['Car']> };
  PaginatedPayments: Omit<PaginatedPayments, 'items'> & { items: Array<ResolversParentTypes['Payment']> };
  PaginatedUsers: Omit<PaginatedUsers, 'items'> & { items: Array<ResolversParentTypes['User']> };
  PaginationInput: PaginationInput;
  Payment: PaymentWithMethod;
  PaymentMethod: PaymentMethod;
  PrivacyConsentEvent: PrivacyConsentEvent;
  PrivacyRequest: PrivacyRequest;
  PrivateDocumentObjectKeysInput: PrivateDocumentObjectKeysInput;
  PrivateDocumentReview: PrivateDocumentReview;
  Query: Record<PropertyKey, never>;
  RefreshTokensPayload: RefreshTokensPayload;
  RefundPreview: RefundPreview;
  RegisterInput: RegisterInput;
  RegisterPayload: RegisterPayload;
  ResendOTPPayload: ResendOtpPayload;
  SaveConfigurationPolicyDraftInput: SaveConfigurationPolicyDraftInput;
  String: Scalars['String']['output'];
  UpdateBookingInput: UpdateBookingInput;
  UpdateCarInput: UpdateCarInput;
  UpdateProfileInput: UpdateProfileInput;
  Upload: Scalars['Upload']['output'];
  User: UserWithRelations;
  VehicleImageUploadRequestInput: VehicleImageUploadRequestInput;
  VehicleImageUploadTarget: VehicleImageUploadTarget;
  VehicleInspection: VehicleInspection;
  VehicleModel: ModelWithBrand;
  VehicleOperationAuditEvent: VehicleOperationAuditEvent;
  VehicleTransfer: VehicleTransfer;
  VerifyOTPPayload: VerifyOtpPayload;
}>;

export type AdminDashboardBookingResolvers<ContextType = GraphQLContext, ParentType extends ResolversParentTypes['AdminDashboardBooking'] = ResolversParentTypes['AdminDashboardBooking']> = ResolversObject<{
  car?: Resolver<ResolversTypes['AdminDashboardCar'], ParentType, ContextType>;
  createdAt?: Resolver<ResolversTypes['DateTime'], ParentType, ContextType>;
  guestEmail?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  guestName?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  guestPhone?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  id?: Resolver<ResolversTypes['ID'], ParentType, ContextType>;
  isWalkIn?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType>;
  reminderSentAt?: Resolver<Maybe<ResolversTypes['DateTime']>, ParentType, ContextType>;
  status?: Resolver<ResolversTypes['BookingStatus'], ParentType, ContextType>;
  totalPrice?: Resolver<ResolversTypes['Float'], ParentType, ContextType>;
  user?: Resolver<Maybe<ResolversTypes['User']>, ParentType, ContextType>;
}>;

export type AdminDashboardCarResolvers<ContextType = GraphQLContext, ParentType extends ResolversParentTypes['AdminDashboardCar'] = ResolversParentTypes['AdminDashboardCar']> = ResolversObject<{
  brand?: Resolver<ResolversTypes['Brand'], ParentType, ContextType>;
  model?: Resolver<ResolversTypes['VehicleModel'], ParentType, ContextType>;
}>;

export type AdminReportBookingLanesResolvers<ContextType = GraphQLContext, ParentType extends ResolversParentTypes['AdminReportBookingLanes'] = ResolversParentTypes['AdminReportBookingLanes']> = ResolversObject<{
  courtesy?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  online?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  onsite?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
}>;

export type AdminReportMoneyMetricResolvers<ContextType = GraphQLContext, ParentType extends ResolversParentTypes['AdminReportMoneyMetric'] = ResolversParentTypes['AdminReportMoneyMetric']> = ResolversObject<{
  amount?: Resolver<ResolversTypes['Float'], ParentType, ContextType>;
  count?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
}>;

export type AdminReportPaymentMethodResolvers<ContextType = GraphQLContext, ParentType extends ResolversParentTypes['AdminReportPaymentMethod'] = ResolversParentTypes['AdminReportPaymentMethod']> = ResolversObject<{
  amount?: Resolver<ResolversTypes['Float'], ParentType, ContextType>;
  count?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  id?: Resolver<Maybe<ResolversTypes['ID']>, ParentType, ContextType>;
  name?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
}>;

export type AdminReportStatusBreakdownResolvers<ContextType = GraphQLContext, ParentType extends ResolversParentTypes['AdminReportStatusBreakdown'] = ResolversParentTypes['AdminReportStatusBreakdown']> = ResolversObject<{
  cancelled?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  completed?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  confirmed?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  expired?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  ongoing?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  rejected?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  reserved?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
}>;

export type AdminReportsResolvers<ContextType = GraphQLContext, ParentType extends ResolversParentTypes['AdminReports'] = ResolversParentTypes['AdminReports']> = ResolversObject<{
  availableCars?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  bookingLanes?: Resolver<ResolversTypes['AdminReportBookingLanes'], ParentType, ContextType>;
  bookingStatuses?: Resolver<ResolversTypes['AdminReportStatusBreakdown'], ParentType, ContextType>;
  paid?: Resolver<ResolversTypes['AdminReportMoneyMetric'], ParentType, ContextType>;
  paymentMethods?: Resolver<Array<ResolversTypes['AdminReportPaymentMethod']>, ParentType, ContextType>;
  pendingDocuments?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  pendingPayments?: Resolver<ResolversTypes['AdminReportMoneyMetric'], ParentType, ContextType>;
  refunded?: Resolver<ResolversTypes['AdminReportMoneyMetric'], ParentType, ContextType>;
  rentedCars?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  totalRevenue?: Resolver<ResolversTypes['Float'], ParentType, ContextType>;
}>;

export type BookingResolvers<ContextType = GraphQLContext, ParentType extends ResolversParentTypes['Booking'] = ResolversParentTypes['Booking']> = ResolversObject<{
  basePrice?: Resolver<ResolversTypes['Float'], ParentType, ContextType>;
  car?: Resolver<ResolversTypes['Car'], ParentType, ContextType>;
  carId?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  createdAt?: Resolver<ResolversTypes['DateTime'], ParentType, ContextType>;
  documentRejectedAt?: Resolver<Maybe<ResolversTypes['DateTime']>, ParentType, ContextType>;
  documentReuploadDeadline?: Resolver<Maybe<ResolversTypes['DateTime']>, ParentType, ContextType>;
  documents?: Resolver<Maybe<ResolversTypes['Documents']>, ParentType, ContextType>;
  drivers?: Resolver<Array<ResolversTypes['BookingDriver']>, ParentType, ContextType>;
  dropFee?: Resolver<ResolversTypes['Float'], ParentType, ContextType>;
  endDate?: Resolver<ResolversTypes['DateTime'], ParentType, ContextType>;
  guestName?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  guestPhone?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  id?: Resolver<ResolversTypes['ID'], ParentType, ContextType>;
  notes?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  numberOfDays?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  payment?: Resolver<Maybe<ResolversTypes['Payment']>, ParentType, ContextType>;
  pickupAt?: Resolver<ResolversTypes['DateTime'], ParentType, ContextType>;
  pickupBranchId?: Resolver<Maybe<ResolversTypes['ID']>, ParentType, ContextType>;
  reminderSentAt?: Resolver<Maybe<ResolversTypes['DateTime']>, ParentType, ContextType>;
  returnAt?: Resolver<ResolversTypes['DateTime'], ParentType, ContextType>;
  returnBranchId?: Resolver<Maybe<ResolversTypes['ID']>, ParentType, ContextType>;
  startDate?: Resolver<ResolversTypes['DateTime'], ParentType, ContextType>;
  status?: Resolver<ResolversTypes['BookingStatus'], ParentType, ContextType>;
  subtotal?: Resolver<ResolversTypes['Float'], ParentType, ContextType>;
  taxAmount?: Resolver<ResolversTypes['Float'], ParentType, ContextType>;
  taxRate?: Resolver<ResolversTypes['Float'], ParentType, ContextType>;
  totalPrice?: Resolver<ResolversTypes['Float'], ParentType, ContextType>;
  type?: Resolver<ResolversTypes['BookingType'], ParentType, ContextType>;
  updatedAt?: Resolver<ResolversTypes['DateTime'], ParentType, ContextType>;
  user?: Resolver<Maybe<ResolversTypes['User']>, ParentType, ContextType>;
  userId?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type BookingDriverResolvers<ContextType = GraphQLContext, ParentType extends ResolversParentTypes['BookingDriver'] = ResolversParentTypes['BookingDriver']> = ResolversObject<{
  bookingId?: Resolver<ResolversTypes['ID'], ParentType, ContextType>;
  consentAt?: Resolver<Maybe<ResolversTypes['DateTime']>, ParentType, ContextType>;
  createdAt?: Resolver<ResolversTypes['DateTime'], ParentType, ContextType>;
  dateOfBirth?: Resolver<ResolversTypes['DateTime'], ParentType, ContextType>;
  email?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  fullName?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  id?: Resolver<ResolversTypes['ID'], ParentType, ContextType>;
  licenseCountry?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  licenseDocumentId?: Resolver<Maybe<ResolversTypes['ID']>, ParentType, ContextType>;
  licenseExpiry?: Resolver<ResolversTypes['DateTime'], ParentType, ContextType>;
  licenseNumber?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  phone?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  rejectionReason?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  reviewedAt?: Resolver<Maybe<ResolversTypes['DateTime']>, ParentType, ContextType>;
  reviewedBy?: Resolver<Maybe<ResolversTypes['ID']>, ParentType, ContextType>;
  role?: Resolver<ResolversTypes['DriverRole'], ParentType, ContextType>;
  status?: Resolver<ResolversTypes['DriverEligibilityStatus'], ParentType, ContextType>;
  updatedAt?: Resolver<ResolversTypes['DateTime'], ParentType, ContextType>;
}>;

export type BookingPaymentLinkResolvers<ContextType = GraphQLContext, ParentType extends ResolversParentTypes['BookingPaymentLink'] = ResolversParentTypes['BookingPaymentLink']> = ResolversObject<{
  emailed?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType>;
  sessionId?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  url?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
}>;

export type BookingQuoteResolvers<ContextType = GraphQLContext, ParentType extends ResolversParentTypes['BookingQuote'] = ResolversParentTypes['BookingQuote']> = ResolversObject<{
  basePrice?: Resolver<ResolversTypes['Float'], ParentType, ContextType>;
  carId?: Resolver<ResolversTypes['ID'], ParentType, ContextType>;
  currency?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  endDate?: Resolver<ResolversTypes['DateTime'], ParentType, ContextType>;
  numberOfDays?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  startDate?: Resolver<ResolversTypes['DateTime'], ParentType, ContextType>;
  subtotal?: Resolver<ResolversTypes['Float'], ParentType, ContextType>;
  taxAmount?: Resolver<ResolversTypes['Float'], ParentType, ContextType>;
  taxRate?: Resolver<ResolversTypes['Float'], ParentType, ContextType>;
  totalPrice?: Resolver<ResolversTypes['Float'], ParentType, ContextType>;
}>;

export type BranchResolvers<ContextType = GraphQLContext, ParentType extends ResolversParentTypes['Branch'] = ResolversParentTypes['Branch']> = ResolversObject<{
  active?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType>;
  address?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  hours?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  id?: Resolver<ResolversTypes['ID'], ParentType, ContextType>;
  name?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  phone?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
}>;

export type BrandResolvers<ContextType = GraphQLContext, ParentType extends ResolversParentTypes['Brand'] = ResolversParentTypes['Brand']> = ResolversObject<{
  id?: Resolver<ResolversTypes['ID'], ParentType, ContextType>;
  name?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
}>;

export type CalendarDayResolvers<ContextType = GraphQLContext, ParentType extends ResolversParentTypes['CalendarDay'] = ResolversParentTypes['CalendarDay']> = ResolversObject<{
  available?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType>;
  bookingId?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  date?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
}>;

export type CarResolvers<ContextType = GraphQLContext, ParentType extends ResolversParentTypes['Car'] = ResolversParentTypes['Car']> = ResolversObject<{
  basePrice?: Resolver<ResolversTypes['Float'], ParentType, ContextType>;
  branchId?: Resolver<Maybe<ResolversTypes['ID']>, ParentType, ContextType>;
  fuelLevelPercent?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  fuelType?: Resolver<Maybe<ResolversTypes['FuelType']>, ParentType, ContextType>;
  id?: Resolver<ResolversTypes['ID'], ParentType, ContextType>;
  images?: Resolver<Array<ResolversTypes['CarImage']>, ParentType, ContextType>;
  inspections?: Resolver<Array<ResolversTypes['VehicleInspection']>, ParentType, ContextType>;
  maintenanceRecords?: Resolver<Array<ResolversTypes['MaintenanceRecord']>, ParentType, ContextType>;
  model?: Resolver<ResolversTypes['VehicleModel'], ParentType, ContextType>;
  odometerKm?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  plateNumber?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  primaryImagePublicId?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  primaryImageUrl?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  status?: Resolver<ResolversTypes['CarStatus'], ParentType, ContextType>;
}>;

export type CarImageResolvers<ContextType = GraphQLContext, ParentType extends ResolversParentTypes['CarImage'] = ResolversParentTypes['CarImage']> = ResolversObject<{
  carId?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  id?: Resolver<ResolversTypes['ID'], ParentType, ContextType>;
  publicId?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  url?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
}>;

export type CheckoutSessionResolvers<ContextType = GraphQLContext, ParentType extends ResolversParentTypes['CheckoutSession'] = ResolversParentTypes['CheckoutSession']> = ResolversObject<{
  sessionId?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  url?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
}>;

export type ConfigurationAuditEventResolvers<ContextType = GraphQLContext, ParentType extends ResolversParentTypes['ConfigurationAuditEvent'] = ResolversParentTypes['ConfigurationAuditEvent']> = ResolversObject<{
  action?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  actorId?: Resolver<ResolversTypes['ID'], ParentType, ContextType>;
  afterValue?: Resolver<Maybe<ResolversTypes['JSON']>, ParentType, ContextType>;
  beforeValue?: Resolver<Maybe<ResolversTypes['JSON']>, ParentType, ContextType>;
  createdAt?: Resolver<ResolversTypes['DateTime'], ParentType, ContextType>;
  id?: Resolver<ResolversTypes['ID'], ParentType, ContextType>;
  policyId?: Resolver<Maybe<ResolversTypes['ID']>, ParentType, ContextType>;
  reason?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type ConfigurationPolicyResolvers<ContextType = GraphQLContext, ParentType extends ResolversParentTypes['ConfigurationPolicy'] = ResolversParentTypes['ConfigurationPolicy']> = ResolversObject<{
  activeVersion?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  category?: Resolver<ResolversTypes['ConfigurationPolicyCategory'], ParentType, ContextType>;
  createdAt?: Resolver<ResolversTypes['DateTime'], ParentType, ContextType>;
  description?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  id?: Resolver<ResolversTypes['ID'], ParentType, ContextType>;
  key?: Resolver<ResolversTypes['ConfigurationPolicyKey'], ParentType, ContextType>;
  updatedAt?: Resolver<ResolversTypes['DateTime'], ParentType, ContextType>;
  versions?: Resolver<Array<ResolversTypes['ConfigurationPolicyVersion']>, ParentType, ContextType>;
}>;

export type ConfigurationPolicyVersionResolvers<ContextType = GraphQLContext, ParentType extends ResolversParentTypes['ConfigurationPolicyVersion'] = ResolversParentTypes['ConfigurationPolicyVersion']> = ResolversObject<{
  createdAt?: Resolver<ResolversTypes['DateTime'], ParentType, ContextType>;
  createdById?: Resolver<ResolversTypes['ID'], ParentType, ContextType>;
  effectiveFrom?: Resolver<Maybe<ResolversTypes['DateTime']>, ParentType, ContextType>;
  id?: Resolver<ResolversTypes['ID'], ParentType, ContextType>;
  publishedAt?: Resolver<Maybe<ResolversTypes['DateTime']>, ParentType, ContextType>;
  status?: Resolver<ResolversTypes['ConfigurationPolicyStatus'], ParentType, ContextType>;
  value?: Resolver<ResolversTypes['JSON'], ParentType, ContextType>;
  version?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
}>;

export type DashboardStatsResolvers<ContextType = GraphQLContext, ParentType extends ResolversParentTypes['DashboardStats'] = ResolversParentTypes['DashboardStats']> = ResolversObject<{
  availableCars?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  cancelledBookings?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  completedBookings?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  confirmedBookings?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  ongoingBookings?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  pendingDocuments?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  pendingPayments?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  recentBookings?: Resolver<Array<ResolversTypes['AdminDashboardBooking']>, ParentType, ContextType>;
  rejectedBookings?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  reservedBookings?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  totalBookings?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  totalCars?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  totalRevenue?: Resolver<ResolversTypes['Float'], ParentType, ContextType>;
  totalUsers?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
}>;

export interface DateTimeScalarConfig extends GraphQLScalarTypeConfig<ResolversTypes['DateTime'], any> {
  name: 'DateTime';
}

export type DocumentReuseStatusResolvers<ContextType = GraphQLContext, ParentType extends ResolversParentTypes['DocumentReuseStatus'] = ResolversParentTypes['DocumentReuseStatus']> = ResolversObject<{
  documents?: Resolver<Maybe<ResolversTypes['Documents']>, ParentType, ContextType>;
  hasApprovedDocuments?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType>;
}>;

export type DocumentUploadTargetResolvers<ContextType = GraphQLContext, ParentType extends ResolversParentTypes['DocumentUploadTarget'] = ResolversParentTypes['DocumentUploadTarget']> = ResolversObject<{
  expiresAt?: Resolver<ResolversTypes['DateTime'], ParentType, ContextType>;
  field?: Resolver<ResolversTypes['DocumentUploadField'], ParentType, ContextType>;
  key?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  uploadUrl?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
}>;

export type DocumentsResolvers<ContextType = GraphQLContext, ParentType extends ResolversParentTypes['Documents'] = ResolversParentTypes['Documents']> = ResolversObject<{
  address?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  addressProofUrl?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  age?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  bookingId?: Resolver<Maybe<ResolversTypes['ID']>, ParentType, ContextType>;
  createdAt?: Resolver<ResolversTypes['DateTime'], ParentType, ContextType>;
  id?: Resolver<ResolversTypes['ID'], ParentType, ContextType>;
  idCardBackUrl?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  idCardFrontUrl?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  idExpiry?: Resolver<Maybe<ResolversTypes['DateTime']>, ParentType, ContextType>;
  idNumber?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  licenseBackUrl?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  licenseExpiry?: Resolver<Maybe<ResolversTypes['DateTime']>, ParentType, ContextType>;
  licenseFrontUrl?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  licenseNumber?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  ocrConfidence?: Resolver<Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  ocrFieldConfidence?: Resolver<Maybe<ResolversTypes['JSON']>, ParentType, ContextType>;
  ocrProcessorVersion?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  ocrReviewRequired?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType>;
  status?: Resolver<ResolversTypes['VerificationStatus'], ParentType, ContextType>;
  updatedAt?: Resolver<ResolversTypes['DateTime'], ParentType, ContextType>;
  userId?: Resolver<Maybe<ResolversTypes['ID']>, ParentType, ContextType>;
}>;

export type DropRuleResolvers<ContextType = GraphQLContext, ParentType extends ResolversParentTypes['DropRule'] = ResolversParentTypes['DropRule']> = ResolversObject<{
  enabled?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType>;
  fee?: Resolver<ResolversTypes['Float'], ParentType, ContextType>;
  fromBranchId?: Resolver<ResolversTypes['ID'], ParentType, ContextType>;
  id?: Resolver<ResolversTypes['ID'], ParentType, ContextType>;
  toBranchId?: Resolver<ResolversTypes['ID'], ParentType, ContextType>;
}>;

export type FleetMovementEventResolvers<ContextType = GraphQLContext, ParentType extends ResolversParentTypes['FleetMovementEvent'] = ResolversParentTypes['FleetMovementEvent']> = ResolversObject<{
  action?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  actorId?: Resolver<ResolversTypes['ID'], ParentType, ContextType>;
  carId?: Resolver<ResolversTypes['ID'], ParentType, ContextType>;
  createdAt?: Resolver<ResolversTypes['DateTime'], ParentType, ContextType>;
  fromBranchId?: Resolver<Maybe<ResolversTypes['ID']>, ParentType, ContextType>;
  id?: Resolver<ResolversTypes['ID'], ParentType, ContextType>;
  toBranchId?: Resolver<ResolversTypes['ID'], ParentType, ContextType>;
  transferId?: Resolver<Maybe<ResolversTypes['ID']>, ParentType, ContextType>;
}>;

export type FleetScheduleBookingResolvers<ContextType = GraphQLContext, ParentType extends ResolversParentTypes['FleetScheduleBooking'] = ResolversParentTypes['FleetScheduleBooking']> = ResolversObject<{
  carId?: Resolver<ResolversTypes['ID'], ParentType, ContextType>;
  endDate?: Resolver<ResolversTypes['DateTime'], ParentType, ContextType>;
  id?: Resolver<ResolversTypes['ID'], ParentType, ContextType>;
  startDate?: Resolver<ResolversTypes['DateTime'], ParentType, ContextType>;
  status?: Resolver<ResolversTypes['BookingStatus'], ParentType, ContextType>;
}>;

export type FuelTypeResolvers<ContextType = GraphQLContext, ParentType extends ResolversParentTypes['FuelType'] = ResolversParentTypes['FuelType']> = ResolversObject<{
  id?: Resolver<ResolversTypes['ID'], ParentType, ContextType>;
  name?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
}>;

export type InspectionPhotoResolvers<ContextType = GraphQLContext, ParentType extends ResolversParentTypes['InspectionPhoto'] = ResolversParentTypes['InspectionPhoto']> = ResolversObject<{
  id?: Resolver<ResolversTypes['ID'], ParentType, ContextType>;
  label?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  publicId?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  url?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
}>;

export interface JsonScalarConfig extends GraphQLScalarTypeConfig<ResolversTypes['JSON'], any> {
  name: 'JSON';
}

export type LoginPayloadResolvers<ContextType = GraphQLContext, ParentType extends ResolversParentTypes['LoginPayload'] = ResolversParentTypes['LoginPayload']> = ResolversObject<{
  accessToken?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  refreshToken?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  user?: Resolver<ResolversTypes['User'], ParentType, ContextType>;
}>;

export type MaintenanceRecordResolvers<ContextType = GraphQLContext, ParentType extends ResolversParentTypes['MaintenanceRecord'] = ResolversParentTypes['MaintenanceRecord']> = ResolversObject<{
  carId?: Resolver<ResolversTypes['ID'], ParentType, ContextType>;
  completedAt?: Resolver<Maybe<ResolversTypes['DateTime']>, ParentType, ContextType>;
  createdAt?: Resolver<ResolversTypes['DateTime'], ParentType, ContextType>;
  createdBy?: Resolver<ResolversTypes['ID'], ParentType, ContextType>;
  id?: Resolver<ResolversTypes['ID'], ParentType, ContextType>;
  notes?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  reason?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  scheduledAt?: Resolver<Maybe<ResolversTypes['DateTime']>, ParentType, ContextType>;
  startedAt?: Resolver<Maybe<ResolversTypes['DateTime']>, ParentType, ContextType>;
  status?: Resolver<ResolversTypes['MaintenanceStatus'], ParentType, ContextType>;
}>;

export type MutationResolvers<ContextType = GraphQLContext, ParentType extends ResolversParentTypes['Mutation'] = ResolversParentTypes['Mutation']> = ResolversObject<{
  addBookingDriver?: Resolver<ResolversTypes['BookingDriver'], ParentType, ContextType, RequireFields<MutationAddBookingDriverArgs, 'bookingId' | 'consent' | 'dateOfBirth' | 'fullName' | 'licenseCountry' | 'licenseExpiry' | 'licenseNumber' | 'role'>>;
  addCar?: Resolver<ResolversTypes['Car'], ParentType, ContextType, RequireFields<MutationAddCarArgs, 'input'>>;
  adminCreateBooking?: Resolver<ResolversTypes['Booking'], ParentType, ContextType, RequireFields<MutationAdminCreateBookingArgs, 'input'>>;
  adminRecordBookingPayment?: Resolver<ResolversTypes['Payment'], ParentType, ContextType, RequireFields<MutationAdminRecordBookingPaymentArgs, 'amount' | 'bookingId' | 'paymentMethodId'>>;
  adminRefundBookingPayment?: Resolver<ResolversTypes['Payment'], ParentType, ContextType, RequireFields<MutationAdminRefundBookingPaymentArgs, 'bookingId'>>;
  adminUpdateBookingStatus?: Resolver<ResolversTypes['Booking'], ParentType, ContextType, RequireFields<MutationAdminUpdateBookingStatusArgs, 'id' | 'status'>>;
  assignCarBranch?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType, RequireFields<MutationAssignCarBranchArgs, 'branchId' | 'carId'>>;
  assignUserBranch?: Resolver<ResolversTypes['User'], ParentType, ContextType, RequireFields<MutationAssignUserBranchArgs, 'userId'>>;
  cancelBooking?: Resolver<ResolversTypes['Booking'], ParentType, ContextType, RequireFields<MutationCancelBookingArgs, 'id'>>;
  changePassword?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType, RequireFields<MutationChangePasswordArgs, 'currentPassword' | 'newPassword'>>;
  correctPrivateBookingDocument?: Resolver<ResolversTypes['Documents'], ParentType, ContextType, RequireFields<MutationCorrectPrivateBookingDocumentArgs, 'bookingId' | 'reason'>>;
  createBooking?: Resolver<ResolversTypes['Booking'], ParentType, ContextType, RequireFields<MutationCreateBookingArgs, 'input'>>;
  createBookingPaymentLink?: Resolver<ResolversTypes['BookingPaymentLink'], ParentType, ContextType, RequireFields<MutationCreateBookingPaymentLinkArgs, 'bookingId'>>;
  createBrand?: Resolver<ResolversTypes['Brand'], ParentType, ContextType, RequireFields<MutationCreateBrandArgs, 'name'>>;
  createCheckoutSession?: Resolver<ResolversTypes['CheckoutSession'], ParentType, ContextType, RequireFields<MutationCreateCheckoutSessionArgs, 'bookingId'>>;
  createDocumentUploadTargets?: Resolver<Array<ResolversTypes['DocumentUploadTarget']>, ParentType, ContextType, RequireFields<MutationCreateDocumentUploadTargetsArgs, 'bookingId' | 'files'>>;
  createFuelType?: Resolver<ResolversTypes['FuelType'], ParentType, ContextType, RequireFields<MutationCreateFuelTypeArgs, 'name'>>;
  createMaintenanceRecord?: Resolver<ResolversTypes['MaintenanceRecord'], ParentType, ContextType, RequireFields<MutationCreateMaintenanceRecordArgs, 'carId' | 'reason'>>;
  createModel?: Resolver<ResolversTypes['VehicleModel'], ParentType, ContextType, RequireFields<MutationCreateModelArgs, 'brandId' | 'name'>>;
  createPaymentMethod?: Resolver<ResolversTypes['PaymentMethod'], ParentType, ContextType, RequireFields<MutationCreatePaymentMethodArgs, 'name'>>;
  createVehicleImageUploadTargets?: Resolver<Array<ResolversTypes['VehicleImageUploadTarget']>, ParentType, ContextType, RequireFields<MutationCreateVehicleImageUploadTargetsArgs, 'carId' | 'files'>>;
  createVehicleInspection?: Resolver<ResolversTypes['VehicleInspection'], ParentType, ContextType, RequireFields<MutationCreateVehicleInspectionArgs, 'carId' | 'odometerKm' | 'type'>>;
  deleteBrand?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType, RequireFields<MutationDeleteBrandArgs, 'id'>>;
  deleteCar?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType, RequireFields<MutationDeleteCarArgs, 'id'>>;
  deleteCarImage?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType, RequireFields<MutationDeleteCarImageArgs, 'imageId'>>;
  deleteFuelType?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType, RequireFields<MutationDeleteFuelTypeArgs, 'id'>>;
  deleteModel?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType, RequireFields<MutationDeleteModelArgs, 'id'>>;
  deletePaymentMethod?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType, RequireFields<MutationDeletePaymentMethodArgs, 'id'>>;
  deleteUser?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType, RequireFields<MutationDeleteUserArgs, 'id'>>;
  extendBookingDates?: Resolver<ResolversTypes['Booking'], ParentType, ContextType, RequireFields<MutationExtendBookingDatesArgs, 'id' | 'newEndDate'>>;
  login?: Resolver<ResolversTypes['LoginPayload'], ParentType, ContextType, RequireFields<MutationLoginArgs, 'input'>>;
  logout?: Resolver<Maybe<ResolversTypes['Boolean']>, ParentType, ContextType, RequireFields<MutationLogoutArgs, 'refreshToken'>>;
  processAccountErasure?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType, RequireFields<MutationProcessAccountErasureArgs, 'requestId' | 'userId'>>;
  processPrivateBookingDocuments?: Resolver<ResolversTypes['Documents'], ParentType, ContextType, RequireFields<MutationProcessPrivateBookingDocumentsArgs, 'bookingId'>>;
  publishConfigurationPolicy?: Resolver<ResolversTypes['ConfigurationPolicyVersion'], ParentType, ContextType, RequireFields<MutationPublishConfigurationPolicyArgs, 'key' | 'version'>>;
  recordPrivacyConsent?: Resolver<ResolversTypes['PrivacyConsentEvent'], ParentType, ContextType, RequireFields<MutationRecordPrivacyConsentArgs, 'granted' | 'legalBasis' | 'policyVersion' | 'purpose'>>;
  refreshTokens?: Resolver<ResolversTypes['RefreshTokensPayload'], ParentType, ContextType, RequireFields<MutationRefreshTokensArgs, 'refreshToken'>>;
  refundPayment?: Resolver<ResolversTypes['Payment'], ParentType, ContextType, RequireFields<MutationRefundPaymentArgs, 'paymentId'>>;
  register?: Resolver<ResolversTypes['RegisterPayload'], ParentType, ContextType, RequireFields<MutationRegisterArgs, 'input'>>;
  removeBookingDriver?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType, RequireFields<MutationRemoveBookingDriverArgs, 'id'>>;
  requestAccountErasure?: Resolver<ResolversTypes['PrivacyRequest'], ParentType, ContextType>;
  requestDataExport?: Resolver<ResolversTypes['PrivacyRequest'], ParentType, ContextType>;
  requestVehicleTransfer?: Resolver<ResolversTypes['VehicleTransfer'], ParentType, ContextType, RequireFields<MutationRequestVehicleTransferArgs, 'carId' | 'toBranchId'>>;
  resendOTP?: Resolver<ResolversTypes['ResendOTPPayload'], ParentType, ContextType, RequireFields<MutationResendOtpArgs, 'email'>>;
  reuseDocumentsForBooking?: Resolver<ResolversTypes['Documents'], ParentType, ContextType, RequireFields<MutationReuseDocumentsForBookingArgs, 'bookingId'>>;
  reviewBookingDriver?: Resolver<ResolversTypes['BookingDriver'], ParentType, ContextType, RequireFields<MutationReviewBookingDriverArgs, 'id' | 'status'>>;
  reviewPrivateBookingDocuments?: Resolver<ResolversTypes['Documents'], ParentType, ContextType, RequireFields<MutationReviewPrivateBookingDocumentsArgs, 'bookingId' | 'decision'>>;
  saveBranch?: Resolver<ResolversTypes['Branch'], ParentType, ContextType, RequireFields<MutationSaveBranchArgs, 'input'>>;
  saveConfigurationPolicyDraft?: Resolver<ResolversTypes['ConfigurationPolicyVersion'], ParentType, ContextType, RequireFields<MutationSaveConfigurationPolicyDraftArgs, 'input'>>;
  saveDropRule?: Resolver<ResolversTypes['DropRule'], ParentType, ContextType, RequireFields<MutationSaveDropRuleArgs, 'enabled' | 'fee' | 'fromBranchId' | 'toBranchId'>>;
  savePrivateR2BookingDocuments?: Resolver<ResolversTypes['Documents'], ParentType, ContextType, RequireFields<MutationSavePrivateR2BookingDocumentsArgs, 'bookingId' | 'keys' | 'saveToProfile'>>;
  scheduleCarMaintenance?: Resolver<ResolversTypes['Car'], ParentType, ContextType, RequireFields<MutationScheduleCarMaintenanceArgs, 'id'>>;
  setPrimaryImage?: Resolver<ResolversTypes['Car'], ParentType, ContextType, RequireFields<MutationSetPrimaryImageArgs, 'carId' | 'imageId'>>;
  transitionVehicleTransfer?: Resolver<ResolversTypes['VehicleTransfer'], ParentType, ContextType, RequireFields<MutationTransitionVehicleTransferArgs, 'action' | 'id'>>;
  updateBooking?: Resolver<ResolversTypes['Booking'], ParentType, ContextType, RequireFields<MutationUpdateBookingArgs, 'id' | 'input'>>;
  updateBrand?: Resolver<ResolversTypes['Brand'], ParentType, ContextType, RequireFields<MutationUpdateBrandArgs, 'id' | 'name'>>;
  updateCar?: Resolver<ResolversTypes['Car'], ParentType, ContextType, RequireFields<MutationUpdateCarArgs, 'id' | 'input'>>;
  updateCarPricing?: Resolver<ResolversTypes['Car'], ParentType, ContextType, RequireFields<MutationUpdateCarPricingArgs, 'basePrice' | 'id'>>;
  updateCarStatus?: Resolver<ResolversTypes['Car'], ParentType, ContextType, RequireFields<MutationUpdateCarStatusArgs, 'id' | 'status'>>;
  updateFuelType?: Resolver<ResolversTypes['FuelType'], ParentType, ContextType, RequireFields<MutationUpdateFuelTypeArgs, 'id' | 'name'>>;
  updateMaintenanceRecord?: Resolver<ResolversTypes['MaintenanceRecord'], ParentType, ContextType, RequireFields<MutationUpdateMaintenanceRecordArgs, 'id' | 'status'>>;
  updateModel?: Resolver<ResolversTypes['VehicleModel'], ParentType, ContextType, RequireFields<MutationUpdateModelArgs, 'id'>>;
  updateMyProfile?: Resolver<ResolversTypes['User'], ParentType, ContextType, RequireFields<MutationUpdateMyProfileArgs, 'input'>>;
  updatePaymentMethod?: Resolver<ResolversTypes['PaymentMethod'], ParentType, ContextType, RequireFields<MutationUpdatePaymentMethodArgs, 'id' | 'name'>>;
  updateUserRole?: Resolver<ResolversTypes['User'], ParentType, ContextType, RequireFields<MutationUpdateUserRoleArgs, 'id' | 'role'>>;
  uploadCarImages?: Resolver<ResolversTypes['Car'], ParentType, ContextType, RequireFields<MutationUploadCarImagesArgs, 'carId' | 'images'>>;
  verifyOTP?: Resolver<ResolversTypes['VerifyOTPPayload'], ParentType, ContextType, RequireFields<MutationVerifyOtpArgs, 'email' | 'otp'>>;
}>;

export type PageInfoResolvers<ContextType = GraphQLContext, ParentType extends ResolversParentTypes['PageInfo'] = ResolversParentTypes['PageInfo']> = ResolversObject<{
  currentPage?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  hasNextPage?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType>;
  hasPreviousPage?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType>;
  totalCount?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  totalPages?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
}>;

export type PaginatedBookingsResolvers<ContextType = GraphQLContext, ParentType extends ResolversParentTypes['PaginatedBookings'] = ResolversParentTypes['PaginatedBookings']> = ResolversObject<{
  items?: Resolver<Array<ResolversTypes['Booking']>, ParentType, ContextType>;
  pageInfo?: Resolver<ResolversTypes['PageInfo'], ParentType, ContextType>;
}>;

export type PaginatedCarsResolvers<ContextType = GraphQLContext, ParentType extends ResolversParentTypes['PaginatedCars'] = ResolversParentTypes['PaginatedCars']> = ResolversObject<{
  items?: Resolver<Array<ResolversTypes['Car']>, ParentType, ContextType>;
  pageInfo?: Resolver<ResolversTypes['PageInfo'], ParentType, ContextType>;
}>;

export type PaginatedPaymentsResolvers<ContextType = GraphQLContext, ParentType extends ResolversParentTypes['PaginatedPayments'] = ResolversParentTypes['PaginatedPayments']> = ResolversObject<{
  items?: Resolver<Array<ResolversTypes['Payment']>, ParentType, ContextType>;
  pageInfo?: Resolver<ResolversTypes['PageInfo'], ParentType, ContextType>;
}>;

export type PaginatedUsersResolvers<ContextType = GraphQLContext, ParentType extends ResolversParentTypes['PaginatedUsers'] = ResolversParentTypes['PaginatedUsers']> = ResolversObject<{
  items?: Resolver<Array<ResolversTypes['User']>, ParentType, ContextType>;
  pageInfo?: Resolver<ResolversTypes['PageInfo'], ParentType, ContextType>;
}>;

export type PaymentResolvers<ContextType = GraphQLContext, ParentType extends ResolversParentTypes['Payment'] = ResolversParentTypes['Payment']> = ResolversObject<{
  amount?: Resolver<ResolversTypes['Float'], ParentType, ContextType>;
  bookingId?: Resolver<ResolversTypes['ID'], ParentType, ContextType>;
  createdAt?: Resolver<ResolversTypes['DateTime'], ParentType, ContextType>;
  id?: Resolver<ResolversTypes['ID'], ParentType, ContextType>;
  paymentMethod?: Resolver<Maybe<ResolversTypes['PaymentMethod']>, ParentType, ContextType>;
  refundPolicy?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  refundedAmount?: Resolver<ResolversTypes['Float'], ParentType, ContextType>;
  refundedAt?: Resolver<Maybe<ResolversTypes['DateTime']>, ParentType, ContextType>;
  status?: Resolver<ResolversTypes['PaymentStatus'], ParentType, ContextType>;
  stripeId?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedAt?: Resolver<ResolversTypes['DateTime'], ParentType, ContextType>;
}>;

export type PaymentMethodResolvers<ContextType = GraphQLContext, ParentType extends ResolversParentTypes['PaymentMethod'] = ResolversParentTypes['PaymentMethod']> = ResolversObject<{
  id?: Resolver<ResolversTypes['ID'], ParentType, ContextType>;
  name?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
}>;

export type PrivacyConsentEventResolvers<ContextType = GraphQLContext, ParentType extends ResolversParentTypes['PrivacyConsentEvent'] = ResolversParentTypes['PrivacyConsentEvent']> = ResolversObject<{
  createdAt?: Resolver<ResolversTypes['DateTime'], ParentType, ContextType>;
  grantedAt?: Resolver<Maybe<ResolversTypes['DateTime']>, ParentType, ContextType>;
  id?: Resolver<ResolversTypes['ID'], ParentType, ContextType>;
  legalBasis?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  policyVersion?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  purpose?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  revokedAt?: Resolver<Maybe<ResolversTypes['DateTime']>, ParentType, ContextType>;
}>;

export type PrivacyRequestResolvers<ContextType = GraphQLContext, ParentType extends ResolversParentTypes['PrivacyRequest'] = ResolversParentTypes['PrivacyRequest']> = ResolversObject<{
  id?: Resolver<ResolversTypes['ID'], ParentType, ContextType>;
  processedAt?: Resolver<Maybe<ResolversTypes['DateTime']>, ParentType, ContextType>;
  processedBy?: Resolver<Maybe<ResolversTypes['ID']>, ParentType, ContextType>;
  rejectionReason?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  requestedAt?: Resolver<ResolversTypes['DateTime'], ParentType, ContextType>;
  result?: Resolver<Maybe<ResolversTypes['JSON']>, ParentType, ContextType>;
  status?: Resolver<ResolversTypes['PrivacyRequestStatus'], ParentType, ContextType>;
  type?: Resolver<ResolversTypes['PrivacyRequestType'], ParentType, ContextType>;
  userId?: Resolver<Maybe<ResolversTypes['ID']>, ParentType, ContextType>;
}>;

export type PrivateDocumentReviewResolvers<ContextType = GraphQLContext, ParentType extends ResolversParentTypes['PrivateDocumentReview'] = ResolversParentTypes['PrivateDocumentReview']> = ResolversObject<{
  address?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  addressProofDownloadUrl?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  age?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  id?: Resolver<ResolversTypes['ID'], ParentType, ContextType>;
  idCardBackDownloadUrl?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  idCardFrontDownloadUrl?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  idExpiry?: Resolver<Maybe<ResolversTypes['DateTime']>, ParentType, ContextType>;
  idNumber?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  licenseBackDownloadUrl?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  licenseExpiry?: Resolver<Maybe<ResolversTypes['DateTime']>, ParentType, ContextType>;
  licenseFrontDownloadUrl?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  licenseNumber?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  ocrConfidence?: Resolver<Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  ocrFieldConfidence?: Resolver<Maybe<ResolversTypes['JSON']>, ParentType, ContextType>;
  ocrProcessedAt?: Resolver<Maybe<ResolversTypes['DateTime']>, ParentType, ContextType>;
  ocrProcessorVersion?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  ocrReviewRequired?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType>;
  status?: Resolver<ResolversTypes['VerificationStatus'], ParentType, ContextType>;
}>;

export type QueryResolvers<ContextType = GraphQLContext, ParentType extends ResolversParentTypes['Query'] = ResolversParentTypes['Query']> = ResolversObject<{
  adminReports?: Resolver<ResolversTypes['AdminReports'], ParentType, ContextType, Partial<QueryAdminReportsArgs>>;
  availableCars?: Resolver<ResolversTypes['PaginatedCars'], ParentType, ContextType, RequireFields<QueryAvailableCarsArgs, 'endDate' | 'startDate'>>;
  booking?: Resolver<Maybe<ResolversTypes['Booking']>, ParentType, ContextType, RequireFields<QueryBookingArgs, 'id'>>;
  bookingDocuments?: Resolver<Maybe<ResolversTypes['Documents']>, ParentType, ContextType, RequireFields<QueryBookingDocumentsArgs, 'bookingId'>>;
  bookingDrivers?: Resolver<Array<ResolversTypes['BookingDriver']>, ParentType, ContextType, RequireFields<QueryBookingDriversArgs, 'bookingId'>>;
  bookingQuote?: Resolver<ResolversTypes['BookingQuote'], ParentType, ContextType, RequireFields<QueryBookingQuoteArgs, 'carId' | 'endDate' | 'startDate'>>;
  bookings?: Resolver<ResolversTypes['PaginatedBookings'], ParentType, ContextType, Partial<QueryBookingsArgs>>;
  branches?: Resolver<Array<ResolversTypes['Branch']>, ParentType, ContextType>;
  brands?: Resolver<Array<ResolversTypes['Brand']>, ParentType, ContextType>;
  car?: Resolver<Maybe<ResolversTypes['Car']>, ParentType, ContextType, RequireFields<QueryCarArgs, 'id'>>;
  carAvailabilityCalendar?: Resolver<Array<ResolversTypes['CalendarDay']>, ParentType, ContextType, RequireFields<QueryCarAvailabilityCalendarArgs, 'carId' | 'month' | 'year'>>;
  carInspections?: Resolver<Array<ResolversTypes['VehicleInspection']>, ParentType, ContextType, RequireFields<QueryCarInspectionsArgs, 'carId'>>;
  carMaintenance?: Resolver<Array<ResolversTypes['MaintenanceRecord']>, ParentType, ContextType, RequireFields<QueryCarMaintenanceArgs, 'carId'>>;
  cars?: Resolver<ResolversTypes['PaginatedCars'], ParentType, ContextType, Partial<QueryCarsArgs>>;
  carsByStatus?: Resolver<ResolversTypes['PaginatedCars'], ParentType, ContextType, RequireFields<QueryCarsByStatusArgs, 'status'>>;
  configurationAuditEvents?: Resolver<Array<ResolversTypes['ConfigurationAuditEvent']>, ParentType, ContextType, RequireFields<QueryConfigurationAuditEventsArgs, 'limit'>>;
  configurationPolicies?: Resolver<Array<ResolversTypes['ConfigurationPolicy']>, ParentType, ContextType>;
  configurationPolicyHistory?: Resolver<Array<ResolversTypes['ConfigurationPolicyVersion']>, ParentType, ContextType, RequireFields<QueryConfigurationPolicyHistoryArgs, 'key'>>;
  dashboardStats?: Resolver<ResolversTypes['DashboardStats'], ParentType, ContextType>;
  dropRules?: Resolver<Array<ResolversTypes['DropRule']>, ParentType, ContextType>;
  exportMyData?: Resolver<ResolversTypes['JSON'], ParentType, ContextType>;
  fleetMovementEvents?: Resolver<Array<ResolversTypes['FleetMovementEvent']>, ParentType, ContextType, RequireFields<QueryFleetMovementEventsArgs, 'carId'>>;
  fleetSchedule?: Resolver<Array<ResolversTypes['FleetScheduleBooking']>, ParentType, ContextType, RequireFields<QueryFleetScheduleArgs, 'carIds' | 'endDate' | 'startDate'>>;
  fuelTypes?: Resolver<Array<ResolversTypes['FuelType']>, ParentType, ContextType>;
  hasApprovedDocuments?: Resolver<ResolversTypes['DocumentReuseStatus'], ParentType, ContextType>;
  isEmailAvailable?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType, RequireFields<QueryIsEmailAvailableArgs, 'email'>>;
  me?: Resolver<Maybe<ResolversTypes['User']>, ParentType, ContextType>;
  models?: Resolver<Array<ResolversTypes['VehicleModel']>, ParentType, ContextType>;
  myBookings?: Resolver<ResolversTypes['PaginatedBookings'], ParentType, ContextType, Partial<QueryMyBookingsArgs>>;
  myPayments?: Resolver<ResolversTypes['PaginatedPayments'], ParentType, ContextType, Partial<QueryMyPaymentsArgs>>;
  myPrivacyConsents?: Resolver<Array<ResolversTypes['PrivacyConsentEvent']>, ParentType, ContextType>;
  myPrivacyRequests?: Resolver<Array<ResolversTypes['PrivacyRequest']>, ParentType, ContextType>;
  payment?: Resolver<Maybe<ResolversTypes['Payment']>, ParentType, ContextType, RequireFields<QueryPaymentArgs, 'id'>>;
  paymentByBooking?: Resolver<Maybe<ResolversTypes['Payment']>, ParentType, ContextType, RequireFields<QueryPaymentByBookingArgs, 'bookingId'>>;
  paymentMethods?: Resolver<Array<ResolversTypes['PaymentMethod']>, ParentType, ContextType>;
  payments?: Resolver<ResolversTypes['PaginatedPayments'], ParentType, ContextType, Partial<QueryPaymentsArgs>>;
  privacyRequests?: Resolver<Array<ResolversTypes['PrivacyRequest']>, ParentType, ContextType, Partial<QueryPrivacyRequestsArgs>>;
  privateBookingDocumentReview?: Resolver<ResolversTypes['PrivateDocumentReview'], ParentType, ContextType, RequireFields<QueryPrivateBookingDocumentReviewArgs, 'bookingId'>>;
  refundPreview?: Resolver<Maybe<ResolversTypes['RefundPreview']>, ParentType, ContextType, RequireFields<QueryRefundPreviewArgs, 'bookingId'>>;
  user?: Resolver<Maybe<ResolversTypes['User']>, ParentType, ContextType, RequireFields<QueryUserArgs, 'id'>>;
  users?: Resolver<ResolversTypes['PaginatedUsers'], ParentType, ContextType, Partial<QueryUsersArgs>>;
  vehicleOperationAudit?: Resolver<Array<ResolversTypes['VehicleOperationAuditEvent']>, ParentType, ContextType, RequireFields<QueryVehicleOperationAuditArgs, 'carId'>>;
  vehicleTransfers?: Resolver<Array<ResolversTypes['VehicleTransfer']>, ParentType, ContextType>;
}>;

export type RefreshTokensPayloadResolvers<ContextType = GraphQLContext, ParentType extends ResolversParentTypes['RefreshTokensPayload'] = ResolversParentTypes['RefreshTokensPayload']> = ResolversObject<{
  accessToken?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  refreshToken?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
}>;

export type RefundPreviewResolvers<ContextType = GraphQLContext, ParentType extends ResolversParentTypes['RefundPreview'] = ResolversParentTypes['RefundPreview']> = ResolversObject<{
  hoursUntilPickup?: Resolver<ResolversTypes['Float'], ParentType, ContextType>;
  keepAmount?: Resolver<ResolversTypes['Float'], ParentType, ContextType>;
  policy?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  refundAmount?: Resolver<ResolversTypes['Float'], ParentType, ContextType>;
}>;

export type RegisterPayloadResolvers<ContextType = GraphQLContext, ParentType extends ResolversParentTypes['RegisterPayload'] = ResolversParentTypes['RegisterPayload']> = ResolversObject<{
  email?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  message?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
}>;

export type ResendOtpPayloadResolvers<ContextType = GraphQLContext, ParentType extends ResolversParentTypes['ResendOTPPayload'] = ResolversParentTypes['ResendOTPPayload']> = ResolversObject<{
  expiresAt?: Resolver<ResolversTypes['DateTime'], ParentType, ContextType>;
  message?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  success?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType>;
}>;

export interface UploadScalarConfig extends GraphQLScalarTypeConfig<ResolversTypes['Upload'], any> {
  name: 'Upload';
}

export type UserResolvers<ContextType = GraphQLContext, ParentType extends ResolversParentTypes['User'] = ResolversParentTypes['User']> = ResolversObject<{
  bookings?: Resolver<Array<ResolversTypes['Booking']>, ParentType, ContextType>;
  branch?: Resolver<Maybe<ResolversTypes['Branch']>, ParentType, ContextType>;
  branchId?: Resolver<Maybe<ResolversTypes['ID']>, ParentType, ContextType>;
  documents?: Resolver<Maybe<ResolversTypes['Documents']>, ParentType, ContextType>;
  email?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  emailVerified?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType>;
  fullName?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  id?: Resolver<ResolversTypes['ID'], ParentType, ContextType>;
  phoneNumber?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  role?: Resolver<ResolversTypes['Role'], ParentType, ContextType>;
}>;

export type VehicleImageUploadTargetResolvers<ContextType = GraphQLContext, ParentType extends ResolversParentTypes['VehicleImageUploadTarget'] = ResolversParentTypes['VehicleImageUploadTarget']> = ResolversObject<{
  expiresAt?: Resolver<ResolversTypes['DateTime'], ParentType, ContextType>;
  key?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  publicUrl?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  uploadUrl?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
}>;

export type VehicleInspectionResolvers<ContextType = GraphQLContext, ParentType extends ResolversParentTypes['VehicleInspection'] = ResolversParentTypes['VehicleInspection']> = ResolversObject<{
  bookingId?: Resolver<Maybe<ResolversTypes['ID']>, ParentType, ContextType>;
  carId?: Resolver<ResolversTypes['ID'], ParentType, ContextType>;
  createdAt?: Resolver<ResolversTypes['DateTime'], ParentType, ContextType>;
  createdBy?: Resolver<ResolversTypes['ID'], ParentType, ContextType>;
  fuelLevelPercent?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  id?: Resolver<ResolversTypes['ID'], ParentType, ContextType>;
  notes?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  odometerKm?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  photos?: Resolver<Array<ResolversTypes['InspectionPhoto']>, ParentType, ContextType>;
  type?: Resolver<ResolversTypes['InspectionType'], ParentType, ContextType>;
}>;

export type VehicleModelResolvers<ContextType = GraphQLContext, ParentType extends ResolversParentTypes['VehicleModel'] = ResolversParentTypes['VehicleModel']> = ResolversObject<{
  brand?: Resolver<ResolversTypes['Brand'], ParentType, ContextType>;
  id?: Resolver<ResolversTypes['ID'], ParentType, ContextType>;
  name?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
}>;

export type VehicleOperationAuditEventResolvers<ContextType = GraphQLContext, ParentType extends ResolversParentTypes['VehicleOperationAuditEvent'] = ResolversParentTypes['VehicleOperationAuditEvent']> = ResolversObject<{
  action?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  actorId?: Resolver<ResolversTypes['ID'], ParentType, ContextType>;
  carId?: Resolver<ResolversTypes['ID'], ParentType, ContextType>;
  createdAt?: Resolver<ResolversTypes['DateTime'], ParentType, ContextType>;
  id?: Resolver<ResolversTypes['ID'], ParentType, ContextType>;
  metadata?: Resolver<Maybe<ResolversTypes['JSON']>, ParentType, ContextType>;
}>;

export type VehicleTransferResolvers<ContextType = GraphQLContext, ParentType extends ResolversParentTypes['VehicleTransfer'] = ResolversParentTypes['VehicleTransfer']> = ResolversObject<{
  carId?: Resolver<ResolversTypes['ID'], ParentType, ContextType>;
  createdAt?: Resolver<ResolversTypes['DateTime'], ParentType, ContextType>;
  dispatchedBy?: Resolver<Maybe<ResolversTypes['ID']>, ParentType, ContextType>;
  fromBranchId?: Resolver<ResolversTypes['ID'], ParentType, ContextType>;
  id?: Resolver<ResolversTypes['ID'], ParentType, ContextType>;
  receivedBy?: Resolver<Maybe<ResolversTypes['ID']>, ParentType, ContextType>;
  requestedBy?: Resolver<ResolversTypes['ID'], ParentType, ContextType>;
  status?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  toBranchId?: Resolver<ResolversTypes['ID'], ParentType, ContextType>;
}>;

export type VerifyOtpPayloadResolvers<ContextType = GraphQLContext, ParentType extends ResolversParentTypes['VerifyOTPPayload'] = ResolversParentTypes['VerifyOTPPayload']> = ResolversObject<{
  message?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  success?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType>;
}>;

export type Resolvers<ContextType = GraphQLContext> = ResolversObject<{
  AdminDashboardBooking?: AdminDashboardBookingResolvers<ContextType>;
  AdminDashboardCar?: AdminDashboardCarResolvers<ContextType>;
  AdminReportBookingLanes?: AdminReportBookingLanesResolvers<ContextType>;
  AdminReportMoneyMetric?: AdminReportMoneyMetricResolvers<ContextType>;
  AdminReportPaymentMethod?: AdminReportPaymentMethodResolvers<ContextType>;
  AdminReportStatusBreakdown?: AdminReportStatusBreakdownResolvers<ContextType>;
  AdminReports?: AdminReportsResolvers<ContextType>;
  Booking?: BookingResolvers<ContextType>;
  BookingDriver?: BookingDriverResolvers<ContextType>;
  BookingPaymentLink?: BookingPaymentLinkResolvers<ContextType>;
  BookingQuote?: BookingQuoteResolvers<ContextType>;
  Branch?: BranchResolvers<ContextType>;
  Brand?: BrandResolvers<ContextType>;
  CalendarDay?: CalendarDayResolvers<ContextType>;
  Car?: CarResolvers<ContextType>;
  CarImage?: CarImageResolvers<ContextType>;
  CheckoutSession?: CheckoutSessionResolvers<ContextType>;
  ConfigurationAuditEvent?: ConfigurationAuditEventResolvers<ContextType>;
  ConfigurationPolicy?: ConfigurationPolicyResolvers<ContextType>;
  ConfigurationPolicyVersion?: ConfigurationPolicyVersionResolvers<ContextType>;
  DashboardStats?: DashboardStatsResolvers<ContextType>;
  DateTime?: GraphQLScalarType;
  DocumentReuseStatus?: DocumentReuseStatusResolvers<ContextType>;
  DocumentUploadTarget?: DocumentUploadTargetResolvers<ContextType>;
  Documents?: DocumentsResolvers<ContextType>;
  DropRule?: DropRuleResolvers<ContextType>;
  FleetMovementEvent?: FleetMovementEventResolvers<ContextType>;
  FleetScheduleBooking?: FleetScheduleBookingResolvers<ContextType>;
  FuelType?: FuelTypeResolvers<ContextType>;
  InspectionPhoto?: InspectionPhotoResolvers<ContextType>;
  JSON?: GraphQLScalarType;
  LoginPayload?: LoginPayloadResolvers<ContextType>;
  MaintenanceRecord?: MaintenanceRecordResolvers<ContextType>;
  Mutation?: MutationResolvers<ContextType>;
  PageInfo?: PageInfoResolvers<ContextType>;
  PaginatedBookings?: PaginatedBookingsResolvers<ContextType>;
  PaginatedCars?: PaginatedCarsResolvers<ContextType>;
  PaginatedPayments?: PaginatedPaymentsResolvers<ContextType>;
  PaginatedUsers?: PaginatedUsersResolvers<ContextType>;
  Payment?: PaymentResolvers<ContextType>;
  PaymentMethod?: PaymentMethodResolvers<ContextType>;
  PrivacyConsentEvent?: PrivacyConsentEventResolvers<ContextType>;
  PrivacyRequest?: PrivacyRequestResolvers<ContextType>;
  PrivateDocumentReview?: PrivateDocumentReviewResolvers<ContextType>;
  Query?: QueryResolvers<ContextType>;
  RefreshTokensPayload?: RefreshTokensPayloadResolvers<ContextType>;
  RefundPreview?: RefundPreviewResolvers<ContextType>;
  RegisterPayload?: RegisterPayloadResolvers<ContextType>;
  ResendOTPPayload?: ResendOtpPayloadResolvers<ContextType>;
  Upload?: GraphQLScalarType;
  User?: UserResolvers<ContextType>;
  VehicleImageUploadTarget?: VehicleImageUploadTargetResolvers<ContextType>;
  VehicleInspection?: VehicleInspectionResolvers<ContextType>;
  VehicleModel?: VehicleModelResolvers<ContextType>;
  VehicleOperationAuditEvent?: VehicleOperationAuditEventResolvers<ContextType>;
  VehicleTransfer?: VehicleTransferResolvers<ContextType>;
  VerifyOTPPayload?: VerifyOtpPayloadResolvers<ContextType>;
}>;

