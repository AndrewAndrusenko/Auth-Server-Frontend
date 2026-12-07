import { Route } from "@angular/router";
import { AdminDashboardComponent } from "./admin-dashboard.component";

export const adminRouter: Route[] = [
    {
        path:'',
        component:AdminDashboardComponent
    }
]