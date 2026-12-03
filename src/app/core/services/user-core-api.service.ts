import { HttpClient } from '@angular/common/http';
import { MongoServerError, UpdateResult} from 'mongodb'
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ConfigService } from '../services/config.service';
import { IAuthData, IJWTPayload, IUser } from '../models/user.models';
import { ILogOut } from '../../features/auth/models/auth.model';
import { IServerError } from '@core/models/errors-model';
@Injectable({
  providedIn: 'root'
})
export class UserCoreAPIService {
  private configService = inject(ConfigService)
  private http = inject(HttpClient);

  loginUser (user:IUser):Observable<IAuthData|IServerError> {
    return this.http.post<IAuthData|IServerError>(this.configService.config?.REST_ENDPOINT+'users/login',user)
  }

  logOutUser (userData:IJWTPayload):Observable<ILogOut> {
    return this.http.post<ILogOut>(this.configService.config?.REST_ENDPOINT+'users/logout',userData)
  }
  
  updateUser (user:IUser):Observable<UpdateResult|MongoServerError> {
    return this.http.post<UpdateResult>(this.configService.config?.REST_ENDPOINT+'users/update',user)
  }
}