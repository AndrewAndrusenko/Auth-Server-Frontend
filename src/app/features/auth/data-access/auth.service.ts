import { inject, Injectable } from '@angular/core';
import { Observable, of, scan, takeWhile, timer } from 'rxjs';
import { StorageService, StorageType } from '../../../core/services/storage.service';
import { ConfigService } from '../../../core/services/config.service';
@Injectable({
  providedIn: 'root'
})
export class AuthService {
  public timer$: Observable<number> = of(0);
  private appStorage = inject(StorageService).storage(StorageType.IndexDB);
  private RESET_PASSWORD_TIMEOUT = inject(ConfigService).config?.RESET_PASSWORD_TIMEOUT || 10

  setTimerForResend (time:number) {
    this.timer$ = timer(0,1000).pipe(
      scan(acc=>--acc,time),
      takeWhile(x =>x >=0)
    )
  }

  checkTimer() {
    this.appStorage.getStorageData('emailSent').subscribe(date=>{
      const lastTimeSent = date as {code:string, data: number};
      let timerRest = this.RESET_PASSWORD_TIMEOUT - Math.floor((Number(new Date()) - lastTimeSent.data)/1000)  
      timerRest>0? this.setTimerForResend(timerRest) : null;
    })
  }

  reloadTable():Observable<{}[]> { //just for test could be deleted
    return of([''])
  }
}