import { IUser } from '@core/models/user.models';
import {createEntityAdapter, EntityState} from '@ngrx/entity'
import { createFeature, createReducer, on } from '@ngrx/store';
import { adminActions } from './admin.actions';
import { TFormAction } from '@shared/shared-models';
import { TRefreshTokenTable } from '../models/admin-models';
interface IAdminDBState extends EntityState<IUser> {
  isLoading:boolean,
  lastSuccessAction:TFormAction | null
}
const userAdapter = createEntityAdapter<IUser> ({
  selectId:(user) => user._id,
})

const initState:IAdminDBState = userAdapter.getInitialState({
  isLoading: false,
  lastSuccessAction:null
})

export const usersDataFeature = createFeature({
  name:'users',
  reducer: createReducer(
    initState,
    on(adminActions.usersDataGet, (state) => {
      return userAdapter.removeAll({...state, isLoading: true})
    }),
    on(adminActions.usersDataGetSuccess, (state, users) =>{
      return userAdapter.setAll(users.users,{...state, isLoading: false}) 
    }),
    on(adminActions.userDeleteFailure, (state) => ({...state, isLoading: false})),
    
    on(adminActions.userDelete, (state) => ({...state, isLoading: true})),
    on(adminActions.userDeleteSuccess, (state, id) =>{
      return userAdapter.removeOne(id._id,{...state, isLoading: false}) 
    }),
    on(adminActions.userDeleteFailure, (state) => ({...state, isLoading: false})),

    on(adminActions.userUpdateInit, (state) => ({...state, lastSuccessAction: null})),
    on(adminActions.userUpdate, (state) => ({...state, isLoading: true})),
    on(adminActions.userUpdateSuccess, (state, user) =>{
      return userAdapter.updateOne(
        {id:user._id, changes:user},
        {...state, isLoading: false, lastSuccessAction:'Edited'}
      ) 
    }),
    on(adminActions.userUpdateFailure, (state) => ({...state, isLoading: false})),
    
  ),
  extraSelectors:({selectUsersState}) => ({
    ...userAdapter.getSelectors(selectUsersState)
  })
})

interface ITokenDBState extends EntityState<TRefreshTokenTable> {
  isLoading:boolean,
  lastSuccessAction:TFormAction | null
}
const tokenAdapter = createEntityAdapter<TRefreshTokenTable> ({
  selectId:(user) => user._id,
})

const initTokenState:ITokenDBState = tokenAdapter.getInitialState({
  isLoading: false,
  lastSuccessAction:null
})
export const tokenFeature = createFeature({
  name:'token',
  reducer: createReducer(
    initTokenState,
    on(adminActions.tokenDataGet, (state) => {
      return tokenAdapter.removeAll({...state, isLoading: true})
    }),
    on(adminActions.tokenDataGetSuccess, (state, tokens) =>{
      return tokenAdapter.setAll(tokens.tokens,{...state, isLoading: false}) 
    }),
    on(adminActions.tokenDataGetFailure, (state) => ({...state, isLoading: false})),
    
    on(adminActions.tokenDelete, (state) => ({...state, isLoading: true})),
    on(adminActions.tokenDeleteSuccess, (state, id) =>{
      return tokenAdapter.removeOne(id._id,{...state, isLoading: false}) 
    }),
    on(adminActions.tokenDataGetFailure, (state) => ({...state, isLoading: false})),
  ),
  extraSelectors:({selectTokenState}) => ({
    ...tokenAdapter.getSelectors(selectTokenState)
  })
})