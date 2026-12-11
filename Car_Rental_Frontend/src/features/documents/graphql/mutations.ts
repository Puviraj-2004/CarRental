import { gql } from '@apollo/client';

export const CREATE_DOCUMENT_UPLOAD_TARGETS_MUTATION = gql`
  mutation CreateDocumentUploadTargets($bookingId: ID!, $files: [DocumentUploadRequestInput!]!) {
    createDocumentUploadTargets(bookingId: $bookingId, files: $files) {
      field
      key
      uploadUrl
      expiresAt
    }
  }
`;

export const SAVE_PRIVATE_R2_BOOKING_DOCUMENTS_MUTATION = gql`
  mutation SavePrivateR2BookingDocuments($bookingId: ID!, $keys: PrivateDocumentObjectKeysInput!, $saveToProfile: Boolean!) {
    savePrivateR2BookingDocuments(bookingId: $bookingId, keys: $keys, saveToProfile: $saveToProfile) {
      id
      status
    }
  }
`;

export const PROCESS_PRIVATE_BOOKING_DOCUMENTS_MUTATION = gql`
  mutation ProcessPrivateBookingDocuments($bookingId: ID!) {
    processPrivateBookingDocuments(bookingId: $bookingId) {
      id
      status
    }
  }
`;

export const REUSE_DOCUMENTS_FOR_BOOKING_MUTATION = gql`
  mutation ReuseDocumentsForBooking($bookingId: ID!) {
    reuseDocumentsForBooking(bookingId: $bookingId) {
      id
      status
    }
  }
`;
