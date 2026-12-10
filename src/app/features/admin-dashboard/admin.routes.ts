import { Route } from "@angular/router";
import { AdminDashboardComponent } from "./admin-dashboard.component";
import { provideEffects } from "@ngrx/effects";
import * as adminUsersEffects from './ngrx/admin-users.effects'
import * as adminTokensEffects from './ngrx/admin-tokens.effects'
import { tokenFeature, usersDataFeature } from "./ngrx/admin.reducer";
import { provideState } from "@ngrx/store";
export const adminRouter: Route[] = [
    {
        path:'',
        component:AdminDashboardComponent,
        providers:[
          provideState(usersDataFeature),
          provideState(tokenFeature),
          provideEffects(adminUsersEffects, adminTokensEffects)
        ]
    }
]