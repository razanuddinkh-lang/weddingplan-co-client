export type UserRole = "customer" | "vendor" | "admin";
export type ServiceStatus = "pending" | "approved" | "rejected";
export type BookingStatus = "pending" | "accepted" | "rejected" | "cancelled";

export type WedService = {
  _id: string;
  vendorId: string;
  serviceName: string;
  category: string;
  description: string;
  price: number;
  location: string;
  images: string[];
  status: ServiceStatus;
  isActive: boolean;
  vendor?: { id: string; name: string; image?: string; businessName?: string; role?: string; subscriptionPlan?: string };
  createdAt: string;
};

export type WedBooking = {
  _id: string;
  serviceId: string;
  vendorId: string;
  customerId: string;
  eventDate: string;
  eventLocation: string;
  message?: string;
  status: BookingStatus;
  createdAt: string;
  service?: WedService;
  customer?: { name: string; email: string; image?: string };
  vendor?: { name: string; email: string; businessName?: string };
};

export type ApiUser = {
  id: string;
  name: string;
  email: string;
  image?: string;
  role: UserRole;
  isBlocked: boolean;
  businessName?: string;
  subscriptionPlan?: "free" | "premium";
  subscriptionExpiresAt?: string;
};
