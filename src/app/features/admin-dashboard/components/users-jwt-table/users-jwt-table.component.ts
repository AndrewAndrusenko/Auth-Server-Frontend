import {Component, inject} from '@angular/core';
import { TRefreshTokenTable } from '../../models/admin-models';
import { ITableHeaders, TTableActions} from '../../../../shared/shared-models';
import { CommonModule } from '@angular/common';
import { ANgRxTableComponent } from '@shared/components/a-ngrx-table/a-ngrx-table.component';
import { Store } from '@ngrx/store';
import { tokenFeature } from '../../ngrx/admin.reducer';
import { adminActions } from '../../ngrx/admin.actions';
@Component({
  selector: 'app-users-jwt-table',
  imports: [
    CommonModule,
    ANgRxTableComponent,
  ],
  templateUrl: './users-jwt-table.component.html',
  styleUrl: './users-jwt-table.component.scss',
})
export class UsersJWT_TableComponent {
  private store = inject(Store);
  public reloadAction = adminActions.tokenDataGet
  public dataSignal = this.store.selectSignal(tokenFeature.selectAll)
  public loadingSignal = this.store.selectSignal(tokenFeature.selectIsLoading)
  public trackById = (_index:number, adminData:TRefreshTokenTable) => adminData._id
  public tableHeaders: ITableHeaders[] = [
    { fieldName: 'action', displayName: 'action' },
    { fieldName: 'userId', displayName: 'userId' },
    { fieldName: 'role', displayName: 'role' },
    { fieldName: 'refreshToken', displayName: 'refreshJWT' },
    { fieldName: 'timeSaved', displayName: 'Time' },
  ];
  public actionsForTable: TTableActions[] = ['Delete'];

  actionExecute(event:{action: TTableActions, data: TRefreshTokenTable}) {
    switch (event.action) {
      case 'Delete':
        this.store.dispatch(adminActions.tokenDelete(event.data))
        break;
    }
  }
}