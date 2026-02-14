import { User } from '../../users/entities/user.entity';

export class AuthResponseDto {
  accessToken: string;
  user: {
    id: string;
    email: string;
    isActive: boolean;
  };

  constructor(accessToken: string, user: User) {
    this.accessToken = accessToken;
    this.user = {
      id: user.id,
      email: user.email,
      isActive: user.isActive,
    };
  }
}