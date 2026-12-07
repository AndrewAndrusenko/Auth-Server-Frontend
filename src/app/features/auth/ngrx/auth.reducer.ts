import { IServerError } from "@core/models/errors-model";
import { createFeature, createReducer, on } from "@ngrx/store";
import { authActions } from "./auth.actions";
interface IAuthState {
  isLoading:boolean,
  error:IServerError|null,
}
const authIninState:IAuthState = {
  isLoading: false,
  error: null
}
export const signUpFeature = createFeature({
  'name':'auth',
  'reducer': createReducer(
    authIninState,
    on(authActions.signup,(state) => ({
      ...state,
      isLoading:true
    })),
    on(authActions.signupSuccess,(state) => ({
      ...state,
      isLoading:false
    })),
    on(authActions.signupFailure,(state, error) => ({
      ...state,
      isLoading:false,
      error
    })),
  )
})

const emailResendIninState:IAuthState = {
  isLoading: false,
  error: null
}
export const emailResendFeature = createFeature({
  'name':'resend',
  'reducer': createReducer(
    emailResendIninState,
    on(authActions.emailConfimaitonFailure,(state, error) => ({
      ...state,
      isLoading:false,
      error
    })),
    on(authActions.emailConfimaitonResend,(state) => ({
      ...state,
      isLoading:true
    })),
    on(authActions.emailConfimaitonResendSuccess,(state) => ({
      ...state,
      isLoading:false,
      error:null
    })),
    on(authActions.emailConfimaitonResendFail,(state) => ({
      ...state,
      isLoading:false,
    })),
  )
})

const emailConfirmInitState = {
  isLoading:false
}
export const emailConfirmFeature = createFeature({
  name:'email_confirm',
  reducer: createReducer(
    emailConfirmInitState,
    on(authActions.emailConfim,(state) => ({
      ...state,
      isLoading: true
    })),
    on(authActions.emailConfimSuccess,(state) => ({
      ...state,
      isLoading: false
    })),
    on(authActions.emailConfimFailure,(state) => ({
      ...state,
      isLoading: false
    }))
  )
})

const passwordResetInitState = {
  isLoading:false
}
export const passwordResetFeature = createFeature({
  name:'password_reset',
  reducer: createReducer(
    passwordResetInitState,
    on(authActions.passwordResetSend,(state) => ({
      ...state,
      isLoading:true
    })),
    on(authActions.passwordResetSendSuccess,(state) => ({
      ...state,
      isLoading: false
    })),
    on(authActions.passwordResetSendFailure,(state) => ({
      ...state,
      isLoading: false
    })),
    on(authActions.passwordResetExec,(state) => ({
      ...state,
      isLoading:true
    })),
    on(authActions.passwordResetExecSuccess,(state) => ({
      ...state,
      isLoading: false
    })),
    on(authActions.passwordResetExecFailure,(state) => ({
      ...state,
      isLoading: false
    }))
  )
})