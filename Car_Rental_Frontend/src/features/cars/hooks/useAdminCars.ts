import { useMutation, FetchResult, useApolloClient } from '@apollo/client';
import {
  ADD_CAR_MUTATION,
  UPDATE_CAR_MUTATION,
  DELETE_CAR_MUTATION,
  UPLOAD_CAR_IMAGES_MUTATION,
  DELETE_CAR_IMAGE_MUTATION,
  SET_PRIMARY_IMAGE_MUTATION
} from '../graphql/mutations';
import { CREATE_VEHICLE_IMAGE_UPLOAD_TARGETS } from '../graphql/queries';
import { Car } from './useCar';
import { validateFileSize } from '@/lib/fileValidation';

// Structure matching our backend schema expectation
export interface ImageInput {
  url: string;
  publicId: string;
}

export class VehiclePhotoUploadError extends Error {
  constructor(public readonly carId: string, public readonly plateNumber: string, cause: unknown) {
    super(`Vehicle ${plateNumber} was created, but its photos did not upload. Open the vehicle to retry. ${cause instanceof Error ? cause.message : ''}`);
    this.name = 'VehiclePhotoUploadError';
  }
}

export interface AddCarInput {
  branchId: string;
  modelId:      string;
  plateNumber:  string;
  fuelTypeId?:  string | null;
  basePrice:    number;
  status?:      'AVAILABLE' | 'RESERVED' | 'RENTED' | 'UNAVAILABLE' | 'MAINTENANCE' | null;
  photos?: File[];
}

export interface UpdateCarInput {
  plateNumber?:  string | null;
  fuelTypeId?:   string | null;
  basePrice?:    number | null;
  photos?: File[];
}

export interface UseAdminCarsReturn {
  executeAdd:          (input: AddCarInput) => Promise<FetchResult<{ addCar: Car }>>;
  loadingAdd:          boolean;
  executeUpdate:       (id: string, input: UpdateCarInput) => Promise<FetchResult<{ updateCar: Car }>>;
  loadingUpdate:       boolean;
  executeDelete:       (id: string) => Promise<FetchResult<{ deleteCar: boolean }>>;
  loadingDelete:       boolean;
  executeUploadImages: (carId: string, images: File[], setPrimary?: boolean) => Promise<FetchResult<{ uploadCarImages: Car }>>;
  loadingUpload:       boolean;
  executeDeleteImage:  (imageId: string) => Promise<FetchResult<{ deleteCarImage: boolean }>>;
  loadingDeleteImg:    boolean;
  executeSetPrimary:   (carId: string, imageId: string) => Promise<FetchResult<{ setPrimaryImage: Car }>>;
  loadingPrimary:      boolean;
}

export const useAdminCars = (): UseAdminCarsReturn => {
  const client = useApolloClient(); // Access the Apollo Client instance dynamically

  const [addCar, { loading: loadingAdd }] = useMutation<{ addCar: Car }, { input: any }>(
    ADD_CAR_MUTATION
  );

  const [updateCar, { loading: loadingUpdate }] = useMutation<{ updateCar: Car }, { id: string; input: any }>(
    UPDATE_CAR_MUTATION
  );

  const [deleteCar, { loading: loadingDelete }] = useMutation<{ deleteCar: boolean }, { id: string }>(
    DELETE_CAR_MUTATION
  );

  const [uploadCarImages, { loading: loadingUpload }] = useMutation<
    { uploadCarImages: Car },
    { carId: string; images: ImageInput[]; setPrimary?: boolean } // <-- Expects ImageInput array now
  >(UPLOAD_CAR_IMAGES_MUTATION);

  const [deleteCarImage, { loading: loadingDeleteImg }] = useMutation<{ deleteCarImage: boolean }, { imageId: string }>(
    DELETE_CAR_IMAGE_MUTATION
  );

  const [setPrimaryImage, { loading: loadingPrimary }] = useMutation<{ setPrimaryImage: Car }, { carId: string; imageId: string }>(
    SET_PRIMARY_IMAGE_MUTATION
  );

  // ── Secure Client Side Upload Orchestrator ───────────────────────────────
  const uploadToR2 = async (carId: string, file: File): Promise<ImageInput> => {

    validateFileSize(file.size, file.name, 'car_image');
    // 1. Ask backend for cryptographic upload signature
    const { data } = await client.query({
      query: CREATE_VEHICLE_IMAGE_UPLOAD_TARGETS,
      variables: { carId, files: [{ fileName: file.name, contentType: file.type, size: file.size }] },
      fetchPolicy: 'no-cache',
    });

    const target = data.createVehicleImageUploadTargets[0];
    let response: Response;
    try {
      response = await fetch(target.uploadUrl, { method: 'PUT', headers: { 'Content-Type': file.type }, body: file });
    } catch {
      throw new Error('Image upload could not reach storage. Check the public R2 bucket CORS settings for this site.');
    }

    if (!response.ok) {
      throw new Error(`Image upload failed (storage HTTP ${response.status}). Check R2 bucket permissions and CORS.`);
    }

    return { url: target.publicUrl, publicId: target.key };
  };

  // ── Execute actions through signed public R2 uploads ─────────────────────

  const executeAdd = async (input: AddCarInput) => {
    const result = await addCar({
      variables: {
        input: {
          modelId:      input.modelId,
          branchId:     input.branchId,
          plateNumber:  input.plateNumber,
          fuelTypeId:   input.fuelTypeId,
          basePrice:    input.basePrice,
          status:       input.status,
        }
      }
    });
    if (result.data?.addCar && input.photos?.length) {
      try {
        await executeUploadImages(result.data.addCar.id, input.photos, true);
      } catch (error) {
        throw new VehiclePhotoUploadError(result.data.addCar.id, result.data.addCar.plateNumber, error);
      }
    }
    return result;
  };

  const executeUpdate = async (id: string, input: UpdateCarInput) => {
    const result = await updateCar({
      variables: {
        id,
        input: {
          plateNumber:  input.plateNumber,
          fuelTypeId:   input.fuelTypeId,
          basePrice:    input.basePrice,
        }
      }
    });
    if (input.photos?.length) {
      try {
        await executeUploadImages(id, input.photos, false);
      } catch (error) {
        throw new Error(`Vehicle details were saved, but photos did not upload. Retry the photo upload. ${error instanceof Error ? error.message : ''}`);
      }
    }
    return result;
  };

  const executeDelete = async (id: string) => {
    return await deleteCar({ variables: { id } });
  };

  const executeUploadImages = async (carId: string, images: File[], setPrimary?: boolean) => {
    // Parallel direct uploads to public R2 storage.
    const uploadPromises = images.map(file => uploadToR2(carId, file));
    const imageMetaArray = await Promise.all(uploadPromises);

    return await uploadCarImages({
      variables: { 
        carId, 
        images: imageMetaArray, // Passes full metadata array to backend
        setPrimary 
      },
    });
  };

  const executeDeleteImage = async (imageId: string) => {
    return await deleteCarImage({ variables: { imageId } });
  };

  const executeSetPrimary = async (carId: string, imageId: string) => {
    return await setPrimaryImage({ variables: { carId, imageId } });
  };

  return {
    executeAdd,
    loadingAdd,
    executeUpdate,
    loadingUpdate,
    executeDelete,
    loadingDelete,
    executeUploadImages,
    loadingUpload,
    executeDeleteImage,
    loadingDeleteImg,
    executeSetPrimary,
    loadingPrimary,
  };
};
