import { Component, inject, Signal, VERSION } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { RouterLink, RouterOutlet } from '@angular/router';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatMenuModule} from '@angular/material/menu'
import { Store } from '@ngrx/store';
import { coreFeature } from '@core/ngrx/core.reducer';
import { coreActions } from '@core/ngrx/core.actions';
import { IJWTPayload } from '@core/models/user.models';
@Component({
    selector: 'app-layout',
    imports: [RouterOutlet, RouterLink, MatIconModule, CommonModule, MatButtonModule, MatMenuModule],
    templateUrl: './layout.component.html',
    styleUrl: './layout.component.scss'
})
export class LayoutComponent {
  private store = inject(Store)
  public myVer = VERSION.full;
  public isLoading : Signal<boolean> = this.store.selectSignal(coreFeature.selectIsLoading);
  public userData : Signal<IJWTPayload|null> = this.store.selectSignal(coreFeature.selectUserData);

  public logout() {
    this.store.dispatch(coreActions.logout())
  }
}