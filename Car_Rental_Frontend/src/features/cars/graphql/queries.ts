import { gql } from '@apollo/client';

export const CREATE_VEHICLE_IMAGE_UPLOAD_TARGETS = gql`
  mutation CreateVehicleImageUploadTargets($carId: ID!, $files: [VehicleImageUploadRequestInput!]!) {
    createVehicleImageUploadTargets(carId: $carId, files: $files) { key uploadUrl publicUrl }
  }
`;

export const GET_CAR_QUERY = gql`
  query GetCar($id: ID!) {
    car(id: $id) {
      id
      branchId
      plateNumber
      basePrice
      status
      primaryImageUrl
      model {
        id
        name
        brand {
          id
          name
        }
      }
      fuelType {
        id
        name
      }
      images {
        id
        url
      }
    }
  }
`;

export const GET_CARS_QUERY = gql`
  query GetCars($pagination: PaginationInput, $filter: CarFilterInput) {
    cars(pagination: $pagination, filter: $filter) {
      items {
        id
        branchId
        plateNumber
        basePrice
        status
        primaryImageUrl
        model {
          id
          name
          brand {
            id
            name
          }
        }
        fuelType {
          id
          name
        }
        images {
          id
          url
        }
      }
      pageInfo {
        totalCount
        totalPages
        currentPage
        hasNextPage
        hasPreviousPage
      }
    }
  }
`;

export const GET_AVAILABLE_CARS_QUERY = gql`
  query GetAvailableCars($startDate: String!, $endDate: String!, $pagination: PaginationInput, $filter: CarFilterInput) {
    availableCars(startDate: $startDate, endDate: $endDate, pagination: $pagination, filter: $filter) {
      items {
        id
        branchId
        plateNumber
        basePrice
        status
        primaryImageUrl
        model {
          id
          name
          brand {
            id
            name
          }
        }
        fuelType {
          id
          name
        }
        images {
          id
          url
        }
      }
      pageInfo {
        totalCount
        totalPages
        currentPage
        hasNextPage
        hasPreviousPage
      }
    }
  }
`;

export const GET_FUEL_TYPES_QUERY = gql`
  query GetFuelTypes {
    fuelTypes {
      id
      name
    }
  }
`;

export const GET_CAR_AVAILABILITY_CALENDAR_QUERY = gql`
  query GetCarAvailabilityCalendar($carId: ID!, $month: Int!, $year: Int!) {
    carAvailabilityCalendar(carId: $carId, month: $month, year: $year) {
      date
      available
      bookingId
    }
  }
`;

export const GET_BRANDS_QUERY = gql`
  query GetBrands {
    brands {
      id
      name
    }
  }
`;

export const GET_MODELS_QUERY = gql`
  query GetModels {
    models {
      id
      name
      brand {
        id
      }
    }
  }
`;
