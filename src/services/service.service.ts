import axiosInstance from "@/lib/axios";

export interface ServiceCategory {
  id: string;
  name: string;
  description?: string;
}

export interface ServiceAvailability {
  id: string;
  slot: string;
  startTime: string;
  endTime: string;
  isAvailable: boolean;
}

export interface ServiceTechnician {
  id: string;
  bio?: string | null;
  skills: string[];
  experience: string;
  pricing: number;
  location?: string | null;

  user: {
    id: string;
    name: string;
    email: string;
    address?: string | null;
  };

  availabilities?: ServiceAvailability[];
}

export interface Service {
  id: string;
  name: string;
  description: string;
  price: number;
  categoryId: string;
  technicianProfileId: string;

  category: ServiceCategory;
  technicianProfile: ServiceTechnician;

  averageRating: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface ServiceFilters {
  searchTerm?: string;
  categoryId?: string;
  location?: string;
  minPrice?: number;
  maxPrice?: number;
  rating?: number;
}

// Get All Services
export const getAllServices = async (
  filters?: ServiceFilters,
): Promise<Service[]> => {
  const response = await axiosInstance.get("/services", {
    params: filters,
  });

  return response.data.data;
};

// Get Single Service
export const getSingleService = async (id: string): Promise<Service> => {
  const response = await axiosInstance.get(`/services/${id}`);

  return response.data.data;
};
