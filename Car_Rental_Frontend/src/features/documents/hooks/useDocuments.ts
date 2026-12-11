import { useQuery, useMutation, FetchResult } from '@apollo/client';
import { validateFileMime, validateFileExtension, validateFileSize } from '@/lib/fileValidation';
import { CREATE_DOCUMENT_UPLOAD_TARGETS_MUTATION, SAVE_PRIVATE_R2_BOOKING_DOCUMENTS_MUTATION, PROCESS_PRIVATE_BOOKING_DOCUMENTS_MUTATION, REUSE_DOCUMENTS_FOR_BOOKING_MUTATION } from '../graphql/mutations';
import { HAS_APPROVED_DOCUMENTS_QUERY } from '../graphql/queries';

export interface Documents {
  id:              string;
  licenseFrontUrl?:string | null;
  licenseBackUrl?: string | null;
  idCardFrontUrl?: string | null;
  idCardBackUrl?:  string | null;
  addressProofUrl?:string | null;
  licenseNumber?:  string | null;
  licenseExpiry?:  string | null;
  age?:            number | null;
  idNumber?:       string | null;
  idExpiry?:       string | null;
  address?:        string | null;
  status:          'PENDING' | 'UPLOADED' | 'OCR_PROCESSING' | 'MANUAL_REVIEW' | 'APPROVED' | 'REJECTED' | 'EXPIRED';
  createdAt:       string;
  updatedAt:       string;
}

export interface DocumentReuseStatus {
  hasApprovedDocuments: boolean;
  documents:            Documents | null;
}

export interface OCRResult {
  licenseNumber?: string | null;
  licenseExpiry?: string | null;
  idNumber?:      string | null;
  idExpiry?:      string | null;
  address?:       string | null;
  birthDate?:     string | null;
}

export interface UploadFilesInput {
  licenseFront: File;
  licenseBack: File;
  idCardFront: File;
  idCardBack: File;
  addressProof: File;
}

export interface PrivateDocumentKeys {
  licenseFrontKey: string;
  licenseBackKey: string;
  idCardFrontKey: string;
  idCardBackKey: string;
  addressProofKey: string;
}

export interface UseDocumentsReturn {
  hasApprovedDocumentsData: DocumentReuseStatus | null;
  loadingApprovedDocs:      boolean;
  executeSaveBooking:       (bookingId: string, keys: PrivateDocumentKeys, saveToProfile: boolean) => Promise<FetchResult<{ savePrivateR2BookingDocuments: Documents }>>;
  loadingSaveBooking:       boolean;
  executeProcessPrivateDocuments: (bookingId: string) => Promise<FetchResult<{ processPrivateBookingDocuments: Documents }>>;
  loadingProcessPrivateDocuments: boolean;
  executeReuse:             (bookingId: string) => Promise<FetchResult<{ reuseDocumentsForBooking: Documents }>>;
  loadingReuse:             boolean;
  uploadPrivateDocuments:   (bookingId: string, files: UploadFilesInput) => Promise<PrivateDocumentKeys>;
  loadingUpload:            boolean;
}

export const useDocuments = (options?: { skipApprovedDocuments?: boolean }): UseDocumentsReturn => {
  const { data: approvedData, loading: loadingApprovedDocs } = useQuery<{ hasApprovedDocuments: DocumentReuseStatus }>(
    HAS_APPROVED_DOCUMENTS_QUERY,
    { skip: options?.skipApprovedDocuments }
  );

  const [savePrivateBookingDocuments, { loading: loadingSaveBooking }] = useMutation<
    { savePrivateR2BookingDocuments: Documents },
    { bookingId: string; keys: PrivateDocumentKeys; saveToProfile: boolean }
  >(SAVE_PRIVATE_R2_BOOKING_DOCUMENTS_MUTATION);

  const [reuseDocumentsForBooking, { loading: loadingReuse }] = useMutation<
    { reuseDocumentsForBooking: Documents },
    { bookingId: string }
  >(REUSE_DOCUMENTS_FOR_BOOKING_MUTATION);

  const [processPrivateBookingDocuments, { loading: loadingProcessPrivateDocuments }] = useMutation<
    { processPrivateBookingDocuments: Documents },
    { bookingId: string }
  >(PROCESS_PRIVATE_BOOKING_DOCUMENTS_MUTATION);

  const [createUploadTargets, { loading: loadingUpload }] = useMutation<
    { createDocumentUploadTargets: Array<{ field: string; key: string; uploadUrl: string }> },
    { bookingId: string; files: Array<{ field: string; fileName: string; contentType: string; size: number }> }
  >(CREATE_DOCUMENT_UPLOAD_TARGETS_MUTATION);

  const validateDocumentFile = (file: File): void => {
    validateFileExtension(file.name, 'verification_document');
    validateFileMime(file.type, 'verification_document');
    validateFileSize(file.size, file.name, 'verification_document');
    if (!['application/pdf', 'image/jpeg', 'image/png'].includes(file.type)) {
      throw new Error('Verification documents must be JPG, PNG, or PDF files.');
    }

  };

  const uploadPrivateDocuments = async (bookingId: string, files: UploadFilesInput): Promise<PrivateDocumentKeys> => {
    const entries = [
      ['LICENSE_FRONT', files.licenseFront, 'licenseFrontKey'],
      ['LICENSE_BACK', files.licenseBack, 'licenseBackKey'],
      ['ID_CARD_FRONT', files.idCardFront, 'idCardFrontKey'],
      ['ID_CARD_BACK', files.idCardBack, 'idCardBackKey'],
      ['ADDRESS_PROOF', files.addressProof, 'addressProofKey'],
    ] as const;
    entries.forEach(([, file]) => validateDocumentFile(file));
    const { data } = await createUploadTargets({
      variables: { bookingId, files: entries.map(([field, file]) => ({ field, fileName: file.name, contentType: file.type, size: file.size })) },
    });
    const targets = data?.createDocumentUploadTargets ?? [];
    if (targets.length !== entries.length) throw new Error('Unable to prepare secure document uploads.');
    const targetByField = new Map(targets.map((target) => [target.field, target]));
    await Promise.all(entries.map(async ([field, file]) => {
      const target = targetByField.get(field);
      if (!target) throw new Error('A secure upload target is missing.');
      const response = await fetch(target.uploadUrl, { method: 'PUT', headers: { 'Content-Type': file.type }, body: file });
      if (!response.ok) throw new Error('A document upload failed. Please try again.');
    }));
    return {
      licenseFrontKey: targetByField.get('LICENSE_FRONT')!.key,
      licenseBackKey: targetByField.get('LICENSE_BACK')!.key,
      idCardFrontKey: targetByField.get('ID_CARD_FRONT')!.key,
      idCardBackKey: targetByField.get('ID_CARD_BACK')!.key,
      addressProofKey: targetByField.get('ADDRESS_PROOF')!.key,
    };
  };

  const executeSaveBooking = async (bookingId: string, keys: PrivateDocumentKeys, saveToProfile: boolean) => {
    return await savePrivateBookingDocuments({
      variables: { bookingId, keys, saveToProfile },
    });
  };

  const executeReuse = async (bookingId: string) => {
    return await reuseDocumentsForBooking({
      variables: { bookingId },
    });
  };

  const executeProcessPrivateDocuments = async (bookingId: string) => {
    return await processPrivateBookingDocuments({ variables: { bookingId } });
  };

  return {
    hasApprovedDocumentsData: approvedData?.hasApprovedDocuments || null,
    loadingApprovedDocs: options?.skipApprovedDocuments ? false : loadingApprovedDocs,
    executeSaveBooking,
    loadingSaveBooking,
    executeProcessPrivateDocuments,
    loadingProcessPrivateDocuments,
    executeReuse,
    loadingReuse,
    uploadPrivateDocuments,
    loadingUpload,
  };
};
