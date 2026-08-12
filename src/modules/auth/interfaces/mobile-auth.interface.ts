import { IUserResponse } from '@/modules/users/interfaces';

export interface IMobileAuthResponse {
  accessToken: string;
  user: IUserResponse;
}
