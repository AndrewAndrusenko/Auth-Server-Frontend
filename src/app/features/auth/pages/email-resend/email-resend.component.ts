import { Component, inject, input } from "@angular/core";
import { NonNullableFormBuilder, Validators } from "@angular/forms";
import { ReactiveFormsModule } from '@angular/forms';
import { MatIconModule} from '@angular/material/icon';
import { MatInputModule } from "@angular/material/input";
import { MatButtonModule } from "@angular/material/button";
import { catchError, throwError,} from "rxjs";
import { AuthValidatorService } from "../../data-access/auth-validator.service";
import { SnacksService } from "../../../../shared/snacks.service";
import { AuthService } from "../../data-access/auth.service";
import { Store } from "@ngrx/store";
import { coreFeature } from "@core/ngrx/core.reducer";
@Component ( {
    selector: 'app-email-resend',
    templateUrl: './email-resend.component.html',
    styleUrl: './email-resend.scss',
    imports: [ MatInputModule, ReactiveFormsModule, MatIconModule, MatButtonModule ],
})
export class AppEmailResendComponent {
  private store = inject(Store)
  private authService = inject(AuthService)
  private fb = inject(NonNullableFormBuilder)
  private authValidatorService = inject(AuthValidatorService)
  private snacksService = inject(SnacksService)
  public userId = input.required <string> ()
  public resendForm  =this.fb.group ({
    email: ['', {
      updateOn:'blur',
      validators:[Validators.email, Validators.required],
      asyncValidators:[this.authValidatorService.validateEmail()]
    }]
  }) 
  public isLoading = this.store.selectSignal(coreFeature.selectIsLoading)
  resendEmail(){
    const msgSentEmail ='Email has been sent to confirm your email address.\n Please active your account by using a link in the message sent to you'
    if (this.email?.value) {
      this.authService.reSendEmailConfirmation({_id:this.userId(),email:this.email?.value})
      .pipe(catchError(err => throwError(() => err)))
      .subscribe(() => this.snacksService.openSnack(msgSentEmail,'Okay','success-snackBar'));
    }
  }
  get email() {return this.resendForm.get('email') }
}