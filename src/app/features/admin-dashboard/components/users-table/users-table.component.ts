import { Component, inject} from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatListModule } from '@angular/material/list';
import { Observable } from 'rxjs';
import { ITableHeaders, TTableActions} from '../../../../shared/shared-models';
import { MatBottomSheetModule } from '@angular/material/bottom-sheet';
import { UserEditFormComponent } from '../user-edit-form/user-edit-form.component';
import { MatDialog } from '@angular/material/dialog';
import { IUser } from '@core/models/user.models';
import { ANgRxTableComponent } from '@shared/components/a-ngrx-table/a-ngrx-table.component';
import { adminActions } from '../../ngrx/admin.actions';
import { usersDataFeature } from '../../ngrx/admin.reducer';
import { Store } from '@ngrx/store';
@Component({
  selector: 'app-users-table',
  imports: [CommonModule, MatListModule, ANgRxTableComponent, MatBottomSheetModule],
  templateUrl: './users-table.component.html',
  styleUrl: './users-table.component.scss',
})
export class UsersTableComponent {
  private store = inject (Store)
  public readonly reloadAction = adminActions.usersDataGet;
  public readonly dataSignal = this.store.selectSignal(usersDataFeature.selectAll);
  public readonly loadingSignal = this.store.selectSignal(usersDataFeature.selectIsLoading);
  public readonly trackById = (_index:number, user:IUser):string => user._id
  public adminData: Observable<IUser[]> | undefined = undefined;
  public tableHeaders: ITableHeaders[] = [
    { fieldName: 'action', displayName: 'action' },
    { fieldName: 'userId', displayName: 'userId' },
    { fieldName: 'role', displayName: 'role' },
    { fieldName: 'email', displayName: 'email' },
    { fieldName: 'emailConfirmed', displayName: 'emailConfirmed' },
    { fieldName: '_id', displayName: 'Id' },
    { fieldName: 'token', displayName: 'emailToken' },
    { fieldName: 'passwordToken', displayName: 'passwordToken' },
  ];
  public actionsForTable: TTableActions[] = ['Delete', 'Edit'];
  private dialog = inject(MatDialog);

  actionExecute(event: {action: TTableActions, data: IUser}) {
    switch (event.action) {
      case 'Delete':
        this.store.dispatch(adminActions.userDelete({_id:event.data._id, userId: event.data.userId}))
        break;
      case 'Edit':
        this.store.dispatch(adminActions.userUpdateInit())
        this.dialog.open(UserEditFormComponent, {panelClass: 'form-dialog',data:event.data});
        break;
    }
  }
}
