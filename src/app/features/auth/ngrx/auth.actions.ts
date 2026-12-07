import { IServerError } from "@core/models/errors-model";
import { IUser } from "@core/models/user.models";
import { createActionGroup, emptyProps, props } from "@ngrx/store";
import { InsertOneResult } from "mongodb";

export const authActions = createActionGroup({
  'source': 'auth',
  'events': {
    'Signup':props<Pick<IUser,'userId'|'email'|'password'>>(),
    'Signup Success':props<InsertOneResult<IUser>>(),
    'Signup Failure':props<IServerError>(),

    'Email Confimaiton Failure':props<IServerError>(),

    'Email Confimaiton Resend':props<Pick<IUser, "email" | "_id">>(),
    'Email Confimaiton Resend Success':props<Pick<IUser,'_id'|'email'>>(),
    'Email Confimaiton Resend Fail':props<IServerError>(),

    'Email Confim':props<{id:string, token:string}>(),
    'Email Confim Success':emptyProps(),
    'Email Confim Failure':emptyProps(),

    'Password Reset Send':props<{email:string}>(),
    'Password Reset Send Success':emptyProps(),
    'Password Reset Send Failure':emptyProps(),

    'Password Reset Exec':props<{id:string, token:string, password:string}>(),
    'Password Reset Exec Success':emptyProps(),
    'Password Reset Exec Failure':emptyProps(),
  }
})