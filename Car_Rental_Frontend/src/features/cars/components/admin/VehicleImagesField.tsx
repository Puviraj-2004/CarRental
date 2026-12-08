'use client';

import { useEffect, useState } from 'react';
import { Box, Button, Card, Typography } from '@mui/material';

export function VehicleImagesField({ files, onChange, existing = [], coverUrl, disabled = false, onRemoveExisting, onSetCover }: {
  files: File[];
  onChange: (files: File[]) => void;
  existing?: Array<{ id: string; url: string }>;
  coverUrl?: string;
  disabled?: boolean;
  onRemoveExisting?: (id: string) => void;
  onSetCover?: (id: string) => void;
}) {
  const [previews, setPreviews] = useState<string[]>([]);
  useEffect(() => {
    const urls = files.map(file => URL.createObjectURL(file));
    setPreviews(urls);
    return () => urls.forEach(URL.revokeObjectURL);
  }, [files]);
  return <Box>
    <Typography variant="h6" sx={{ mb: .5 }}>Vehicle photos</Typography>
    <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
      {existing.length ? 'Current cover and gallery are shown below. New photos are added when you save.' : 'Choose photos together. The first photo becomes the cover.'}
    </Typography>
    {coverUrl && <Box sx={{ mb: 2, p: 1, border: '1px solid', borderColor: 'divider', borderRadius: 2 }}>
      <Typography sx={{ fontWeight: 700, mb: 1 }}>Current cover</Typography>
      <Box component="img" src={coverUrl} alt="Current vehicle cover" sx={{ display: 'block', width: '100%', maxHeight: 300, objectFit: 'contain', bgcolor: 'background.default', borderRadius: 1 }} />
    </Box>}
    <Button component="label" variant="outlined" disabled={disabled} sx={{ mb: 1.5 }}>
      Add photos
      <input hidden type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={event => {
        const selected = Array.from(event.target.files ?? []);
        if (selected.length) onChange([...files, ...selected]);
        event.target.value = '';
      }} />
    </Button>
    <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 2 }}>JPEG, PNG or WebP · max 10 MB each · up to 12 photos</Typography>
    <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'repeat(2, minmax(0, 1fr))', sm: 'repeat(3, minmax(0, 1fr))' }, gap: 1.5 }}>
      {existing.map((image, index) => <Card key={image.id} variant="outlined" sx={{ overflow: 'hidden' }}>
        <Box component="img" src={image.url} alt={index === 0 ? 'Current cover' : `Current photo ${index + 1}`} sx={{ width: '100%', aspectRatio: '4 / 3', objectFit: 'contain', bgcolor: 'background.default' }} />
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', p: 1 }}>
          <Typography variant="caption">Gallery photo</Typography>
          {onSetCover && <Button size="small" disabled={disabled} onClick={() => onSetCover(image.id)}>Set cover</Button>}
          {onRemoveExisting && <Button size="small" color="error" disabled={disabled} onClick={() => onRemoveExisting(image.id)}>Remove</Button>}
        </Box>
      </Card>)}
      {previews.map((url, index) => <Card key={url} variant="outlined" sx={{ overflow: 'hidden' }}>
        <Box component="img" src={url} alt={`New photo ${index + 1}`} sx={{ width: '100%', aspectRatio: '4 / 3', objectFit: 'contain', bgcolor: 'background.default' }} />
        <Box sx={{ p: 1, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: .5 }}>
          <Typography variant="caption" noWrap title={files[index]?.name}>{existing.length === 0 && index === 0 ? 'Cover' : 'New photo'}</Typography>
          <Button size="small" disabled={disabled} onClick={() => onChange(files.filter((_, i) => i !== index))}>Remove</Button>
        </Box>
      </Card>)}
    </Box>
  </Box>;
}
