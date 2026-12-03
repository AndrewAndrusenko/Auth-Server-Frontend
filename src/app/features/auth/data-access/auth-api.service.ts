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
  setUser (user:IUser & {link:string}):Observable<InsertOneResult|MongoServerError> {
    return this.http.post<InsertOneResult>(this.configService.config?.REST_ENDPOINT+'users/signup',user)
  }
  resendEmailConfirmation (user: Pick<IUser,'_id'|'email'> & {link:string}):Observable<InsertOneResult|IServerError> {
    return this.http.post<InsertOneResult>(this.configService.config?.REST_ENDPOINT+'users/resend',user)
  }

  preparePasswordReset (email:string):Observable<Partial<IUser>|IServerError> {
    return this.http.post<IUser>(this.configService.config?.REST_ENDPOINT+'users/init_set_new_password',{email:email})
  };
  setResetPasswordExecute (id:string,passwordToken:string,password:string):Observable<IUser|MongoServerError> {
    return this.http.post<IUser>(this.configService.config?.REST_ENDPOINT+'users/set_new_password',{id:id,token:passwordToken,password:password})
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
