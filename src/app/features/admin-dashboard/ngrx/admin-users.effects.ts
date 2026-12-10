import { inject } from "@angular/core";
import { Actions, createEffect, ofType } from "@ngrx/effects";
import { AdminDataAPIService } from "../data-access/admin-data-api.service";
import { adminActions } from "./admin.actions";
import { catchError, debounceTime, exhaustMap, filter, groupBy, map, mergeMap, of, tap } from "rxjs";
import { SnacksService } from "@shared/snacks.service";
import { ConfigService } from "@core/services/config.service";
const successTimeOut = () => inject(ConfigService).config?.SUCCESS_TIME_OUT || 3000
export const userDataGetEffect = createEffect(
  (actions$ = inject(Actions), adminApiService = inject(AdminDataAPIService)) =>
    actions$.pipe(
      ofType(adminActions.usersDataGet),
      exhaustMap((snack) =>
        adminApiService.getAllUsersData().pipe(
          map((userData) => adminActions.usersDataGetSuccess({users: userData, snack:snack.snack})),
          catchError(() => of(adminActions.usersDataGetFailure()))
        )
      )
    ),
    {functional:true}
)

export const userDataGetSuccessEffect = createEffect(
  (actions$ = inject(Actions), snack = inject(SnacksService), duration = successTimeOut()) =>
    actions$.pipe(
      ofType(adminActions.usersDataGetSuccess),
      filter(data => data.snack),
      tap((data) => snack.openSnack(`Reloaded with ${data.users.length} rows`,'Ok','success-snackBar', 'top', duration))
    ),
    {functional:true, dispatch:false}
)

export const userDeleteEffect = createEffect(
  (actions$ = inject(Actions), apiService = inject(AdminDataAPIService)) =>
    actions$.pipe(
      ofType(adminActions.userDelete),
      groupBy(userId => userId.userId, {duration: group$ => group$.pipe(debounceTime(10_000))}),
      mergeMap(userGroup$ =>
        userGroup$.pipe(
          exhaustMap(usedId =>
            apiService.deleteUser(usedId.userId).pipe(
              map(data => {
                if (data.deletedCount) {
                  return adminActions.userDeleteSuccess({_id:usedId._id, userId:usedId.userId}) 
                } else {
                  return adminActions.userDeleteFailure({userId:usedId.userId})
                }
              }),
              catchError(() => of(adminActions.userDeleteFailure({userId:usedId.userId})))
            )
          )
        )
      )
    ),
    {functional:true}
)

export const userDeleteSuccessEffect = createEffect(
  (actions$ = inject(Actions), snack = inject(SnacksService), duration = successTimeOut()) =>
    actions$.pipe(
      ofType(adminActions.userDeleteSuccess),
      tap((data) => snack.openSnack(`User ${data.userId} has been deleted `,'Ok','success-snackBar', 'top', duration))
    ),
    {functional:true, dispatch:false}
)

export const userDeleteFailureEffect = createEffect(
  (actions$ = inject(Actions), snack = inject(SnacksService), duration = successTimeOut()) =>
    actions$.pipe(
      ofType(adminActions.userDeleteFailure),
      tap((data) => snack.openSnack(`Error: User ${data.userId} has not been deleted `,'Ok','error-snackBar', 'top', duration * 3))
    ),
    {functional:true, dispatch:false}
)

export const userUpdateEffect = createEffect(
  (actions$ = inject(Actions), apiService = inject(AdminDataAPIService)) =>
    actions$.pipe(
      ofType(adminActions.userUpdate),
      exhaustMap((user) =>
            apiService.adminUpdateUser(user).pipe(
              map(data => {
                if (data.modifiedCount) {
                  return adminActions.userUpdateSuccess(user) 
                } else {
                  return adminActions.userUpdateFailure(user)
                }
              }),
              catchError(() => of(adminActions.userUpdateFailure(user)))
            )
          )
        ),
    {functional:true}
)

export const userUpdateSuccessEffect = createEffect(
  (actions$ = inject(Actions), snack = inject(SnacksService), duration = successTimeOut()) =>
    actions$.pipe(
      ofType(adminActions.userUpdateSuccess),
      tap((data) => snack.openSnack(`User ${data.userId} has been updated `,'Ok','success-snackBar', 'top', duration))
    ),
    {functional:true, dispatch:false}
)

export const userUpdateFailureEffect = createEffect(
  (actions$ = inject(Actions), snack = inject(SnacksService), duration = successTimeOut()) =>
    actions$.pipe(
      ofType(adminActions.userUpdateFailure),
      tap((data) => snack.openSnack(`Error: User ${data.userId} has not been deleted `,'Ok','error-snackBar', 'top', duration * 3))
    ),
    {functional:true, dispatch:false}
)