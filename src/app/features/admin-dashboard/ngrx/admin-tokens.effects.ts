import { inject } from "@angular/core";
import { Actions, createEffect, ofType } from "@ngrx/effects";
import { AdminDataAPIService } from "../data-access/admin-data-api.service";
import { adminActions } from "./admin.actions";
import { catchError, exhaustMap, filter,  map, of, tap } from "rxjs";
import { SnacksService } from "@shared/snacks.service";
import { ConfigService } from "@core/services/config.service";
const successTimeOut = () => inject(ConfigService).config?.SUCCESS_TIME_OUT || 3000

export const tokenDataGetEffect = createEffect(
  (actions$ = inject(Actions), adminApiService = inject(AdminDataAPIService)) =>
    actions$.pipe(
      ofType(adminActions.tokenDataGet),
      exhaustMap((snack) =>
        adminApiService.getAdminPage().pipe(
          map((tokens) => adminActions.tokenDataGetSuccess({tokens: tokens, snack:snack.snack})),
          catchError(() => of(adminActions.tokenDataGetFailure()))
        )
      )
    ),
    {functional:true}
)

export const tokenDataGetSuccessEffect = createEffect(
  (actions$ = inject(Actions), snack = inject(SnacksService), duration = successTimeOut()) =>
    actions$.pipe(
      ofType(adminActions.tokenDataGetSuccess),
      filter(data => data.snack),
      tap((data) => snack.openSnack(`Reloaded with ${data.tokens.length} rows`,'Ok','success-snackBar', 'top', duration))
    ),
    {functional:true, dispatch:false}
)

export const tokenDeleteEffect = createEffect(
  (actions$ = inject(Actions), apiService = inject(AdminDataAPIService)) =>
    actions$.pipe(
      ofType(adminActions.tokenDelete),
      exhaustMap(data =>
        apiService.deleteRefreshToken(data).pipe(
          map(deleteRes => {
            if (deleteRes.deleted) {
              return adminActions.tokenDeleteSuccess({_id:data._id, userId:data.userId}) 
            } else {
              return adminActions.tokenDeleteFailure({userId:data.userId})
            }
          }),
          catchError(() => of(adminActions.tokenDeleteFailure({userId:data.userId})))
        )
      )
    ),
    {functional:true}
)

export const tokenDeleteSuccessEffect = createEffect(
  (actions$ = inject(Actions), snack = inject(SnacksService), duration = successTimeOut()) =>
    actions$.pipe(
      ofType(adminActions.tokenDeleteSuccess),
      tap((data) => snack.openSnack(`Token for user ${data.userId} has been deleted `,'Ok','success-snackBar', 'top', duration))
    ),
    {functional:true, dispatch:false}
)

export const tokenDeleteFailureEffect = createEffect(
  (actions$ = inject(Actions), snack = inject(SnacksService), duration = successTimeOut()) =>
    actions$.pipe(
      ofType(adminActions.tokenDeleteFailure),
      tap((data) => snack.openSnack(`Error: Token for user ${data.userId} has not been deleted `,'Ok','error-snackBar', 'top', duration * 3))
    ),
    {functional:true, dispatch:false}
)