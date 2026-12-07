import { Component, effect, inject } from "@angular/core";
import { NonNullableFormBuilder, Validators } from "@angular/forms";
import { ReactiveFormsModule } from '@angular/forms';
import { MatIconModule} from '@angular/material/icon';
import { MatInputModule } from "@angular/material/input";
import { MatButtonModule } from "@angular/material/button";
import { AuthValidatorService } from "../../data-access/auth-validator.service";
import { Store } from "@ngrx/store";
import { emailResendFeature, signUpFeature } from "../../ngrx/auth.reducer";
import { authActions } from "../../ngrx/auth.actions";
@Component ( {
    selector: 'app-email-resend',
    templateUrl: './email-resend.component.html',
    styleUrl: './email-resend.scss',
    imports: [ MatInputModule, ReactiveFormsModule, MatIconModule, MatButtonModule ],
})
export class AppEmailResendComponent {
  private store = inject(Store)
  private fb = inject(NonNullableFormBuilder)
  private authValidatorService = inject(AuthValidatorService)
  public userId:string = ''
  public currentEmail:string = ''
  public resendForm  =this.fb.group ({
    email: ['', {
      updateOn:'blur',
      validators:[Validators.email, Validators.required],
    }]
  }) 
  public isLoading = this.store.selectSignal(emailResendFeature.selectIsLoading)
  public emailConfirmError = this.store.selectSignal(emailResendFeature.selectError)
  public signUpError = this.store.selectSignal(signUpFeature.selectError)
  constructor() {
    effect(()=> {
      if (this.emailConfirmError()) {
        const error = this.emailConfirmError()?.errorResponse.appstack
        if (!!error?._id && !!error?.email) {
          this.userId = error._id
          this.currentEmail = error.email
          this.email?.clearAsyncValidators();
          this.email?.addAsyncValidators(this.authValidatorService.validateEmail(this.currentEmail));
        }
      }
    })
  }
  resendEmail(){
    if (this.email?.value && this.userId) {
      this.store.dispatch(authActions.emailConfimaitonResend({_id:this.userId, email: this.email.value}))
    }
  }
  get email() {return this.resendForm.get('email') }
}