export const AcRoles = ['user','admin','none'] as const
export type TAcRole = (typeof AcRoles)[number]
export interface IUser {
  _id:string,
  userId:string,
  password:string
  email:string,
  regDate:string,
  role:TAcRole
}
export interface IJWTPayload {
  role:TAcRole,
  userId:string,
  _id:string
}
export interface IAuthData {
  aceessToken:string,
  refreshToken:string,
  jwtInfo:IJWTPayload
  timeSaved?:string
}