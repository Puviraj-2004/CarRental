'use client';

import React, { useState, useEffect, useRef } from 'react';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import LinearProgress from '@mui/material/LinearProgress';
import CircularProgress from '@mui/material/CircularProgress';
import Alert from '@mui/material/Alert';
import Grid from '@mui/material/Grid';
import Divider from '@mui/material/Divider';
import FormControl from '@mui/material/FormControl';
import FormLabel from '@mui/material/FormLabel';
import IconButton from '@mui/material/IconButton';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import CloseIcon from '@mui/icons-material/Close';
import InfoIcon from '@mui/icons-material/Info';
import TextField from '@mui/material/TextField';
import EditIcon from '@mui/icons-material/Edit';
import Link from 'next/link';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import DialogActions from '@mui/material/DialogActions';
import PictureAsPdfIcon from '@mui/icons-material/PictureAsPdf';

interface UploadBoxProps {
  label: string;
  file: File | null;
  previewUrl: string | null;
  onFileChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onRemove: () => void;
  inputRef: React.RefObject<HTMLInputElement>;
  disabled: boolean;
}

const UploadBox: React.FC<UploadBoxProps> = ({
  label,
  file,
  previewUrl,
  onFileChange,
  onRemove,
  inputRef,
  disabled
}) => {
  const isPdf = file?.type === 'application/pdf' || file?.name.toLowerCase().endsWith('.pdf');

  return (
    <Box sx={{ mb: 2 }}>
      <FormLabel sx={{ fontWeight: 700, mb: 1, display: 'block', color: 'text.primary', fontSize: '13px' }}>
        {label}
      </FormLabel>
      <Box
        onClick={() => !disabled && inputRef.current?.click()}
        sx={{
          border: '2px dashed',
          borderColor: file ? 'primary.main' : 'grey.300',
          borderRadius: '12px',
          p: 3,
          textAlign: 'center',
          cursor: disabled ? 'not-allowed' : 'pointer',
          bgcolor: file ? 'primary.50' : 'grey.50',
          transition: '0.2s',
          '&:hover': { borderColor: disabled ? 'grey.300' : 'primary.main', bgcolor: disabled ? 'grey.50' : 'primary.50' }
        }}
      >
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,application/pdf"
          onChange={onFileChange}
          disabled={disabled}
          style={{ display: 'none' }}
        />
        <CloudUploadIcon sx={{ fontSize: 32, color: file ? 'primary.main' : 'grey.400', mb: 1 }} />
        <Typography variant="body2" sx={{ fontWeight: 600, fontSize: '13px' }}>
          {file ? file.name : 'Click to select file'}
        </Typography>
      </Box>

      {previewUrl && (
        <Box sx={{ mt: 1.5, position: 'relative', width: '100%', borderRadius: '12px', overflow: 'hidden', border: '1px solid', borderColor: 'grey.200', p: isPdf ? 2 : 0, bgcolor: isPdf ? 'grey.100' : 'transparent' }}>
          {isPdf ? (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, justifyContent: 'center', py: 2 }}>
              <PictureAsPdfIcon sx={{ color: 'error.main', fontSize: 32 }} />
              <Typography variant="body2" sx={{ fontWeight: 700 }}>PDF Document Uploaded</Typography>
            </Box>
          ) : (
            <img src={previewUrl} alt="Preview" style={{ width: '100%', maxHeight: '160px', objectFit: 'cover', display: 'block' }} />
          )}
          <IconButton
            disabled={disabled}
            onClick={onRemove}
            size="small"
            sx={{ position: 'absolute', top: 6, right: 6, bgcolor: 'error.main', color: '#fff', '&:hover': { bgcolor: 'error.dark' } }}
          >
            <CloseIcon sx={{ fontSize: 16 }} />
          </IconButton>
        </Box>
      )}
    </Box>
  );
};

interface DocumentUploadViewProps {
  t: (path: string) => string;
  onSubmit: (e: React.FormEvent) => void;
  error: string | null;
  loading: boolean;
  scanInProgress: boolean;
  phase: 'upload' | 'review';
  setPhase: (val: 'upload' | 'review') => void;
  licFront: File | null;
  setLicFront: (f: File | null) => void;
  licBack: File | null;
  setLicBack: (f: File | null) => void;
  idFront: File | null;
  setIdFront: (f: File | null) => void;
  idBack: File | null;
  setIdBack: (f: File | null) => void;
  addrProof: File | null;
  setAddrProof: (f: File | null) => void;
  licenseNumber: string;
  setLicenseNumber: (val: string) => void;
  licenseExpiry: string;
  setLicenseExpiry: (val: string) => void;
  idNumber: string;
  setIdNumber: (val: string) => void;
  idExpiry: string;
  setIdExpiry: (val: string) => void;
  address: string;
  setAddress: (val: string) => void;
  birthDate: string;
  setBirthDate: (val: string) => void;
  billIssueDate: string;
  setBillIssueDate: (val: string) => void;

  showReuseModal: boolean;
  onConfirmReuse: () => void;
  onDeclineReuse: () => void;
  
  showSaveConfirmModal: boolean;
  onCloseConfirmModal: () => void;
  onConfirmSaveWithProfile: () => void;
  onConfirmSaveBookingOnly: () => void;
  hasExistingProfileDoc: boolean;
  adminMode?: boolean;
}

export const DocumentUploadView: React.FC<DocumentUploadViewProps> = ({
  t,
  onSubmit,
  error,
  loading,
  scanInProgress,
  phase,
  setPhase,
  licFront,
  setLicFront,
  licBack,
  setLicBack,
  idFront,
  setIdFront,
  idBack,
  setIdBack,
  addrProof,
  setAddrProof,
  licenseNumber,
  setLicenseNumber,
  licenseExpiry,
  setLicenseExpiry,
  idNumber,
  setIdNumber,
  idExpiry,
  setIdExpiry,
  address,
  setAddress,
  birthDate,
  setBirthDate,
  billIssueDate,
  setBillIssueDate,

  showReuseModal,
  onConfirmReuse,
  onDeclineReuse,
  
  showSaveConfirmModal,
  onCloseConfirmModal,
  onConfirmSaveWithProfile,
  onConfirmSaveBookingOnly,
  hasExistingProfileDoc,
  adminMode = false,
}) => {
  const [scanProgress, setScanProgress] = useState(0);
  const [licFrontPreview, setLicFrontPreview] = useState<string | null>(null);
  const [licBackPreview, setLicBackPreview] = useState<string | null>(null);
  const [idFrontPreview, setIdFrontPreview] = useState<string | null>(null);
  const [idBackPreview, setIdBackPreview] = useState<string | null>(null);
  const [addrProofPreview, setAddrProofPreview] = useState<string | null>(null);

  const licFrontRef = useRef<HTMLInputElement>(null);
  const licBackRef = useRef<HTMLInputElement>(null);
  const idFrontRef = useRef<HTMLInputElement>(null);
  const idBackRef = useRef<HTMLInputElement>(null);
  const addrProofRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!scanInProgress) {
      setScanProgress(0);
      return;
    }

    setScanProgress(8);
    const milestones = [18, 32, 48, 62, 76, 88, 94];
    let index = 0;

    const timer = window.setInterval(() => {
      setScanProgress((current) => {
        const next = milestones[Math.min(index, milestones.length - 1)];
        index += 1;
        return Math.max(current, next);
      });
    }, 2400);

    return () => window.clearInterval(timer);
  }, [scanInProgress]);

  useEffect(() => {
    if (!licFront) return setLicFrontPreview(null);
    const url = URL.createObjectURL(licFront);
    setLicFrontPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [licFront]);

  useEffect(() => {
    if (!licBack) return setLicBackPreview(null);
    const url = URL.createObjectURL(licBack);
    setLicBackPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [licBack]);

  useEffect(() => {
    if (!idFront) return setIdFrontPreview(null);
    const url = URL.createObjectURL(idFront);
    setIdFrontPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [idFront]);

  useEffect(() => {
    if (!idBack) return setIdBackPreview(null);
    const url = URL.createObjectURL(idBack);
    setIdBackPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [idBack]);

  useEffect(() => {
    if (!addrProof) return setAddrProofPreview(null);
    const url = URL.createObjectURL(addrProof);
    setAddrProofPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [addrProof]);

  return (
    <Container maxWidth="lg" sx={{ py: 6 }}>
      
      <Box sx={{ mb: 5, display: 'flex', gap: 1, alignItems: 'center', bgcolor: 'primary.50', p: 2, borderRadius: '12px', border: '1px solid', borderColor: 'primary.100' }}>
        <Typography variant="body2" sx={{ fontWeight: 700, color: 'primary.main' }}>
          Step 1: Reservation (Complete)
        </Typography>
        <Typography variant="body2" sx={{ color: 'text.secondary', mx: 1 }}>➔</Typography>
        <Typography variant="body2" sx={{ fontWeight: 800, color: 'secondary.main' }}>
          Step 2: Document Verification (Active)
        </Typography>
        <Typography variant="body2" sx={{ color: 'text.secondary', mx: 1 }}>➔</Typography>
        <Typography variant="body2" sx={{ fontWeight: 700, color: 'text.secondary' }}>
          {adminMode ? 'Step 3: Admin Review' : 'Step 3: Payment (Pending)'}
        </Typography>
      </Box>

      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" sx={{ fontWeight: 800, letterSpacing: '-0.5px', mb: 1 }}>
          {phase === 'upload' ? 'Identity Verification (KYC)' : 'Verify Extracted Information'}
        </Typography>
        <Typography variant="body1" sx={{ color: 'text.secondary' }}>
          {phase === 'upload' 
            ? 'Please upload clear JPG, PNG, or PDF documents. OCR assists our staff, who will complete the final verification.'
            : 'Your details are being verified by our team.'}
        </Typography>
      </Box>

      {error && <Alert severity="error" sx={{ mb: 4, borderRadius: '8px' }}>{error}</Alert>}

      <Box component="form" onSubmit={onSubmit}>
        <Grid container spacing={4}>
          
          <Grid item xs={12} md={7}>
            
            {phase === 'upload' ? (
              <Card variant="outlined" sx={{ p: { xs: 3, md: 4 }, borderRadius: '16px', bgcolor: 'background.paper' }}>
                <Typography variant="h6" sx={{ fontWeight: 800, mb: 2, color: 'primary.main' }}>
                  Driver's License (Permis de conduire)
                </Typography>
                <Grid container spacing={2}>
                  <Grid item xs={12} sm={6}>
                    <UploadBox
                      label="License Front"
                      file={licFront}
                      previewUrl={licFrontPreview}
                      onFileChange={(e) => e.target.files?.[0] && setLicFront(e.target.files[0])}
                      onRemove={() => setLicFront(null)}
                      inputRef={licFrontRef}
                      disabled={loading}
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <UploadBox
                      label="License Back"
                      file={licBack}
                      previewUrl={licBackPreview}
                      onFileChange={(e) => e.target.files?.[0] && setLicBack(e.target.files[0])}
                      onRemove={() => setLicBack(null)}
                      inputRef={licBackRef}
                      disabled={loading}
                    />
                  </Grid>
                </Grid>

                <Divider sx={{ my: 3 }} />

                <Typography variant="h6" sx={{ fontWeight: 800, mb: 2, color: 'primary.main' }}>
                  National Identity Card (CNI)
                </Typography>
                <Grid container spacing={2}>
                  <Grid item xs={12} sm={6}>
                    <UploadBox
                      label="ID Card Front"
                      file={idFront}
                      previewUrl={idFrontPreview}
                      onFileChange={(e) => e.target.files?.[0] && setIdFront(e.target.files[0])}
                      onRemove={() => setIdFront(null)}
                      inputRef={idFrontRef}
                      disabled={loading}
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <UploadBox
                      label="ID Card Back"
                      file={idBack}
                      previewUrl={idBackPreview}
                      onFileChange={(e) => e.target.files?.[0] && setIdBack(e.target.files[0])}
                      onRemove={() => setIdBack(null)}
                      inputRef={idBackRef}
                      disabled={loading}
                    />
                  </Grid>
                </Grid>

                <Divider sx={{ my: 3 }} />

                <Typography variant="h6" sx={{ fontWeight: 800, mb: 2, color: 'primary.main' }}>
                  Proof of Address (Justificatif de domicile)
                </Typography>
                <UploadBox
                  label="Current Utility Bill / House Rent Receipt"
                  file={addrProof}
                  previewUrl={addrProofPreview}
                  onFileChange={(e) => e.target.files?.[0] && setAddrProof(e.target.files[0])}
                  onRemove={() => setAddrProof(null)}
                  inputRef={addrProofRef}
                  disabled={loading}
                />
              </Card>
            ) : (
              <Card variant="outlined" sx={{ p: { xs: 3, md: 4 }, borderRadius: '16px', bgcolor: 'background.paper' }}>
                <Typography variant="h6" sx={{ fontWeight: 800, mb: 3, display: 'flex', alignItems: 'center', gap: 1 }}>
                  <EditIcon sx={{ color: 'secondary.main' }} />
                  Verification Details
                </Typography>

                <Grid container spacing={3}>
                  
                  <Grid item xs={12} sm={6}>
                    <FormControl fullWidth required>
                      <FormLabel sx={{ fontWeight: 700, mb: 1, color: 'text.primary', fontSize: '13px' }}>
                        Driver's License Number
                      </FormLabel>
                      <TextField
                        value={licenseNumber}
                        onChange={(e) => setLicenseNumber(e.target.value)}
                        required
                        disabled={loading}
                        variant="outlined"
                        InputProps={{ sx: { borderRadius: '8px' } }}
                      />
                    </FormControl>
                  </Grid>

                  <Grid item xs={12} sm={6}>
                    <FormControl fullWidth required>
                      <FormLabel sx={{ fontWeight: 700, mb: 1, color: 'text.primary', fontSize: '13px' }}>
                        License Expiry Date
                      </FormLabel>
                      <input
                        type="date"
                        value={licenseExpiry}
                        onChange={(e) => setLicenseExpiry(e.target.value)}
                        required
                        disabled={loading}
                        style={{
                          width: '100%',
                          padding: '12px 14px',
                          borderRadius: '8px',
                          border: '1px solid #cbd5e1',
                          fontSize: '14px',
                          boxSizing: 'border-box',
                          fontFamily: 'inherit',
                          outline: 'none',
                          backgroundColor: 'transparent'
                        }}
                      />
                    </FormControl>
                  </Grid>

                  <Grid item xs={12} sm={6}>
                    <FormControl fullWidth required>
                      <FormLabel sx={{ fontWeight: 700, mb: 1, color: 'text.primary', fontSize: '13px' }}>
                        National ID Card Number
                      </FormLabel>
                      <TextField
                        value={idNumber}
                        onChange={(e) => setIdNumber(e.target.value)}
                        required
                        disabled={loading}
                        variant="outlined"
                        InputProps={{ sx: { borderRadius: '8px' } }}
                      />
                    </FormControl>
                  </Grid>

                  <Grid item xs={12} sm={6}>
                    <FormControl fullWidth required>
                      <FormLabel sx={{ fontWeight: 700, mb: 1, color: 'text.primary', fontSize: '13px' }}>
                        ID Card Expiry Date
                      </FormLabel>
                      <input
                        type="date"
                        value={idExpiry}
                        onChange={(e) => setIdExpiry(e.target.value)}
                        required
                        disabled={loading}
                        style={{
                          width: '100%',
                          padding: '12px 14px',
                          borderRadius: '8px',
                          border: '1px solid #cbd5e1',
                          fontSize: '14px',
                          boxSizing: 'border-box',
                          fontFamily: 'inherit',
                          outline: 'none',
                          backgroundColor: 'transparent'
                        }}
                      />
                    </FormControl>
                  </Grid>

                  <Grid item xs={12} sm={6}>
                    <FormControl fullWidth required>
                      <FormLabel sx={{ fontWeight: 700, mb: 1, color: 'text.primary', fontSize: '13px' }}>
                        Driver Birth Date
                      </FormLabel>
                      <input
                        type="date"
                        value={birthDate}
                        onChange={(e) => setBirthDate(e.target.value)}
                        required
                        disabled={loading}
                        style={{
                          width: '100%',
                          padding: '12px 14px',
                          borderRadius: '8px',
                          border: '1px solid #cbd5e1',
                          fontSize: '14px',
                          boxSizing: 'border-box',
                          fontFamily: 'inherit',
                          outline: 'none',
                          backgroundColor: 'transparent'
                        }}
                      />
                    </FormControl>
                  </Grid>

                  <Grid item xs={12} sm={6}>
                    <FormControl fullWidth required>
                      <FormLabel sx={{ fontWeight: 700, mb: 1, color: 'text.primary', fontSize: '13px' }}>
                        Proof of Address Issue Date
                      </FormLabel>
                      <input
                        type="date"
                        value={billIssueDate}
                        onChange={(e) => setBillIssueDate(e.target.value)}
                        required
                        disabled={loading}
                        style={{
                          width: '100%',
                          padding: '12px 14px',
                          borderRadius: '8px',
                          border: '1px solid #cbd5e1',
                          fontSize: '14px',
                          boxSizing: 'border-box',
                          fontFamily: 'inherit',
                          outline: 'none',
                          backgroundColor: 'transparent'
                        }}
                      />
                    </FormControl>
                  </Grid>

                  <Grid item xs={12}>
                    <FormControl fullWidth required>
                      <FormLabel sx={{ fontWeight: 700, mb: 1, color: 'text.primary', fontSize: '13px' }}>
                        Verified Residential Address
                      </FormLabel>
                      <TextField
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                        required
                        multiline
                        rows={2}
                        disabled={loading}
                        variant="outlined"
                        InputProps={{ sx: { borderRadius: '8px' } }}
                      />
                    </FormControl>
                  </Grid>

                </Grid>
              </Card>
            )}
          </Grid>

          <Grid item xs={12} md={5}>
            <Card variant="outlined" sx={{ p: 3, borderRadius: '16px', bgcolor: 'background.paper', mb: 3 }}>
              <Typography variant="h6" sx={{ fontWeight: 800, mb: 2, display: 'flex', alignItems: 'center', gap: 1 }}>
                <InfoIcon sx={{ color: 'secondary.main' }} />
                Upload Guidelines
              </Typography>
              <Typography variant="body2" sx={{ color: 'text.secondary', display: 'block', mb: 1.5, fontWeight: 500 }}>
                • Images must be clear, unblurry, and fully readable.
              </Typography>
              <Typography variant="body2" sx={{ color: 'text.secondary', display: 'block', mb: 1.5, fontWeight: 500 }}>
                • Ensure no details or edges of your documents are cut off.
              </Typography>
              <Typography variant="body2" sx={{ color: 'text.secondary', display: 'block', mb: 1.5, fontWeight: 500 }}>
                • The Utility Bill / Proof of Address must be dated within the last 3 months.
              </Typography>
              <Typography variant="body2" sx={{ color: 'text.secondary', display: 'block', mb: 1.5, fontWeight: 500 }}>
                • Maximum file size allowed is 10 MB per file.
              </Typography>
            </Card>

            {phase === 'upload' && scanInProgress && (
              <Card variant="outlined" sx={{ p: 2.5, borderRadius: 2, bgcolor: 'background.paper', mb: 3 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                  <Typography variant="subtitle2" sx={{ fontWeight: 800 }}>
                    {t('documents.scan.title')}
                  </Typography>
                  <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 700 }}>
                    {Math.round(scanProgress)}%
                  </Typography>
                </Box>
                <LinearProgress
                  variant="determinate"
                  value={scanProgress}
                  sx={{ height: 8, borderRadius: 999, bgcolor: 'primary.light' }}
                />
                <Typography variant="body2" sx={{ color: 'text.secondary', mt: 1.25, fontWeight: 600 }}>
                  {scanProgress < 45
                    ? t('documents.scan.uploading')
                    : scanProgress < 88
                      ? t('documents.scan.extracting')
                      : t('documents.scan.finishing')}
                </Typography>
              </Card>
            )}

            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              
              {phase === 'upload' ? (
                <Button
                  type="submit"
                  variant="contained"
                  size="large"
                  fullWidth
                  disabled={loading}
                  sx={{ py: 1.6, fontWeight: 700, textTransform: 'none', borderRadius: '8px', fontSize: '15px' }}
                >
                  {loading ? (
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <CircularProgress size={20} color="inherit" />
                      <Typography variant="body2" sx={{ fontWeight: 700 }}>Uploading & processing securely...</Typography>
                    </Box>
                  ) : (
                    'Upload & submit for verification'
                  )}
                </Button>
              ) : (
                <Button
                  type="submit"
                  variant="contained"
                  size="large"
                  fullWidth
                  disabled={loading}
                  sx={{ py: 1.6, fontWeight: 700, textTransform: 'none', borderRadius: '8px', fontSize: '15px' }}
                >
                  {loading ? (
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <CircularProgress size={20} color="inherit" />
                      <Typography variant="body2" sx={{ fontWeight: 700 }}>Validating...</Typography>
                    </Box>
                  ) : (
                    'Confirm & Save Documents'
                  )}
                </Button>
              )}

              {phase === 'review' && (
                <Button
                  variant="outlined"
                  fullWidth
                  disabled={loading}
                  onClick={() => setPhase('upload')}
                  sx={{ py: 1.5, fontWeight: 700, textTransform: 'none', borderRadius: '8px' }}
                >
                  Back to File Upload
                </Button>
              )}

              <Button
                component={Link}
                href={adminMode ? '/admin/bookings/onsite' : '/cars'}
                variant="outlined"
                disabled={loading}
                sx={{ py: 1.5, fontWeight: 700, textTransform: 'none', borderRadius: '8px' }}
              >
                Cancel and Exit
              </Button>
            </Box>
          </Grid>

        </Grid>
      </Box>

      {!adminMode && (
      <Dialog
        open={showReuseModal}
        onClose={() => {}} 
        disableEscapeKeyDown
        aria-labelledby="reuse-dialog-title"
        aria-describedby="reuse-dialog-description"
        PaperProps={{ sx: { borderRadius: '16px', p: 1 } }}
      >
        <DialogTitle id="reuse-dialog-title" sx={{ fontWeight: 800 }}>
          Use Saved Documents?
        </DialogTitle>
        <DialogContent>
          <DialogContentText id="reuse-dialog-description" sx={{ color: 'text.secondary' }}>
            We found previously uploaded and approved verification documents associated with your profile. 
            Would you like to auto-populate and reuse these saved documents for this booking?
          </DialogContentText>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2, gap: 1 }}>
          <Button 
            onClick={onDeclineReuse} 
            variant="outlined" 
            sx={{ fontWeight: 700, textTransform: 'none', borderRadius: '8px' }}
          >
            No, upload new ones
          </Button>
          <Button 
            onClick={onConfirmReuse} 
            variant="contained" 
            autoFocus 
            sx={{ fontWeight: 700, textTransform: 'none', borderRadius: '8px' }}
          >
            Yes, use saved documents
          </Button>
        </DialogActions>
      </Dialog>
      )}

      {!adminMode && (
      <Dialog
        open={showSaveConfirmModal}
        onClose={onCloseConfirmModal}
        aria-labelledby="confirm-save-title"
        aria-describedby="confirm-save-description"
        PaperProps={{ sx: { borderRadius: '16px', p: 1 } }}
      >
        <DialogTitle id="confirm-save-title" sx={{ fontWeight: 800 }}>
          {hasExistingProfileDoc ? 'Update Saved Profile Documents?' : 'Save Documents to Profile?'}
        </DialogTitle>
        <DialogContent>
          <DialogContentText id="confirm-save-description" sx={{ color: 'text.secondary' }}>
            {hasExistingProfileDoc 
              ? 'Do you want to overwrite your existing saved profile documents with these newly uploaded and verified documents?'
              : 'Would you like to save these verified documents directly to your user profile so they can be reused automatically on future rentals?'}
          </DialogContentText>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2, gap: 1, flexDirection: 'column' }}>
          <Button 
            onClick={onConfirmSaveWithProfile} 
            variant="contained" 
            fullWidth
            sx={{ fontWeight: 700, textTransform: 'none', borderRadius: '8px' }}
          >
            {hasExistingProfileDoc ? 'Yes, update existing saved documents' : 'Yes, save to my user profile'}
          </Button>
          <Button 
            onClick={onConfirmSaveBookingOnly} 
            variant="outlined" 
            fullWidth
            sx={{ fontWeight: 700, textTransform: 'none', borderRadius: '8px' }}
          >
            No, only use them for this booking
          </Button>
          <Button 
            onClick={onCloseConfirmModal} 
            variant="text" 
            fullWidth
            sx={{ fontWeight: 700, textTransform: 'none', borderRadius: '8px', color: 'text.secondary' }}
          >
            Cancel and edit details
          </Button>
        </DialogActions>
      </Dialog>
      )}

    </Container>
  );
};
