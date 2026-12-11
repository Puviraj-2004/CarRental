'use client';

import React from 'react';
import { useMutation } from '@apollo/client';
import VisibilityOffRoundedIcon from '@mui/icons-material/VisibilityOffRounded';
import VisibilityRoundedIcon from '@mui/icons-material/VisibilityRounded';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import IconButton from '@mui/material/IconButton';
import InputAdornment from '@mui/material/InputAdornment';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { useSession, signOut } from 'next-auth/react';
import { CHANGE_PASSWORD_MUTATION } from '@/features/profile/hooks/useProfile';
import { useLanguage } from '@/lib/LanguageContext';
import { useToast } from '@/lib/ToastContext';


export default function AdminAccountPage() {
  const { t } = useLanguage();
  const { showToast } = useToast();
  const [changePasswordMutation, { loading: changingPassword }] = useMutation(CHANGE_PASSWORD_MUTATION);
  const [loggingOut, setLoggingOut] = React.useState(false);
  const [passwordValues, setPasswordValues] = React.useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [visiblePasswords, setVisiblePasswords] = React.useState({
    currentPassword: false,
    newPassword: false,
    confirmPassword: false,
  });

  const handleLogout = async (): Promise<void> => {
    setLoggingOut(true);
    try {
    } finally {
      await signOut({ callbackUrl: '/' });
      setLoggingOut(false);
    }
  };

  const closeChangePasswordDialog = () => {
    if (changingPassword) return;
    setPasswordValues({ currentPassword: '', newPassword: '', confirmPassword: '' });
    setVisiblePasswords({ currentPassword: false, newPassword: false, confirmPassword: false });
  };

  const handlePasswordFieldChange =
    (field: keyof typeof passwordValues) =>
    (event: React.ChangeEvent<HTMLInputElement>) => {
      setPasswordValues((current) => ({ ...current, [field]: event.target.value }));
    };

  const togglePasswordVisibility = (field: keyof typeof visiblePasswords) => {
    setVisiblePasswords((current) => ({ ...current, [field]: !current[field] }));
  };

  const handleChangePassword = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (passwordValues.newPassword !== passwordValues.confirmPassword) {
      showToast(t('admin.changePassword.passwordMismatch'), 'error');
      return;
    }

    try {
      await changePasswordMutation({
        variables: {
          currentPassword: passwordValues.currentPassword,
          newPassword: passwordValues.newPassword,
        },
      });
      showToast(t('admin.changePassword.success'), 'success');
      closeChangePasswordDialog();
      await handleLogout();
    } catch (err) {
      showToast(err instanceof Error ? err.message : t('admin.changePassword.error'), 'error');
    }
  };

  const renderPasswordField = (
    field: keyof typeof passwordValues,
    labelKey: string,
    autoComplete: string,
  ) => (
    <TextField
      label={t(labelKey)}
      type={visiblePasswords[field] ? 'text' : 'password'}
      value={passwordValues[field]}
      onChange={handlePasswordFieldChange(field)}
      autoComplete={autoComplete}
      required
      fullWidth
      InputProps={{
        endAdornment: (
          <InputAdornment position="end">
            <IconButton
              size="small"
              edge="end"
              aria-label={visiblePasswords[field] ? t('admin.changePassword.hidePassword') : t('admin.changePassword.showPassword')}
              onClick={() => togglePasswordVisibility(field)}
            >
              {visiblePasswords[field] ? <VisibilityOffRoundedIcon fontSize="small" /> : <VisibilityRoundedIcon fontSize="small" />}
            </IconButton>
          </InputAdornment>
        ),
      }}
    />
  );


  const { data: session } = useSession();
  return <Box sx={{ maxWidth: 640, mx: 'auto', py: 2 }}>
    <Typography variant="h4" sx={{ mb: 3 }}>{t('admin.menu.account')}</Typography>
    <Box sx={{ mb: 3, p: 2.5, bgcolor: 'background.paper', border: '1px solid', borderColor: 'divider', borderRadius: 3 }}>
      <Typography sx={{ overflowWrap: 'anywhere' }}>{session?.user?.email}</Typography>
    </Box>
    <Box component="form" onSubmit={handleChangePassword} sx={{ p: { xs: 2, sm: 3 }, bgcolor: 'background.paper', border: '1px solid', borderColor: 'divider', borderRadius: 3 }}>
      <Typography variant="h6">{t('admin.changePassword.title')}</Typography>
      <Typography color="text.secondary" sx={{ mt: 1, mb: 3 }}>{t('admin.changePassword.description')}</Typography>
      <Stack spacing={2}>
        {renderPasswordField('currentPassword', 'admin.changePassword.currentPassword', 'current-password')}
        {renderPasswordField('newPassword', 'admin.changePassword.newPassword', 'new-password')}
        {renderPasswordField('confirmPassword', 'admin.changePassword.confirmPassword', 'new-password')}
        <Button type="submit" variant="contained" disabled={changingPassword || loggingOut}>
          {changingPassword || loggingOut ? <CircularProgress color="inherit" size={20} /> : t('admin.changePassword.submit')}
        </Button>
      </Stack>
    </Box>
  </Box>;
}
