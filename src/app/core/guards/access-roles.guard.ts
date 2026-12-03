import { CanActivateFn, Router } from "@angular/router"
import { inject } from "@angular/core"
import { SnacksService } from "@shared/snacks.service"
import { catchError, map, of, switchMap } from "rxjs"
import { TAcRole } from "@core/models/user.models"
import { Store } from "@ngrx/store"
import { coreFeature } from "@core/ngrx/core.reducer"
import { RoutesPaths } from "@core/models/routes.consts"

export const roleGuard = (role:TAcRole[]):CanActivateFn => {
  
    return () => {
        const userData = inject(Store).selectSignal(coreFeature.selectUserData)
        const router = inject(Router)
        const snackService = inject(SnacksService)
        if (userData() && role.includes(userData()!.role)) {
            return true
        } else {
          const message =  userData()?.role? 'You do not have the required access role' : 'You are not authenticated'
          const route =  userData()?.role? '/' : RoutesPaths.LoginPage
          console.log('message',message )
            return snackService.openSnackObserve(message,'Okay','error-snackBar')
            .pipe(
                switchMap(res =>router.navigate([route])),
                map(() => false),
                catchError(() => of(false)) 
            )
        }
    }
}