'use client';

import { useEffect, useState } from 'react';
import { Alert, Box, Button, Card, Dialog, DialogActions, DialogContent, DialogContentText, DialogTitle, Typography } from '@mui/material';
import { validateFileExtension, validateFileMime, validateFileSize } from '@/lib/fileValidation';

export function VehicleImagesField({ files, onChange, existing = [], coverUrl, disabled = false, onRemoveExisting, onSetCover }: {
  files: File[];
  onChange: (files: File[]) => void;
  existing?: Array<{ id: string; url: string }>;
  coverUrl?: string;
  disabled?: boolean;
  onRemoveExisting?: (id: string) => void | Promise<void>;
  onSetCover?: (id: string) => void | Promise<void>;
}) {
  const [previews, setPreviews] = useState<string[]>([]);
  const [fileError, setFileError] = useState('');
  const [removeId, setRemoveId] = useState<string | null>(null);
  useEffect(() => {
    const urls = files.map(file => URL.createObjectURL(file));
    setPreviews(urls);
    return () => urls.forEach(URL.revokeObjectURL);
  }, [files]);
  const selectFiles = (selected: File[]) => {
    setFileError('');
    if (files.length + selected.length > 12) {
      setFileError('Choose no more than 12 new photos at a time.');
      return;
    }
    try {
      selected.forEach(file => {
        if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type.toLowerCase()) || !/\.(jpe?g|png|webp)$/i.test(file.name)) {
          throw new Error(`File "${file.name}" must be a JPEG, PNG or WebP image.`);
        }
        validateFileExtension(file.name, 'car_image');
        validateFileMime(file.type, 'car_image');
        validateFileSize(file.size, file.name, 'car_image');
      });
      onChange([...files, ...selected]);
    } catch (error) {
      setFileError(error instanceof Error ? error.message : 'Could not add these photos.');
    }
  };
  return <Box>
    <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
      {onSetCover ? 'New photos join the gallery when you save. Cover and removal changes to existing photos apply immediately.' : 'Add up to 12 photos. The first becomes the cover when the vehicle is created.'}
    </Typography>
    {fileError && <Alert severity="error" sx={{ mb: 2 }}>{fileError}</Alert>}
    {(coverUrl || (!onSetCover && previews[0])) && <Box sx={{ mb: 2, p: 1, border: '1px solid', borderColor: 'divider', borderRadius: 2 }}>
      <Typography sx={{ fontWeight: 700, mb: 1 }}>{coverUrl ? 'Current cover' : 'Cover preview'}</Typography>
      <Box component="img" src={coverUrl || previews[0]} alt={coverUrl ? 'Current vehicle cover' : 'New vehicle cover preview'} sx={{ display: 'block', width: '100%', maxHeight: 300, objectFit: 'contain', bgcolor: 'background.default', borderRadius: 1 }} />
    </Box>}
    <Button component="label" variant="outlined" disabled={disabled} sx={{ mb: 1.5 }}>
      Add photos
      <input hidden type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={event => {
        const selected = Array.from(event.target.files ?? []);
        if (selected.length) selectFiles(selected);
        event.target.value = '';
      }} />
    </Button>
    <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 2 }}>{files.length} new photo{files.length === 1 ? '' : 's'} selected · JPEG, PNG or WebP · max 10 MB each</Typography>
    <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'repeat(2, minmax(0, 1fr))', sm: 'repeat(3, minmax(0, 1fr))' }, gap: 1.5 }}>
      {existing.map((image, index) => <Card key={image.id} variant="outlined" sx={{ overflow: 'hidden' }}>
        <Box component="img" src={image.url} alt={index === 0 ? 'Current cover' : `Current photo ${index + 1}`} sx={{ width: '100%', aspectRatio: '4 / 3', objectFit: 'contain', bgcolor: 'background.default' }} />
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', p: 1 }}>
          <Typography variant="caption">{image.url === coverUrl ? 'Cover photo' : 'Gallery photo'}</Typography>
          {onSetCover && image.url !== coverUrl && <Button size="small" disabled={disabled} onClick={() => onSetCover(image.id)}>Set cover</Button>}
          {onRemoveExisting && <Button size="small" color="error" disabled={disabled} onClick={() => setRemoveId(image.id)}>Remove</Button>}
        </Box>
      </Card>)}
      {previews.map((url, index) => <Card key={url} variant="outlined" sx={{ overflow: 'hidden' }}>
        <Box component="img" src={url} alt={`New photo ${index + 1}`} sx={{ width: '100%', aspectRatio: '4 / 3', objectFit: 'contain', bgcolor: 'background.default' }} />
        <Box sx={{ p: 1, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: .5 }}>
          <Typography variant="caption" noWrap title={files[index]?.name}>{!onSetCover && index === 0 ? 'New cover' : 'New gallery photo'}</Typography>
          <Button size="small" disabled={disabled} onClick={() => onChange(files.filter((_, i) => i !== index))}>Remove</Button>
        </Box>
      </Card>)}
    </Box>
    <Dialog open={!!removeId} onClose={() => setRemoveId(null)} maxWidth="xs" fullWidth>
      <DialogTitle>Remove vehicle photo?</DialogTitle>
      <DialogContent><DialogContentText>This photo will be removed immediately.</DialogContentText></DialogContent>
      <DialogActions><Button onClick={() => setRemoveId(null)}>Keep photo</Button><Button color="error" variant="contained" onClick={() => { if (removeId) void onRemoveExisting?.(removeId); setRemoveId(null); }}>Remove photo</Button></DialogActions>
    </Dialog>
  </Box>;
}
