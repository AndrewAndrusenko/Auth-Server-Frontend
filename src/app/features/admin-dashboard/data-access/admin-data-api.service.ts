import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { catchError, map, Observable, throwError } from 'rxjs';
import { ITokenDeleted, TRefreshTokenTable } from '../models/admin-models';
import { DeleteResult, MongoServerError, UpdateResult } from 'mongodb';
import { ConfigService } from '../../../core/services/config.service';
import { UserCoreAPIService } from '@core/services/user-core-api.service';
import { IAuthData, IUser } from '@core/models/user.models';
export type TTablesNames = 'tokenData'|'userData'
@Injectable({
  providedIn: 'root'
})
export class AdminDataAPIService {
    private configService = inject(ConfigService)
    private http = inject(HttpClient)
    private userCoreAPIService = inject(UserCoreAPIService)

  reloadTable(table:TTablesNames):Observable<TRefreshTokenTable[]|IUser[]> {
    switch (table) {
      case 'tokenData': return this.getAdminPage()
      case 'userData': return this.getAllUsersData()
    }
  }
  getAllUsersData():Observable<IUser[]> {
    return this.http.get<IUser[]>(this.configService.config?.REST_ENDPOINT+'admin/all')
    .pipe(catchError(err => throwError(() => err)))
  }
  adminUpdateUser(data:IUser):Observable<UpdateResult | MongoServerError> {
    
    return this.userCoreAPIService.updateUser(data)
  }
  deleteUser(userId:string):Observable<DeleteResult> {
    return this.http.post<DeleteResult>(this.configService.config?.REST_ENDPOINT+'admin/user-del',{userId:userId})
  }
  getAdminPage():Observable<TRefreshTokenTable[]> {
    return this.http.get<{userId:string,data:IAuthData}[]>(this.configService.config?.REST_ENDPOINT+'admin/getAllTokens').pipe(
      map(data=>
        data.map(el=>{
          return {...el, ...el.data.jwtInfo, ...el.data,refreshToken:el.data.refreshToken.split('.')[2], action:0} 
        })
      ),
      catchError(err => throwError(() => err))
    )
  }
  deleteRefreshToken(data:TRefreshTokenTable):Observable<ITokenDeleted> {
    return this.http.post<ITokenDeleted>(this.configService.config?.REST_ENDPOINT+'admin/delToken',{userId:data.userId})
  }
}
