import { inject, Injectable } from '@angular/core';
import { BehaviorSubject, filter, map, Observable, of, switchMap, tap } from 'rxjs';
import { IJWTPayload, IUser } from '@core/models/user.models';
import { UserCoreAPIService } from '@core/services/user-core-api.service';
import { StorageService, StorageType } from './storage.service';
import { ILogOut } from '../../features/auth/models/auth.model';
@Injectable({
  providedIn: 'root'
})
export class UserCoreService {
  private appStorage = inject(StorageService).storage(StorageType.IndexDB);
  private userDataSubject = new BehaviorSubject<IJWTPayload>({userId:'logout',role:'none',_id:''})
  private userCoreAPIService = inject(UserCoreAPIService);
  
  get userDataStream$():Observable<IJWTPayload> {return this.userDataSubject.asObservable()}
  get userData():IJWTPayload {return this.userDataSubject.value} 
  
  public setUserData(newUserData:IJWTPayload) {
    this.userDataSubject.next(newUserData)
  }
    logOutUser (user?:IUser):Observable<ILogOut> {
    return of(user).pipe(
      switchMap(user=>user? of(user):this.appStorage.getStorageData('jwtInfo').pipe(map(res=>(res as {data:IUser})?.data||null))),
      filter(user=>user!=null),
      switchMap(user=>this.userCoreAPIService.logOutUser(user)),
      tap(()=>this.userDataSubject.next({userId:'logout',role:'none',_id:''})),
      switchMap(logOut => this.appStorage.deleteStorageData('jwtInfo').pipe(map(()=> {return logOut}))),
    )
  }
}