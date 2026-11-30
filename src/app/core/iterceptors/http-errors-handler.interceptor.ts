import { inject } from '@angular/core';
import {
  HttpRequest,
  HttpEvent,
  HttpErrorResponse,
  HttpInterceptorFn,
  HttpHandlerFn,
} from '@angular/common/http';
import { catchError, Observable, switchMap, take, tap, throwError } from 'rxjs';
import { Router } from '@angular/router';
import { SnacksService } from '../../shared/snacks.service';
import { Error_Code, errorsInfo, IServerError, SERVER_ERRORS } from '../models/errors-model';
import { Location } from '@angular/common';
import { JwtHandlerService } from '../services/jwt-handler.service';

export const httpErrorsHandlerInterceptor: HttpInterceptorFn = (
  req: HttpRequest<unknown>,
  next: HttpHandlerFn,
): Observable<HttpEvent<unknown>> => {
  const router = inject(Router);
  const snacksService = inject(SnacksService);
  const location = inject(Location);
  const jwtHandlerService = inject(JwtHandlerService);

  const showError = (code: Error_Code, error?: IServerError):Observable<never> => {
    let errorOptions = SERVER_ERRORS.get(code);
    return snacksService
      .openSnackObserve( (error?.errorResponse.message || errorOptions?.message ||'') ,  errorOptions?.buttonName || 'Ok',    'error-snackBar')
      .pipe(
        tap(() => errorOptions?.redirect? router.navigate([errorOptions?.route]) : null),
        tap(() => errorOptions?.redirect === false && errorOptions.route === 'back' ? location.back() : null),
        switchMap(() => throwError(() => new Error(`Error ${code}) has been handled`))),
      )
  };
  const handleErrorCode = (error: IServerError): Observable<never> => {
    const errorCode = error?.errorResponse?.name as Error_Code;
    const errorData =  SERVER_ERRORS.get(errorCode)
    if (errorData) {
      return showError(errorCode)
    } else {
      console.log('intercept: unrecognized error code: ', error);
      snacksService.openSnack(
        //`Module:${error.error.ml} | Code: ${errorsInfo.get(error.error.msg) || error?.error.msg}`,
        `Error: ${error?.errorResponse.message}`,
        'Okay',
        'error-snackBar',
      );
      return throwError(() => error);

    }
  };
  return next(req).pipe(
    catchError((response: HttpErrorResponse ) => {
      console.log('response',response )
      if (response.status === SERVER_ERRORS.get('JWT_EXPIRED')!.code) {
        jwtHandlerService.refreshTokenSub.next(true);
        return jwtHandlerService.refreshTokenReady.asObservable().pipe(
          take(1),
          switchMap((status) => status === true? next(req) : handleErrorCode(response.error)),
        );
      } else {
        return handleErrorCode(response.error);
      }
    }),
  );
};
