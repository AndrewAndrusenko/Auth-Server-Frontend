import { HttpClient } from '@angular/common/http';
import { InsertOneResult, MongoServerError} from 'mongodb'
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { IConfirmMail } from '../models/auth.model';
import { ConfigService } from '../../../core/services/config.service';
import { IUser } from '@core/models/user.models';
import { IServerError } from '@core/models/errors-model';
@Injectable({
  providedIn: 'root'
})
export class AuthApiService {
  private configService = inject(ConfigService)
  private http = inject(HttpClient);
  setUser (user:Pick<IUser,'userId'|'email'|'password'|'role'> & {link:string}):Observable<InsertOneResult<IUser>|IServerError> {
    return this.http.post<InsertOneResult>(this.configService.config?.REST_ENDPOINT+'users/signup',user)
  }
  resendEmailConfirmation (user: Pick<IUser,'_id'|'email'> & {link:string}):Observable<Pick<IUser,'_id'|'email'>|IServerError> {
    return this.http.post<Pick<IUser,'_id'|'email'>>(this.configService.config?.REST_ENDPOINT+'users/resend',user)
  }

  preparePasswordReset (data:{email:string, link:string}):Observable<Partial<IUser>|IServerError> {
    return this.http.post<IUser>(this.configService.config?.REST_ENDPOINT+'users/init_set_new_password',data)
  };
  setResetPasswordExecute (data: {id:string, password:string}):Observable<IUser|MongoServerError> {
    return this.http.post<IUser>(this.configService.config?.REST_ENDPOINT+'users/set_new_password',data)
  }

  checkUser (userId:string):Observable<boolean> {
    return this.http.get<boolean>(this.configService.config?.REST_ENDPOINT+'users/checkId',{params:{userId:userId}})
  }
  checkEmail (email:string, exceptCurrent:string):Observable<boolean> {
    return this.http.get<boolean>(this.configService.config?.REST_ENDPOINT+'users/checkEmail',{params:{email:email,except:exceptCurrent}})
  }
  confirmEmail(params:IConfirmMail):Observable<boolean> {
    return this.http.post<boolean>(this.configService.config?.REST_ENDPOINT+'users/email/confirm',params)
  }
}
