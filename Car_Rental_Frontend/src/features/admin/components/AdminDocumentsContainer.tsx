'use client';

import React from 'react';
import { useQuery, useMutation, gql } from '@apollo/client';
import { useRouter } from 'next/navigation';
import Box from '@mui/material/Box';
import CircularProgress from '@mui/material/CircularProgress';
import Alert from '@mui/material/Alert';
import { useLanguage } from '@/lib/LanguageContext';
import { useToast } from '@/lib/ToastContext';
import { AdminDocumentsView } from './AdminDocumentsView';

export const GET_BOOKING_DOCUMENTS_QUERY = gql`
  query GetBookingDocuments($bookingId: ID!) {
    privateBookingDocumentReview(bookingId: $bookingId) {
      id
      licenseFrontDownloadUrl
      licenseBackDownloadUrl
      idCardFrontDownloadUrl
      idCardBackDownloadUrl
      addressProofDownloadUrl
      licenseNumber
      licenseExpiry
      age
      idNumber
      idExpiry
      address
      status
      ocrConfidence
      ocrProcessedAt
      ocrProcessorVersion
      ocrReviewRequired
      ocrFieldConfidence
    }
  }
`;

export const ADMIN_VERIFY_DOCUMENTS_MUTATION = gql`
  mutation ReviewPrivateBookingDocuments($bookingId: ID!, $decision: DocumentReviewDecision!, $reason: String) {
    reviewPrivateBookingDocuments(bookingId: $bookingId, decision: $decision, reason: $reason) {
      id
      status
    }
  }
`;

export const AdminDocumentsContainer: React.FC<{ bookingId: string }> = ({ bookingId }) => {
  const { t } = useLanguage();
  const { showToast } = useToast();
  const router = useRouter();

  const { data, loading, error, refetch } = useQuery(GET_BOOKING_DOCUMENTS_QUERY, {
    variables: { bookingId },
    fetchPolicy: 'network-only',
  });

  const [reviewPrivateBookingDocuments, { loading: loadingMutation }] = useMutation(
    ADMIN_VERIFY_DOCUMENTS_MUTATION
  );

  const handleVerify = async (status: 'APPROVED' | 'REJECTED', reason?: string) => {
    try {
      await reviewPrivateBookingDocuments({
        variables: { bookingId, decision: status, reason },
      });
      showToast(
        status === 'REJECTED'
          ? 'Documents rejected. Reupload is required before the booking expires.'
          : `Identity documents successfully marked as ${status}.`,
        'success',
      );
      
      // Prevent fetching a deleted document [1]
      if (status === 'APPROVED') {
        await refetch();
      }
      
      router.push(`/admin/bookings/${bookingId}`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Verification failed.', 'error');
    }
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 10 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error || !data?.privateBookingDocumentReview) {
    return (
      <Box sx={{ p: 3 }}>
        <Alert severity="warning">This customer has not uploaded their verification documents yet [1].</Alert>
      </Box>
    );
  }

  return (
    <AdminDocumentsView
      t={t}
      documents={{
        ...data.privateBookingDocumentReview,
        licenseFrontUrl: data.privateBookingDocumentReview.licenseFrontDownloadUrl,
        licenseBackUrl: data.privateBookingDocumentReview.licenseBackDownloadUrl,
        idCardFrontUrl: data.privateBookingDocumentReview.idCardFrontDownloadUrl,
        idCardBackUrl: data.privateBookingDocumentReview.idCardBackDownloadUrl,
        addressProofUrl: data.privateBookingDocumentReview.addressProofDownloadUrl,
      }}
      onVerify={handleVerify}
      loading={loadingMutation}
    />
  );
};
