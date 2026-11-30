import { TAcRole } from "@core/models/user.models"

export type TResultType = 'success'|'error'|'null'


export interface IErrorMongoIndexDup{
  "errorResponse": {
      "index": number,
      "code": number,
      "errmsg": string,
   }
}
export interface ILogOut {
  userId:string,
  logout:boolean
}
export interface ISignUpResult {
  type:TResultType,
  msg:string 
  userSigned?:boolean
}
export interface IConfirmMail {
  id:string,
  token:string
}
export type SentMessageInfo = any;
export type TMailTypes ='PasswordRestMail'|'emailConfirmationMail'