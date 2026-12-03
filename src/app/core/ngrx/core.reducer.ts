import { createFeature, createReducer, on } from "@ngrx/store";
import { coreActions } from "./core.actions";
import { IJWTPayload } from "@core/models/user.models";
import { IServerError } from "@core/models/errors-model";
export interface ICoreState {
  userData:IJWTPayload | null,
  isLoading:boolean,
  error:IServerError|null
}
const initialState:ICoreState = {
  userData: null,
  isLoading: false,
  error: null
}
export const coreFeature = createFeature({
  name:'core',
  reducer:createReducer(
    initialState,

    //init from storage
    on(coreActions.storageGetUserData,(state) => ({
      ...state,
      isLoading:true,
    })),
    on(coreActions.storageGetUserDataSuccess,(state, userData) => ({
      ...state,
      isLoading:false,
      userData
    })),
    on(coreActions.storageGetUserDataFailure,(state) => ({
      ...state,
      isLoading:false,
    })),

    //login
    on(coreActions.login, state => ({
      ...state,
      isLoading:true,
      error:null
    })),
    on(coreActions.loginSuccess, (state, userData)=> ({
      ...state,
      isLoading: false,
      userData
    })),
    on(coreActions.loginFailure, (state, error)=> ({
      ...state,
      isLoading: false,
      error
    })),

    //logout
    on(coreActions.logout, state => ({
      ...state,
      isLoading:true,
      error:null
    })),
    on(coreActions.logoutSuccess, (state)=> ({
      ...state,
      isLoading: false,
    })),
    on(coreActions.logoutFailure, (state, error)=> ({
      ...state,
      isLoading: false,
      error
    }))
  )
})