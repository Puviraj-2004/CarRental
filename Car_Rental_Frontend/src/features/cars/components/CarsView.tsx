'use client';

import React, { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Chip from '@mui/material/Chip';
import Container from '@mui/material/Container';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import Divider from '@mui/material/Divider';
import Drawer from '@mui/material/Drawer';
import FormControl from '@mui/material/FormControl';
import Grid from '@mui/material/Grid';
import IconButton from '@mui/material/IconButton';
import InputAdornment from '@mui/material/InputAdornment';
import InputLabel from '@mui/material/InputLabel';
import MenuItem from '@mui/material/MenuItem';
import Pagination from '@mui/material/Pagination';
import Paper from '@mui/material/Paper';
import Select from '@mui/material/Select';
import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import useMediaQuery from '@mui/material/useMediaQuery';
import { useTheme } from '@mui/material/styles';
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';
import CalendarMonthRoundedIcon from '@mui/icons-material/CalendarMonthRounded';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import DirectionsCarRoundedIcon from '@mui/icons-material/DirectionsCarRounded';
import FilterListRoundedIcon from '@mui/icons-material/FilterListRounded';
import LocalGasStationRoundedIcon from '@mui/icons-material/LocalGasStationRounded';
import LocationOnOutlinedIcon from '@mui/icons-material/LocationOnOutlined';
import SearchRoundedIcon from '@mui/icons-material/SearchRounded';
import {
  getDateRangeDurationDays,
  getLocalDateInputValue,
  getNextDateInputValue,
} from '@/lib/dateUtils';
import { formatMoney } from '@/lib/moneyUtils';
import { replaceToken } from '@/lib/textUtils';
import type { Brand, Car, CarFilterInput, FuelType, PageInfo } from '../hooks/useCar';

interface CarsViewProps {
  t: (path: string) => string;
  cars: Car[];
  pageInfo?: PageInfo;
  loading: boolean;
  error: string | null;
  filters: CarFilterInput;
  sortBy?: string;
  brands: Brand[];
  fuelTypes: FuelType[];
  branches: { id: string; name: string; address?: string; timezone?: string; active?: boolean }[];
  startDate: string;
  endDate: string;
  returnBranchId?: string;
  onFilterChange: (name: any, val: any) => void;
  onClearFilters: () => void;
  onPageChange: (page: number) => void;
}

type ExtendedCarFilterInput = CarFilterInput & {
  modelId?: string;
};

export const CarsView: React.FC<CarsViewProps> = ({
  t,
  cars,
  pageInfo,
  loading,
  error,
  filters,
  sortBy = 'price_asc',
  brands,
  fuelTypes,
  branches,
  startDate,
  endDate,
  returnBranchId = '',
  onFilterChange,
  onClearFilters,
  onPageChange,
}) => {
  const router = useRouter();
  const theme = useTheme();
  const isMobileDrawer = useMediaQuery(theme.breakpoints.down('md'));

  const [filtersOpen, setFiltersOpen] = useState(false);
  const [selectedCar, setSelectedCar] = useState<Car | null>(null);
  const [activeModalImage, setActiveModalImage] = useState<string | null>(null);
  const [filterPromptOpen, setFilterPromptOpen] = useState(false);

  const typedFilters = filters as ExtendedCarFilterInput;
  const todayStr = getLocalDateInputValue();
  const activeBranches = useMemo(() => branches.filter((b) => b.active !== false), [branches]);
  const bookingDuration = getDateRangeDurationDays(startDate, endDate);
  const hasValidDates = Boolean(startDate && endDate && bookingDuration > 0);
  const hasInvalidDates = Boolean(startDate && endDate && bookingDuration <= 0);
  const resultCount = pageInfo?.totalCount ?? cars.length;

  const modelOptions = useMemo(() => {
    const fromBrands = brands.flatMap((brand: any) => {
      const models = brand.models || brand.carModels || [];
      return models.map((model: any) => ({
        id: String(model.id),
        name: String(model.name),
        brandId: String(brand.id),
      }));
    });

    const fromCars = cars.map((car) => {
      const model: any = car.model;
      const brand: any = car.model.brand;
      return {
        id: String(model.id ?? model.name),
        name: String(model.name),
        brandId: String(brand.id ?? brand.name),
      };
    });

    const map = new Map<string, { id: string; name: string; brandId?: string }>();
    [...fromBrands, ...fromCars].forEach((model) => {
      if (!model.id || !model.name) return;
      if (typedFilters.brandId && model.brandId && model.brandId !== String(typedFilters.brandId)) return;
      map.set(model.id, model);
    });
    return Array.from(map.values()).sort((a, b) => a.name.localeCompare(b.name));
  }, [brands, cars, typedFilters.brandId]);

  const activeFilterCount = useMemo(() => {
    return [
      typedFilters.brandId,
      typedFilters.modelId,
      typedFilters.fuelTypeId,
      typedFilters.branchId,
      returnBranchId,
      typedFilters.minPrice !== undefined ? String(typedFilters.minPrice) : '',
      typedFilters.maxPrice !== undefined ? String(typedFilters.maxPrice) : '',
      typedFilters.search,
      startDate,
      endDate,
    ].filter(Boolean).length;
  }, [
    typedFilters.brandId,
    typedFilters.modelId,
    typedFilters.fuelTypeId,
    typedFilters.branchId,
    returnBranchId,
    typedFilters.minPrice,
    typedFilters.maxPrice,
    typedFilters.search,
    startDate,
    endDate,
  ]);

  const hasRequiredBookingFilters = Boolean(
    typedFilters.branchId &&
      typedFilters.branchId !== '__unassigned' &&
      hasValidDates
  );

  const handleBookCar = (car: Car) => {
    if (!hasRequiredBookingFilters) {
      setFilterPromptOpen(true);
      return;
    }
    const params = new URLSearchParams({
      carId: car.id,
      branchId: String(typedFilters.branchId),
      startDate,
      endDate,
    });
    if (returnBranchId) params.set('returnBranchId', returnBranchId);
    setSelectedCar(null);
    router.push(`/booking?${params.toString()}`);
  };

  const vehicleFilterControls = (
    <Stack
      direction={{ xs: 'column', md: 'row' }}
      spacing={1.5}
      alignItems={{ xs: 'stretch', md: 'center' }}
      flexWrap="wrap"
      useFlexGap
      sx={{ width: '100%' }}
    >
      <FormControl size="small" sx={{ minWidth: { xs: '100%', md: 135 } }}>
        <InputLabel>{t('cars.catalog.filters.brand')}</InputLabel>
        <Select
          label={t('cars.catalog.filters.brand')}
          value={typedFilters.brandId || ''}
          onChange={(event) => onFilterChange('brandId', event.target.value || undefined)}
        >
          <MenuItem value="">{t('cars.catalog.filters.allBrands')}</MenuItem>
          {brands.map((brand) => (
            <MenuItem key={brand.id} value={brand.id}>
              {brand.name}
            </MenuItem>
          ))}
        </Select>
      </FormControl>

      <FormControl size="small" sx={{ minWidth: { xs: '100%', md: 135 } }}>
        <InputLabel>{t('cars.catalog.filters.model')}</InputLabel>
        <Select
          label={t('cars.catalog.filters.model')}
          value={typedFilters.modelId || ''}
          onChange={(event) => onFilterChange('modelId', event.target.value || undefined)}
        >
          <MenuItem value="">{t('cars.catalog.filters.allModels')}</MenuItem>
          {modelOptions.map((model) => (
            <MenuItem key={model.id} value={model.id}>
              {model.name}
            </MenuItem>
          ))}
        </Select>
      </FormControl>

      <FormControl size="small" sx={{ minWidth: { xs: '100%', md: 145 } }}>
        <InputLabel>{t('cars.catalog.filters.fuelType')}</InputLabel>
        <Select
          label={t('cars.catalog.filters.fuelType')}
          value={typedFilters.fuelTypeId || ''}
          onChange={(event) => onFilterChange('fuelTypeId', event.target.value || undefined)}
        >
          <MenuItem value="">{t('cars.catalog.filters.allFuels')}</MenuItem>
          {fuelTypes.map((fuelType) => (
            <MenuItem key={fuelType.id} value={fuelType.id}>
              {fuelType.name}
            </MenuItem>
          ))}
        </Select>
      </FormControl>

      <Stack direction="row" spacing={1} alignItems="center" sx={{ width: { xs: '100%', md: 'auto' } }}>
        <TextField
          size="small"
          type="number"
          label="Min €"
          inputProps={{ min: 0, step: 1 }}
          value={typedFilters.minPrice ?? ''}
          onChange={(event) => onFilterChange('minPrice', event.target.value)}
          sx={{ width: { xs: '50%', md: 96 } }}
        />
        <TextField
          size="small"
          type="number"
          label="Max €"
          inputProps={{ min: 0, step: 1 }}
          value={typedFilters.maxPrice ?? ''}
          onChange={(event) => onFilterChange('maxPrice', event.target.value)}
          sx={{ width: { xs: '50%', md: 96 } }}
        />
      </Stack>
    </Stack>
  );

  return (
    <Box
      sx={{
        bgcolor: 'background.default',
        minHeight: '100%',
        pb: { xs: 8, md: 10 },
        overflowX: 'clip',
      }}
    >
      <Container maxWidth="lg" sx={{ pt: { xs: 3, md: 5 }, px: { xs: 2, sm: 3 } }}>
        {/* Page Header */}
        <Box sx={{ mb: { xs: 2.5, md: 3.5 } }}>
          <Typography component="h1" variant="h2">
            {t('navbar.cars')}
          </Typography>
          <Typography color="text.secondary" sx={{ mt: 0.75, maxWidth: 640 }}>
            {t('cars.catalog.availabilityHint')}
          </Typography>
        </Box>

        {/* Top Trip & Search Bar (Matches Clean Horizontal Layout) */}
        <Paper variant="outlined" sx={{ p: { xs: 2, md: 2.25 }, borderRadius: 2, mb: 2 }}>
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: {
                xs: '1fr',
                sm: 'repeat(2, minmax(0, 1fr))',
                lg: '1.1fr 1fr 1fr 1.4fr',
              },
              gap: 1.5,
              alignItems: 'end',
            }}
          >
            <TextField
              fullWidth
              size="small"
              label={t('cars.catalog.filters.search')}
              placeholder={t('cars.catalog.filters.searchPlaceholder')}
              value={typedFilters.search || ''}
              onChange={(event) => onFilterChange('search', event.target.value || undefined)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchRoundedIcon fontSize="small" color="action" />
                  </InputAdornment>
                ),
              }}
            />

            <TextField
              fullWidth
              select
              size="small"
              label={t('flow.pickupLocation')}
              value={typedFilters.branchId || ''}
              onChange={(event) => onFilterChange('branchId', event.target.value || undefined)}
              SelectProps={{ native: true }}
              InputLabelProps={{ shrink: true }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <LocationOnOutlinedIcon fontSize="small" color="action" />
                  </InputAdornment>
                ),
              }}
            >
              <option value="">{t('flow.allPickupLocations')}</option>
              {activeBranches.map((branch) => (
                <option key={branch.id} value={branch.id}>
                  {branch.name}
                </option>
              ))}
            </TextField>

            <TextField
              fullWidth
              select
              size="small"
              label={t('flow.dropoffLocation')}
              value={returnBranchId}
              onChange={(event) => onFilterChange('returnBranchId', event.target.value || undefined)}
              SelectProps={{ native: true }}
              InputLabelProps={{ shrink: true }}
            >
              <option value="">{t('flow.sameAsPickup')}</option>
              {activeBranches.map((branch) => (
                <option key={branch.id} value={branch.id}>
                  {branch.name}
                </option>
              ))}
            </TextField>

            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' },
                gap: 1,
                gridColumn: { xs: '1', sm: '1 / -1', lg: 'auto' },
              }}
            >
              <TextField
                fullWidth
                size="small"
                type="date"
                label={t('cars.catalog.pickupDate')}
                value={startDate}
                inputProps={{ min: todayStr }}
                InputLabelProps={{ shrink: true }}
                onChange={(event) => onFilterChange('startDate', event.target.value)}
              />
              <TextField
                fullWidth
                size="small"
                type="date"
                label={t('cars.catalog.returnDate')}
                value={endDate}
                inputProps={{ min: getNextDateInputValue(startDate) }}
                InputLabelProps={{ shrink: true }}
                onChange={(event) => onFilterChange('endDate', event.target.value)}
              />
            </Box>
          </Box>
        </Paper>

        {/* Desktop Secondary Filter Strip */}
        <Paper
          variant="outlined"
          sx={{
            display: { xs: 'none', md: 'flex' },
            alignItems: 'center',
            gap: 2.5,
            p: 2,
            borderRadius: 2,
            mb: 3,
          }}
        >
          <Stack direction="row" spacing={1.5} alignItems="center" sx={{ flexShrink: 0 }}>
            <Box>
              <Typography variant="subtitle2" sx={{ fontWeight: 800 }}>
                {t('cars.catalog.filters.title')}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {activeFilterCount > 0
                  ? replaceToken(t('cars.catalog.filters.activeCount'), '{count}', String(activeFilterCount))
                  : 'No active filters'}
              </Typography>
            </Box>
            {activeFilterCount > 0 && (
              <Button size="small" onClick={onClearFilters} sx={{ minHeight: 32, px: 1 }}>
                {t('cars.catalog.filters.clear')}
              </Button>
            )}
          </Stack>

          <Divider orientation="vertical" flexItem />

          <Box sx={{ flex: 1, minWidth: 0 }}>{vehicleFilterControls}</Box>
        </Paper>

        {/* Mobile Filter Trigger */}
        <Box sx={{ display: { xs: 'flex', md: 'none' }, gap: 1, mb: 2.5 }}>
          <Button
            fullWidth
            variant={activeFilterCount > 0 ? 'contained' : 'outlined'}
            onClick={() => setFiltersOpen(true)}
            startIcon={<FilterListRoundedIcon fontSize="small" />}
            sx={{ minHeight: 44 }}
          >
            {t('cars.catalog.filters.button')}
            {activeFilterCount > 0 ? ` (${activeFilterCount})` : ''}
          </Button>
          {activeFilterCount > 0 && (
            <Button variant="outlined" onClick={onClearFilters} sx={{ minHeight: 44, flexShrink: 0 }}>
              {t('cars.catalog.filters.clear')}
            </Button>
          )}
        </Box>

        {hasInvalidDates && (
          <Alert severity="warning" sx={{ mb: 2.5 }}>
            {t('cars.catalog.invalidDateHint')}
          </Alert>
        )}

        {error && (
          <Alert severity="error" sx={{ mb: 2.5 }}>
            {error}
          </Alert>
        )}

        {/* Results Header + Sort */}
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          spacing={1.5}
          alignItems={{ xs: 'flex-start', sm: 'center' }}
          justifyContent="space-between"
          sx={{ mb: 2.5 }}
        >
          <Box>
            <Typography variant="subtitle1" sx={{ fontWeight: 800 }}>
              {replaceToken(t('cars.catalog.vehicleCount'), '{count}', String(resultCount))}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {hasValidDates ? t('cars.catalog.liveAvailability') : t('cars.catalog.noDatesCta')}
            </Typography>
          </Box>

          <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap sx={{ width: { xs: '100%', sm: 'auto' }, justifyContent: { xs: 'space-between', sm: 'flex-end' } }}>
            {hasValidDates && (
              <Chip
                icon={<CalendarMonthRoundedIcon />}
                label={`${startDate} → ${endDate}`}
                size="small"
                color="primary"
                variant="outlined"
              />
            )}
            <FormControl size="small" sx={{ minWidth: 180 }}>
              <InputLabel>{t('flow.sortBy')}</InputLabel>
              <Select
                label={t('flow.sortBy')}
                value={sortBy}
                onChange={(event) => onFilterChange('sort', event.target.value)}
              >
                <MenuItem value="price_asc">{t('flow.priceLowHigh')}</MenuItem>
                <MenuItem value="price_desc">{t('flow.priceHighLow')}</MenuItem>
                <MenuItem value="name_asc">{t('flow.vehicleAZ')}</MenuItem>
              </Select>
            </FormControl>
          </Stack>
        </Stack>

        {/* Vehicle Cards Grid */}
        {loading ? (
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, minmax(0, 1fr))', md: 'repeat(3, minmax(0, 1fr))' },
              gap: 2.5,
            }}
          >
            {[1, 2, 3].map((item) => (
              <Card key={item} variant="outlined" sx={{ p: 2 }}>
                <Skeleton variant="rectangular" height={190} sx={{ borderRadius: 1.5, mb: 2 }} />
                <Skeleton width="65%" height={28} />
                <Skeleton width="45%" height={20} sx={{ mb: 2 }} />
                <Skeleton height={44} />
              </Card>
            ))}
          </Box>
        ) : cars.length === 0 ? (
          <Paper variant="outlined" sx={{ p: { xs: 4, md: 6 }, textAlign: 'center', borderRadius: 2 }}>
            <DirectionsCarRoundedIcon color="disabled" sx={{ fontSize: 54, mb: 1.5 }} />
            <Typography variant="h6" sx={{ fontWeight: 800, mb: 0.75 }}>
              {t('cars.catalog.emptyTitle')}
            </Typography>
            <Typography color="text.secondary" sx={{ mb: 2 }}>
              {t('cars.catalog.emptyState')}
            </Typography>
            {activeFilterCount > 0 && (
              <Button variant="outlined" onClick={onClearFilters}>
                {t('cars.catalog.filters.clear')}
              </Button>
            )}
          </Paper>
        ) : (
          <Stack spacing={3}>
            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, minmax(0, 1fr))', md: 'repeat(3, minmax(0, 1fr))' },
                gap: 2.5,
              }}
            >
              {cars.map((car) => {
                const basePrice = Number(car.basePrice);
                const totalPrice = hasValidDates ? basePrice * bookingDuration : null;
                const carBranch = branches.find((b) => b.id === (car as any).branchId);
                const fuelName = car.fuelType?.name || t('cars.catalog.notAvailable');
                const specLabel = [fuelName, carBranch?.name].filter(Boolean).join(' · ');

                return (
                  <Card
                    key={car.id}
                    variant="outlined"
                    sx={{
                      height: '100%',
                      minWidth: 0,
                      display: 'flex',
                      flexDirection: 'column',
                      borderRadius: 2,
                      overflow: 'hidden',
                      bgcolor: 'background.paper',
                      transition: 'border-color 180ms ease, transform 180ms ease',
                      '&:hover': {
                        borderColor: 'primary.main',
                        transform: 'translateY(-2px)',
                      },
                    }}
                  >
                      {/* Clean Image Frame (objectFit: contain prevents edge cropping) */}
                      <Box
                        sx={{
                          position: 'relative',
                          height: 200,
                          bgcolor: '#FFFFFF',
                          p: 2,
                          pt: 5,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        <Chip
                          size="small"
                          icon={<LocalGasStationRoundedIcon sx={{ fontSize: 14 }} />}
                          label={specLabel}
                          variant="outlined"
                          sx={{
                            position: 'absolute',
                            top: 12,
                            left: 12,
                            maxWidth: 'calc(100% - 24px)',
                            bgcolor: 'rgba(255,255,255,0.92)',
                            borderColor: 'divider',
                            fontSize: 12,
                            fontWeight: 700,
                          }}
                        />

                        {car.primaryImageUrl ? (
                          <Box
                            component="img"
                            src={car.primaryImageUrl}
                            alt={`${car.model.brand.name} ${car.model.name}`}
                            sx={{
                              maxWidth: '100%',
                              maxHeight: '100%',
                              width: 'auto',
                              height: 'auto',
                              objectFit: 'contain',
                              display: 'block',
                            }}
                          />
                        ) : (
                          <Stack spacing={1} alignItems="center" color="text.secondary">
                            <DirectionsCarRoundedIcon sx={{ fontSize: 42 }} />
                            <Typography variant="caption">{t('cars.catalog.imageUnavailable')}</Typography>
                          </Stack>
                        )}
                      </Box>

                      <CardContent sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column', p: 2.5 }}>
                        <Typography variant="h6" sx={{ fontWeight: 800, lineHeight: 1.25, mb: 0.5 }}>
                          {car.model.brand.name} {car.model.name}
                        </Typography>

                        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                          {specLabel}
                        </Typography>

                        <Divider sx={{ mb: 2 }} />

                        <Stack spacing={0.4} sx={{ mb: 2.25, mt: 'auto' }}>
                          <Stack direction="row" justifyContent="space-between" alignItems="baseline">
                            <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 750 }}>
                              {hasValidDates ? `${bookingDuration}d estimated total` : t('cars.catalog.dailyRate')}
                            </Typography>
                            {hasValidDates && (
                              <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 700 }}>
                                {formatMoney(basePrice)} / day
                              </Typography>
                            )}
                          </Stack>

                          <Typography variant="h5" color="primary.main" sx={{ fontWeight: 850, lineHeight: 1.15 }}>
                            {totalPrice != null ? formatMoney(totalPrice) : `${formatMoney(basePrice)} / day`}
                          </Typography>

                          <Typography variant="caption" color="text.secondary">
                            {hasValidDates
                              ? `Available (${startDate} – ${endDate})`
                              : t('cars.catalog.selectDatesForTotal')}
                          </Typography>
                        </Stack>

                        <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 1 }}>
                          <Button
                            fullWidth
                            variant="outlined"
                            type="button"
                            onClick={() => {
                              setSelectedCar(car);
                              setActiveModalImage(car.primaryImageUrl || car.images?.[0]?.url || null);
                            }}
                            sx={{ minHeight: 44 }}
                          >
                            {t('cars.catalog.viewDetails')}
                          </Button>
                          <Button
                            fullWidth
                            variant="contained"
                            type="button"
                            onClick={() => handleBookCar(car)}
                            endIcon={<ArrowForwardRoundedIcon />}
                            sx={{ minHeight: 44 }}
                          >
                            {t('flow.book')}
                          </Button>
                        </Box>
                      </CardContent>
                  </Card>
                );
              })}
            </Box>

            {pageInfo && pageInfo.totalPages > 1 && (
              <Box sx={{ display: 'flex', justifyContent: 'center', pt: 2 }}>
                <Pagination
                  count={pageInfo.totalPages}
                  page={pageInfo.currentPage}
                  onChange={(_, page) => onPageChange(page)}
                  color="primary"
                />
              </Box>
            )}
          </Stack>
        )}
      </Container>

      {/* Mobile Filters Drawer */}
      <Drawer
        anchor="bottom"
        open={isMobileDrawer && filtersOpen}
        onClose={() => setFiltersOpen(false)}
        PaperProps={{ sx: { borderTopLeftRadius: 16, borderTopRightRadius: 16, p: 2.5 } }}
      >
        <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}>
          <Typography variant="h6" sx={{ fontWeight: 800 }}>
            {t('cars.catalog.filters.title')}
          </Typography>
          <IconButton onClick={() => setFiltersOpen(false)} aria-label="Close filters">
            <CloseRoundedIcon />
          </IconButton>
        </Stack>
        {vehicleFilterControls}
        <Button fullWidth variant="contained" onClick={() => setFiltersOpen(false)} sx={{ mt: 2.5, minHeight: 44 }}>
          {t('cars.catalog.filters.apply')}
        </Button>
      </Drawer>

      {/* Pop-up prompting user to apply branch and dates on filter before booking */}
      <Dialog
        open={filterPromptOpen}
        onClose={() => setFilterPromptOpen(false)}
        fullWidth
        maxWidth="xs"
        PaperProps={{ sx: { borderRadius: 2 } }}
      >
        <DialogTitle sx={{ fontWeight: 800, pb: 0.5 }}>
          {t('flow.applyFiltersFirst')}
        </DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.6 }}>
            {t('flow.applyFiltersBody')}
          </Typography>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5 }}>
          <Button
            variant="contained"
            fullWidth
            onClick={() => {
              setFilterPromptOpen(false);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            sx={{ minHeight: 44 }}
          >
            {t('flow.goToFilters')}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Clean Vehicle Details Pop-up Modal (stays on /cars, no redirect) */}
      <Dialog
        open={Boolean(selectedCar)}
        onClose={() => setSelectedCar(null)}
        fullWidth
        maxWidth="sm"
        PaperProps={{ sx: { borderRadius: 2, overflow: 'hidden' } }}
      >
        {selectedCar && (() => {
          const modalBranch = branches.find((b) => b.id === (selectedCar as any).branchId);
          const modalFuel = selectedCar.fuelType?.name || t('cars.catalog.notAvailable');
          const modalBasePrice = Number(selectedCar.basePrice);
          const modalTotalPrice = hasValidDates ? modalBasePrice * bookingDuration : null;
          const modalImages = Array.from(
            new Set(
              [selectedCar.primaryImageUrl, ...(selectedCar.images || []).map((img) => img.url)].filter(
                (url): url is string => Boolean(url)
              )
            )
          );
          const displayedModalImage = activeModalImage || modalImages[0] || null;

          return (
            <>
              <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', pb: 1 }}>
                <Box>
                  <Typography variant="h6" sx={{ fontWeight: 800 }}>
                    {selectedCar.model.brand.name} {selectedCar.model.name}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {[modalFuel, modalBranch?.name].filter(Boolean).join(' · ')}
                  </Typography>
                </Box>
                <IconButton onClick={() => setSelectedCar(null)} aria-label="Close details">
                  <CloseRoundedIcon />
                </IconButton>
              </DialogTitle>

              <DialogContent dividers sx={{ p: { xs: 2, sm: 3 } }}>
                <Stack spacing={2.5}>
                  <Box
                    sx={{
                      height: { xs: 190, sm: 240 },
                      bgcolor: '#FFFFFF',
                      borderRadius: 1.5,
                      border: '1px solid',
                      borderColor: 'divider',
                      p: 2,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    {displayedModalImage ? (
                      <Box
                        component="img"
                        src={displayedModalImage}
                        alt={`${selectedCar.model.brand.name} ${selectedCar.model.name}`}
                        sx={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain', display: 'block' }}
                      />
                    ) : (
                      <DirectionsCarRoundedIcon sx={{ fontSize: 48, color: 'text.secondary' }} />
                    )}
                  </Box>

                  {modalImages.length > 1 && (
                    <Box
                      sx={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fill, minmax(64px, 1fr))',
                        gap: 1,
                      }}
                    >
                      {modalImages.map((imgUrl, idx) => {
                        const isSelected = displayedModalImage === imgUrl;
                        return (
                          <Box
                            key={imgUrl}
                            component="button"
                            type="button"
                            onClick={() => setActiveModalImage(imgUrl)}
                            aria-label={`View photo ${idx + 1}`}
                            sx={{
                              height: 56,
                              p: 0.5,
                              borderRadius: 1.25,
                              border: '2px solid',
                              borderColor: isSelected ? 'primary.main' : 'divider',
                              bgcolor: '#FFFFFF',
                              cursor: 'pointer',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              overflow: 'hidden',
                            }}
                          >
                            <Box
                              component="img"
                              src={imgUrl}
                              alt={`Photo ${idx + 1}`}
                              sx={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain', display: 'block' }}
                            />
                          </Box>
                        );
                      })}
                    </Box>
                  )}

                  <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 1.5 }}>
                    <Box sx={{ p: 1.5, borderRadius: 1.5, bgcolor: 'background.default', border: '1px solid', borderColor: 'divider' }}>
                      <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 700 }}>
                        Brand & Model
                      </Typography>
                      <Typography variant="body2" sx={{ fontWeight: 800, mt: 0.25 }}>
                        {selectedCar.model.brand.name} {selectedCar.model.name}
                      </Typography>
                    </Box>

                    <Box sx={{ p: 1.5, borderRadius: 1.5, bgcolor: 'background.default', border: '1px solid', borderColor: 'divider' }}>
                      <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 700 }}>
                        Fuel type
                      </Typography>
                      <Typography variant="body2" sx={{ fontWeight: 800, mt: 0.25 }}>
                        {modalFuel}
                      </Typography>
                    </Box>

                    <Box sx={{ p: 1.5, borderRadius: 1.5, bgcolor: 'background.default', border: '1px solid', borderColor: 'divider' }}>
                      <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 700 }}>
                        Registration
                      </Typography>
                      <Typography variant="body2" sx={{ fontWeight: 800, mt: 0.25 }}>
                        {selectedCar.plateNumber}
                      </Typography>
                    </Box>

                    <Box sx={{ p: 1.5, borderRadius: 1.5, bgcolor: 'background.default', border: '1px solid', borderColor: 'divider' }}>
                      <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 700 }}>
                        Pickup branch
                      </Typography>
                      <Typography variant="body2" sx={{ fontWeight: 800, mt: 0.25 }}>
                        {modalBranch?.name || 'Main branch'}
                      </Typography>
                    </Box>
                  </Box>

                  {modalBranch?.address && (
                    <Stack direction="row" spacing={1} alignItems="flex-start" color="text.secondary">
                      <LocationOnOutlinedIcon fontSize="small" color="primary" sx={{ mt: 0.2 }} />
                      <Typography variant="body2">
                        <strong>{modalBranch.name}</strong> — {modalBranch.address}
                      </Typography>
                    </Stack>
                  )}

                  <Divider />

                  <Stack direction="row" justifyContent="space-between" alignItems="baseline">
                    <Box>
                      <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 750 }}>
                        {hasValidDates ? `${bookingDuration}d estimated total` : t('cars.catalog.dailyRate')}
                      </Typography>
                      <Typography variant="h5" color="primary.main" sx={{ fontWeight: 850 }}>
                        {modalTotalPrice != null ? formatMoney(modalTotalPrice) : `${formatMoney(modalBasePrice)} / day`}
                      </Typography>
                    </Box>
                    {hasValidDates && (
                      <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 650 }}>
                        {formatMoney(modalBasePrice)} / day
                      </Typography>
                    )}
                  </Stack>
                </Stack>
              </DialogContent>
            </>
          );
        })()}
      </Dialog>
    </Box>
  );
};
