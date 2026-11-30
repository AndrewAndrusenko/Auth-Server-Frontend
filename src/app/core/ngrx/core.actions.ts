import { createActionGroup, emptyProps, props } from "@ngrx/store";
import { IJWTPayload, IUser } from "@core/models/user.models";
import { IServerError } from "@core/models/errors-model";

export const coreActions = createActionGroup({
  source:'core',
  events:{
    'Storage Get UserData':emptyProps(),
    'Storage Get UserData Success':props<IJWTPayload>(),
    'Storage Get UserData Failure':emptyProps(),

    'Login':props<IUser>(),
    'Login Success':props<IJWTPayload>(),
    'Login Failure':props<IServerError>(),
    
    'Login Out':props<IUser>(),
    'Login Out Success':props<Pick<IJWTPayload,'userId'>>(),
    'Login Out Failure':props<IServerError>(),
  }
})