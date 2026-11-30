import { Actions, createEffect, ofType } from "@ngrx/effects";
import { coreActions } from "./core.actions";
import { catchError, EMPTY, exhaustMap, ignoreElements, map, merge, mergeMap, of, switchMap, tap } from "rxjs";
import { inject } from "@angular/core";
import { StorageService, StorageType } from "@core/services/storage.service";
import { IJWTInfo, IJWTInfoToken } from "../../features/auth/models/auth.model";
import { Router } from "@angular/router";
import { IUser } from "@core/models/user.models";
import { UserCoreAPIService } from "@core/services/user-core-api.service";

export const storageGetUserDataEffect = createEffect(
  (actions$ = inject(Actions), appStorage = inject(StorageService).storage(StorageType.IndexDB)) => 
    actions$.pipe(
      ofType(coreActions.storageGetUserData),
      switchMap(() => appStorage.getStorageData('jwtInfo')),
      map(val => {
         const userData = (val as {code:string, data:IJWTInfo})?.data;
         return userData? coreActions.storageGetUserDataSuccess(userData) : coreActions.storageGetUserDataFailure()
      })
    ),
    {functional:true} 
)

export const loginEffect = createEffect(
  (actions$ = inject(Actions), userAPIServie = inject(UserCoreAPIService)) => 
    actions$.pipe(
      ofType(coreActions.login),
      exhaustMap((user:IUser) => userAPIServie.loginUser(user).pipe(
        map(userData => coreActions.loginSuccess((userData as IJWTInfoToken).jwtInfo)),
        catchError(error => of(coreActions.loginFailure(error)))
      )),
    ),
    {functional:true}
)
export const loginSuccessEffect = createEffect(
  (actions$ = inject(Actions), router = inject(Router), appStorage = inject(StorageService).storage(StorageType.IndexDB)) =>
    actions$.pipe(
      ofType(coreActions.loginSuccess),
      mergeMap(userData =>
        merge(
          of(userData),
          appStorage.setStorageData('jwtInfo',{code:'jwtInfo',data:userData}).pipe(
            ignoreElements(),
            catchError(() => EMPTY)
          )
        )
      ),
      tap(userData => router.navigate(['apps']))
    ),
    {functional:true, dispatch:false}
)