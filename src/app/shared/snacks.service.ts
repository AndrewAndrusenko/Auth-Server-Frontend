import { inject, Injectable } from '@angular/core';
import {
  MatSnackBar,
  MatSnackBarRef,
  MatSnackBarVerticalPosition,
  TextOnlySnackBar,
} from '@angular/material/snack-bar';
import { catchError, EMPTY, map, merge, Observable } from 'rxjs';
import { TButtonName, TPanelClass } from './shared-models';
import { ConfigService } from '../core/services/config.service';
@Injectable({
  providedIn: 'root',
})
export class SnacksService {
  private snackBar = inject(MatSnackBar);
  private configService = inject(ConfigService);
  openSnack(
    message: string,
    buttonName: TButtonName,
    panelClass: TPanelClass,
    verticalPosition: MatSnackBarVerticalPosition = 'top',
    duration = this.configService.config?.SUCCESS_TIME_OUT,
  ): MatSnackBarRef<TextOnlySnackBar> {
    return this.snackBar.open(message, buttonName, {
      panelClass: [panelClass],
      horizontalPosition: 'center',
      verticalPosition: verticalPosition,
      duration: panelClass === 'success-snackBar' ? duration : 60000,
    });
  }
  openSnackObserve(
    message: string,
    buttonName: TButtonName,
    panelClass: TPanelClass,
    verticalPosition: MatSnackBarVerticalPosition = 'top',
    duration = this.configService.config?.SUCCESS_TIME_OUT,
  ): Observable<string> {
    const snackBarRef = this.openSnack(
      message,
      buttonName,
      panelClass,
      verticalPosition,
      duration,
    )
    return merge(
      snackBarRef.onAction().pipe(map(()=>'action')),
      snackBarRef.afterDismissed().pipe(map(()=>'dismissed'))
    ).pipe(
      catchError(err =>{
        console.log('snack err',err )
        return EMPTY

      })
    );
  }
}