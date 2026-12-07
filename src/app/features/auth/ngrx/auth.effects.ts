import { inject } from "@angular/core"
import { Actions, createEffect, ofType } from "@ngrx/effects"
import { authActions } from "./auth.actions"
import { catchError, exhaustMap, filter, map, of, tap } from "rxjs"
import { AuthApiService } from "../data-access/auth-api.service"
import { IUser } from "@core/models/user.models"
import { InsertOneResult } from "mongodb"
import { SnacksService } from "@shared/snacks.service"
import { MESSAGES } from "../models/message-consts"
import { coreActions } from "@core/ngrx/core.actions"
import { ConfigService } from "@core/services/config.service"
import { AuthService } from "../data-access/auth.service"
import { Router } from "@angular/router"
import { RoutesPaths } from "@core/models/routes.consts"
const getSuccess_Time_Out = ():number => inject(ConfigService).config?.SUCCESS_TIME_OUT || 3000;
export const signUpEffect = createEffect(
  (
    actions$ = inject(Actions), 
    authApiService = inject(AuthApiService), 
    snack = inject(SnacksService),
    successTime = getSuccess_Time_Out()
  ) =>
    actions$.pipe(
      ofType(authActions.signup),
      exhaustMap((userData) =>
        authApiService.setUser ({...userData, role:'user', link: `${window.location.href}/confirm-email/`}).pipe(
          tap(() => snack.openSnack(MESSAGES.msgSentEmail,'Ok','success-snackBar',undefined, successTime * 3)),
          map(res => authActions.signupSuccess(res as InsertOneResult<IUser>)),
          catchError((err) => of(authActions.signupFailure(err)))
        )
      )
    ),
    {functional:true}
)

export const errorEmailConfirmation = createEffect(
  (actions$ = inject(Actions)) =>
    actions$.pipe(
      ofType(authActions.signupFailure, coreActions.loginFailure),
      filter(err => err.errorResponse.name === 'EMAIL_NOT_CONFIRMED'),
      map(err => authActions.emailConfimaitonFailure(err))
    ),
    {functional:true}
)

export const resenEmailConfirmation = createEffect(
  (actions$ = inject(Actions), authApiService = inject(AuthApiService)) =>
    actions$.pipe(
      ofType(authActions.emailConfimaitonResend),
      exhaustMap((data) => 
        authApiService.resendEmailConfirmation({...data,link:`${window.location.href}/confirm-email/`}).pipe(
          map((data) => authActions.emailConfimaitonResendSuccess(data as Pick<IUser, "email" | "_id">)),
          catchError(err => of(authActions.emailConfimaitonResendFail(err)))
        )
      ) 
    ),
    {functional:true}
)

export const resendEmailConfimationSuccess = createEffect(
  (actions$ = inject(Actions), snack = inject(SnacksService), successTime = getSuccess_Time_Out()) => 
    actions$.pipe(
      ofType(authActions.emailConfimaitonResendSuccess),
      tap(() => snack.openSnack(MESSAGES.msgSentEmail, 'Ok','success-snackBar',undefined, successTime * 2))
    ),
    {functional:true, dispatch:false}
)

export const emailConfirmEffect = createEffect(
  (actions$ = inject(Actions), authApiService = inject(AuthApiService)) =>
    actions$.pipe(
      ofType(authActions.emailConfim),
      exhaustMap(confirmData =>
        authApiService.confirmEmail(confirmData).pipe(
          map(() => authActions.emailConfimSuccess()),
          catchError(() => of(authActions.emailConfimFailure()))
        )
      )
    ),
    {functional:true}
)

export const emailConfirmSuccessEffect = createEffect(
  (actions$ = inject(Actions), snack = inject(SnacksService), successTime = getSuccess_Time_Out()) =>
    actions$.pipe(
      ofType(authActions.emailConfimSuccess),
      tap(() => snack.openSnack(MESSAGES.msgEmailConfirmed,'Ok','success-snackBar', undefined, successTime * 2))
    ),
    {functional:true, dispatch:false}
)

export const passwordResetSendEffect = createEffect(
  (actions$ = inject(Actions), authApiService = inject(AuthApiService)) =>
    actions$.pipe(
      ofType(authActions.passwordResetSend),
      exhaustMap(email =>
        authApiService.preparePasswordReset({...email, link:`${window.location.href}/`}).pipe(
          map(() => authActions.passwordResetSendSuccess()),
          catchError(() => of(authActions.passwordResetSendFailure()))
        )
      )
    ),
    {functional:true}
)

export const passwordResetSendSuccessEffect = createEffect(
  (
    actions$ = inject(Actions), 
    snack = inject(SnacksService), 
    authService = inject(AuthService),
    successTime = getSuccess_Time_Out(),
    resendTimetOut = inject(ConfigService).config?.RESET_PASSWORD_TIMEOUT||10
  ) =>
    actions$.pipe(
      ofType(authActions.passwordResetSendSuccess),
      tap(() => snack.openSnack(MESSAGES.msgSentPasswordReset,'Ok','success-snackBar', undefined, successTime * 3)),
      tap(() => authService.setTimerForResend(resendTimetOut))
    ),
    {functional:true, dispatch:false}
)

export const passwordResetExecEffect = createEffect(
  (actions$ = inject(Actions), authApiService = inject(AuthApiService)) =>
    actions$.pipe(
      ofType(authActions.passwordResetExec),
      exhaustMap(data =>
        authApiService.setResetPasswordExecute(data).pipe(
          map(() => authActions.passwordResetExecSuccess()),
          catchError(() => of(authActions.passwordResetExecFailure()))
        )
      )
    ),
    {functional:true}
)

export const passwordResetExecSuccessEffect = createEffect(
  (actions$ = inject(Actions), snack = inject(SnacksService), successTime = getSuccess_Time_Out(), router = inject(Router)) =>
    actions$.pipe(
      ofType(authActions.passwordResetExecSuccess),
      tap(() => snack.openSnack(MESSAGES.msgPasswordChanged,'Ok','success-snackBar', undefined, successTime * 2)),
      tap(() => router.navigate([RoutesPaths.LoginPage]))
    ),
    {functional:true, dispatch:false}
)