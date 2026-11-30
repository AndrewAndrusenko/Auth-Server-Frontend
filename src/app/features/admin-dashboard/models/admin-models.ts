import { IAuthData, IJWTPayload } from "@core/models/user.models"

export type TRefreshTokenTable = IJWTPayload & Pick<IAuthData,'refreshToken'> 
export interface ITokenDeleted {
  userId:string,
  deleted:number
}