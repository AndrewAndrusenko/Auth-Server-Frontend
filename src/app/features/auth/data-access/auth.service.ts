import { inject, Injectable } from '@angular/core';
import { catchError, Observable, of, scan, switchMap, takeWhile, throwError, timer } from 'rxjs';
import { ISignUpResult } from '../models/auth.model';
import { StorageService, StorageType } from '../../../core/services/storage.service';
import { IErrorUI, IServerError } from '../../../core/models/errors-model';
import { ConfigService } from '../../../core/services/config.service';
import { AuthApiService } from './auth-api.service';
import { IUser } from '@core/models/user.models';
import { InsertOneResult } from 'mongodb';
@Injectable({
  providedIn: 'root'
})
export class AuthService {
  public timer$: Observable<number> = of(0);
  private authApiService = inject(AuthApiService);
  private appStorage = inject(StorageService).storage(StorageType.IndexDB);

  singUpUser(userData:IUser):Observable<ISignUpResult> {
    let result:ISignUpResult
    const confirmLink =`${window.location.href}/confirm-email/`
    return this.authApiService.setUser ({...userData, role:'user', link: confirmLink}).pipe(
      switchMap(()=>of(result = {
        type:'success', 
        msg:'User has been signed up.\n Email confimation letter has been sent.', 
        userSigned:true
      })),
      catchError(err=>{
        let errUI = err.error as IErrorUI
        return of(result ={type:'error', msg:`${err.error.ml} : ${err.error.msg}`, userSigned:errUI.ml==='MailService'})
      })
    )
  }

  reSendEmailConfirmation(data:Pick<IUser,'_id'|'email'>):Observable<InsertOneResult |IServerError> {
    const confirmLink =`${window.location.href}/confirm-email/`
    return this.authApiService.resendEmailConfirmation({...data, link:confirmLink})
  }

  fPreparePasswordReset(email:string):Observable<Partial<IUser>|IServerError> {
    return this.authApiService.preparePasswordReset(email).pipe(
      catchError(err => throwError(() => err))
    )
  }

  resetPasswordExecute(id:string,token:string,password:string):Observable<any> {
    return this.authApiService.setResetPasswordExecute(id,token,password)
    .pipe(
      catchError(err=>{
        console.log('error',err )
        return throwError(()=>err)
      }))
  }

  setTimerForResend (time:number) {
    this.timer$ = timer(0,1000).pipe(
      scan(acc=>--acc,time),
      takeWhile(x =>x >=0)
    )
  }

  checkTimer() {
    this.appStorage.getStorageData('emailSent').subscribe(date=>{
      const RESET_PASSWORD_TIMEOUT = inject(ConfigService).config?.RESET_PASSWORD_TIMEOUT || 10
      const lastTimeSent = date as {code:string, data: number};
      let timerRest = RESET_PASSWORD_TIMEOUT - Math.floor((Number(new Date()) - lastTimeSent.data)/1000)  
      timerRest>0? this.setTimerForResend(timerRest) : null;
    })
  }

  reloadTable():Observable<{}[]> { //just for test could be deleted
    return of([''])
  }
}