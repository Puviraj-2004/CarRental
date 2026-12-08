'use client';

import React, { useState } from 'react';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';
import Grid from '@mui/material/Grid';
import Card from '@mui/material/Card';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import DialogTitle from '@mui/material/DialogTitle';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CancelIcon from '@mui/icons-material/Cancel';
import CircularProgress from '@mui/material/CircularProgress';
import Alert from '@mui/material/Alert';
import Link from 'next/link';
import TextField from '@mui/material/TextField';
import PictureAsPdfIcon from '@mui/icons-material/PictureAsPdf';

interface AdminDocumentsViewProps {
  t: (path: string) => string;
  documents: any;
  onVerify: (status: 'APPROVED' | 'REJECTED', reason?: string) => void;
  loading: boolean;
}

export const AdminDocumentsView: React.FC<AdminDocumentsViewProps> = ({
  t,
  documents,
  onVerify,
  loading,
}) => {
  const [activeImage, setActiveImage] = useState<string>(documents.licenseFrontUrl);
  const [pendingStatus, setPendingStatus] = useState<'APPROVED' | 'REJECTED' | null>(null);
  const [rejectionReason, setRejectionReason] = useState('');
  const isPdf = (url: string) => /\.pdf(?:$|\?)/i.test(url);

  const handleConfirm = () => {
    if (!pendingStatus) return;
    onVerify(pendingStatus, rejectionReason);
    setPendingStatus(null);
    setRejectionReason('');
  };

  const images = [
    { label: 'License Front', url: documents.licenseFrontUrl },
    { label: 'License Back', url: documents.licenseBackUrl },
    { label: 'ID Card Front', url: documents.idCardFrontUrl },
    { label: 'ID Card Back', url: documents.idCardBackUrl },
    { label: 'Proof of Address', url: documents.addressProofUrl },
  ].filter((item) => !!item.url);

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      
      {/* Back to Queue */}
      <Box sx={{ mb: 4 }}>
        <Button
          component={Link}
          href="/admin/bookings"
          startIcon={<ArrowBackIcon />}
          sx={{ textTransform: 'none', fontWeight: 700, color: 'text.secondary', '&:hover': { color: 'primary.main' } }}
        >
          Back to Bookings Queue
        </Button>
      </Box>

      <Grid container spacing={5}>
        
        {/* ─── LEFT PANEL: PHYSICAL SCANS PREVIEW ───────────────────── */}
        <Grid item xs={12} md={6}>
          <Box sx={{ borderRadius: '16px', overflow: 'hidden', border: '1px solid', borderColor: 'divider', mb: 2, bgcolor: 'grey.100' }}>
            {isPdf(activeImage) ? (
              <iframe title="Private document preview" src={activeImage} style={{ width: '100%', height: '520px', border: 0, display: 'block' }} />
            ) : (
              <img src={activeImage} alt="Document Scan" style={{ width: '100%', maxHeight: '520px', objectFit: 'contain', display: 'block' }} />
            )}
          </Box>
          <Grid container spacing={1.5}>
            {images.map((img, i) => (
              <Grid item xs={4} sm={2.4} key={i}>
                <Box
                  onClick={() => setActiveImage(img.url)}
                  sx={{
                    borderRadius: '8px',
                    overflow: 'hidden',
                    border: '2px solid',
                    borderColor: activeImage === img.url ? 'primary.main' : 'transparent',
                    cursor: 'pointer',
                    aspectRatio: '1/1',
                    transition: '0.15s',
                    '&:hover': { opacity: 0.85 }
                  }}
                >
                  {isPdf(img.url) ? (
                    <Box sx={{ height: '100%', display: 'grid', placeItems: 'center', bgcolor: 'grey.100', p: 0.5 }}>
                      <PictureAsPdfIcon color="error" />
                      <Typography variant="caption" sx={{ textAlign: 'center', lineHeight: 1.1 }}>{img.label}</Typography>
                    </Box>
                  ) : <img src={img.url} alt={img.label} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />}
                </Box>
              </Grid>
            ))}
          </Grid>
        </Grid>

        {/* ─── RIGHT PANEL: DOCUMENT AI METADATA AUDIT ─────────── */}
        <Grid item xs={12} md={6}>
          {/* Dynamic Status Badge Header [1] */}
          <Box sx={{ mb: 1, display: 'flex', alignItems: 'center', gap: 1.5, flexWrap: 'wrap' }}>
            <Typography variant="h5" sx={{ fontWeight: 800, letterSpacing: '-0.5px' }}>
              AI Verification Audit
            </Typography>
            {documents.status === 'APPROVED' && (
              <Box sx={{ px: 1.5, py: 0.5, bgcolor: 'success.light', color: 'success.dark', borderRadius: '8px', fontSize: '11px', fontWeight: 800 }}>
                APPROVED
              </Box>
            )}
            {documents.status === 'REJECTED' && (
              <Box sx={{ px: 1.5, py: 0.5, bgcolor: 'error.light', color: 'error.dark', borderRadius: '8px', fontSize: '11px', fontWeight: 800 }}>
                REJECTED
              </Box>
            )}
            {['UPLOADED', 'OCR_PROCESSING', 'MANUAL_REVIEW', 'PENDING'].includes(documents.status) && (
              <Box sx={{ px: 1.5, py: 0.5, bgcolor: 'warning.light', color: 'warning.dark', borderRadius: '8px', fontSize: '11px', fontWeight: 800 }}>
                PENDING REVIEW
              </Box>
            )}
          </Box>

          <Typography variant="body2" sx={{ color: 'text.secondary', mb: 4 }}>
            OCR is advisory only. Verify the private document scans and extracted fields before making a final decision.
          </Typography>
          <Alert severity={documents.ocrReviewRequired ? 'warning' : 'success'} sx={{ mb: 2 }}>
            OCR confidence: {documents.ocrConfidence == null ? 'n/a' : `${(Number(documents.ocrConfidence) * 100).toFixed(1)}%`} · Processor: {documents.ocrProcessorVersion || 'unknown'}
          </Alert>

          <Card variant="outlined" sx={{ p: 3, borderRadius: '16px', mb: 4, bgcolor: 'background.paper' }}>
            <Typography variant="subtitle1" sx={{ fontWeight: 800, mb: 2, color: 'primary.main' }}>
              Extracted Parameters
            </Typography>
            <Grid container spacing={2} sx={{ fontSize: '13px' }}>
              {[
                { label: "Driver's License Number", val: documents.licenseNumber || 'Not Found' },
                { label: "License Expiry Date", val: documents.licenseExpiry ? new Date(documents.licenseExpiry).toLocaleDateString() : 'Not Found' },
                { label: "Driver Age (calculated)", val: documents.age ? `${documents.age} Years` : 'Not Found' },
                { label: "National ID / Passport Number", val: documents.idNumber || 'Not Found' },
                { label: "ID Card Expiry Date", val: documents.idExpiry ? new Date(documents.idExpiry).toLocaleDateString() : 'Not Found' },
                { label: "Verified Residential Address", val: documents.address || 'Not Found' },
              ].map((field, i) => (
                <React.Fragment key={i}>
                  <Grid item xs={6} sx={{ color: 'text.secondary', fontWeight: 600 }}>{field.label}:</Grid>
                  <Grid item xs={6} sx={{ textAlign: 'right', fontWeight: 700, color: 'text.primary' }}>{field.val}</Grid>
                  {i < 5 && <Grid item xs={12}><Divider /></Grid>}
                </React.Fragment>
              ))}
            </Grid>
          </Card>

          {/* Verification CTA Controls with Disabled States [1] */}
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6}>
              <Button
                variant="contained"
                color="success"
                fullWidth
                size="large"
                disabled={loading || documents.status !== 'MANUAL_REVIEW'}
                onClick={() => setPendingStatus('APPROVED')}
                startIcon={!loading && <CheckCircleIcon />}
                sx={{ py: 1.5, fontWeight: 700, textTransform: 'none', borderRadius: '8px' }}
              >
                {loading ? <CircularProgress size={20} color="inherit" /> : 'Approve Verification'}
              </Button>
            </Grid>
            <Grid item xs={12} sm={6}>
              <Button
                variant="contained"
                color="error"
                fullWidth
                size="large"
                disabled={loading || documents.status !== 'MANUAL_REVIEW'}
                onClick={() => setPendingStatus('REJECTED')}
                startIcon={!loading && <CancelIcon />}
                sx={{ py: 1.5, fontWeight: 700, textTransform: 'none', borderRadius: '8px' }}
              >
                {loading ? <CircularProgress size={20} color="inherit" /> : 'Reject Documents'}
              </Button>
            </Grid>
          </Grid>

        </Grid>
      </Grid>

      <Dialog
        open={!!pendingStatus}
        onClose={loading ? undefined : () => setPendingStatus(null)}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle sx={{ fontWeight: 800 }}>
          {pendingStatus === 'APPROVED' ? 'Approve documents?' : 'Reject documents?'}
        </DialogTitle>
        <DialogContent>
          <DialogContentText>
            {pendingStatus === 'APPROVED'
              ? 'This will mark the customer documents as approved and allow the booking workflow to continue.'
              : 'This will reject the current documents and require the customer or admin to upload corrected documents before the booking expires.'}
          </DialogContentText>
          {pendingStatus === 'REJECTED' && (
            <TextField
              autoFocus
              fullWidth
              required
              multiline
              minRows={3}
              label="Rejection reason"
              value={rejectionReason}
              onChange={(event) => setRejectionReason(event.target.value)}
              sx={{ mt: 2 }}
            />
          )}
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2, gap: 1 }}>
          <Button
            variant="outlined"
            disabled={loading || (pendingStatus === 'REJECTED' && !rejectionReason.trim())}
            onClick={() => setPendingStatus(null)}
            sx={{ textTransform: 'none', fontWeight: 700 }}
          >
            Cancel
          </Button>
          <Button
            variant="contained"
            color={pendingStatus === 'APPROVED' ? 'success' : 'error'}
            disabled={loading}
            onClick={handleConfirm}
            sx={{ textTransform: 'none', fontWeight: 800 }}
          >
            {loading ? <CircularProgress size={20} color="inherit" /> : pendingStatus === 'APPROVED' ? 'Approve' : 'Reject'}
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};
