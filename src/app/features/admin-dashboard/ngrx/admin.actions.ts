import { IUser } from "@core/models/user.models";
import { createActionGroup, emptyProps, props } from "@ngrx/store";
import { TRefreshTokenTable } from "../models/admin-models";

export const adminActions = createActionGroup({
  source:'users',
  events:{
    'Users Data Get' : props<{snack:boolean}>(),
    'Users Data Get Success' : props<{users:IUser[], snack:boolean}>(),
    'Users Data Get Failure' : emptyProps(),

    'User Delete' : props<{_id:string, userId:string}>(),
    'User Delete Success' : props<{_id:string, userId:string}>(),
    'User Delete Failure' : props<{userId:string}>(),

    'User Update Init' : emptyProps(),
    'User Update' : props<IUser>(),
    'User Update Success' : props<IUser>(),
    'User Update Failure' : props<IUser>(),

    'Token Data Get' : props<{snack:boolean}>(),
    'Token Data Get Success' : props<{tokens:TRefreshTokenTable[], snack:boolean}>(),
    'Token Data Get Failure' : emptyProps(),

    'Token Delete' : props<TRefreshTokenTable>(),
    'Token Delete Success' : props<{_id:string, userId:string}>(),
    'Token Delete Failure' : props<{userId:string}>(),
  }
})