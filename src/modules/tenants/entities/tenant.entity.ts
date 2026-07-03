import { RestaurantProfile } from '../../restaurant/entities/restaurant-profile.entity';

export class Tenant {
  id: string;
  name: string;
  createdAt: Date;
  updatedAt: Date;

  restaurantProfiles?: RestaurantProfile[];
}
