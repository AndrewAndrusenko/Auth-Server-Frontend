import { createActionGroup, emptyProps, props } from "@ngrx/store";
import { ICustomLoginError, IJWTInfo } from "../../features/auth/models/auth.model";
import { IUser } from "@core/models/user.models";

export const coreActions = createActionGroup({
  source:'core',
  events:{
    'Storage Get UserData':emptyProps(),
    'Storage Get UserData Success':props<IJWTInfo>(),
    'Storage Get UserData Failure':emptyProps(),

    'Login':props<IUser>(),
    'Login Success':props<IJWTInfo>(),
    'Login Failure':props<ICustomLoginError>(),
  }
})