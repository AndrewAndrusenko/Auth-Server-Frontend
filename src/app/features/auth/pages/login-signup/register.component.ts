import { ChangeDetectorRef, Component, inject, signal } from "@angular/core";
import { FormBuilder, FormGroup, Validators } from "@angular/forms";
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import { MatFormFieldModule} from '@angular/material/form-field'
import { MatIconModule} from '@angular/material/icon';
import { MatInputModule } from "@angular/material/input";
import { MatButtonModule } from "@angular/material/button";
import { MatSelectModule} from '@angular/material/select'
import { RouterLink } from "@angular/router";
import { AuthValidatorService } from "../../data-access/auth-validator.service";
import { MatProgressBarModule} from '@angular/material/progress-bar';
import { SnacksService } from "../../../../shared/snacks.service";
import { ConfigService } from "../../../../core/services/config.service";
import { PASSWORD_REQUIREMENTS } from "../../models/password-requirements";
import { Store } from "@ngrx/store";
import { coreActions } from "@core/ngrx/core.actions";
import { coreFeature } from "@core/ngrx/core.reducer";
import { AppEmailResendComponent } from "../email-resend/email-resend.component";
import { IUser } from "@core/models/user.models";
import { authActions } from "../../ngrx/auth.actions";
import { Actions, ofType } from "@ngrx/effects";
import { takeUntilDestroyed } from "@angular/core/rxjs-interop";
import { emailResendFeature, signUpFeature } from "../../ngrx/auth.reducer";
type processType ='Logging'|'Signing up'|'Resending email'|null
@Component ( {
    selector: 'rt-register',
    templateUrl: './register.component.html',
    styleUrl: './register-styless.scss',
    imports: [MatInputModule, ReactiveFormsModule, FormsModule, MatFormFieldModule, MatIconModule, MatButtonModule, MatSelectModule, MatProgressBarModule, RouterLink, AppEmailResendComponent],
})
export class RegisterComponent {
  private store = inject(Store)
  private fb = inject(FormBuilder) 
  private authValidatorService = inject(AuthValidatorService)
  private snacksService = inject(SnacksService)
  private cdr = inject(ChangeDetectorRef)
  private actions$ = inject(Actions);

  public isLoading = this.store.selectSignal(coreFeature.selectIsLoading) 
  public isAuthLoading = this.store.selectSignal(signUpFeature.selectIsLoading)
  public emailConfirmError = this.store.selectSignal(emailResendFeature.selectError)

  public registerForm:FormGroup;
  public formProcess:'logIn'|'signUp' = 'signUp'
  public processState = signal<processType|null> (null);
  public hide:boolean = true;

  private userIdValidator = this.authValidatorService.validateUserId();;
  private emailValidator = this.authValidatorService.validateEmail();
  private passwordStrongValidator = this.authValidatorService.strongPasswordValidation(
      PASSWORD_REQUIREMENTS.PASSWORD_SETTINGS.MINLENGTH,
      PASSWORD_REQUIREMENTS.PASSWORD_SETTINGS.REQUIREMENTS
    )
  SUCCESS_TIME_OUT = inject(ConfigService).config?.SUCCESS_TIME_OUT || 3000

  constructor() {   
    this.registerForm = this.fb.group ({
      userId: ['', {validators: [Validators.required]}],
      password: ['', {validators: [Validators.required]}],
      email:['aandrusenko3@gmail.com',{updateOn:'blur'}],
      role:'user'
    });
    this.actions$.pipe(
      ofType(authActions.signupSuccess),
      takeUntilDestroyed()
    ).subscribe(() => this.setLogInProcess())

  }
  ngOnInit(): void {
    this.setLogInProcess()
  }
  setSignUpFormProcess () {
    this.formProcess='signUp';
    this.passwordCreate?.addValidators(this.passwordStrongValidator)
    this.userId?.addAsyncValidators([this.userIdValidator]);
    this.email?.addValidators([Validators.required,Validators.email]);
    this.email?.addAsyncValidators([this.emailValidator]);
    this.userId?.updateValueAndValidity();
    this.passwordCreate?.updateValueAndValidity();
    this.email?.updateValueAndValidity();
    this.cdr.detectChanges();
  }
  setLogInProcess () {
    this.formProcess='logIn';
    this.passwordCreate?.removeValidators(this.passwordStrongValidator)
    this.userId?.removeAsyncValidators(this.userIdValidator); 
    this.email?.removeValidators([Validators.required,Validators.email]);
    this.email?.clearAsyncValidators()
    this.email?.updateValueAndValidity();
    this.userId?.updateValueAndValidity()
    this.passwordCreate?.updateValueAndValidity();
    this.cdr.detectChanges();
  }

  signUpNewUser(){
    this.processState.set('Signing up');
    const signUpData:Pick<IUser,'userId'|'email'|'password'> = {
      userId:this.userId?.value,
      email:this.email?.value,
      password:this.passwordCreate?.value
    }
    this.store.dispatch(authActions.signup(signUpData))
  }

  logInUser() {
    if (this.registerForm.invalid) {
      return
    }
    this.processState.set('Logging');
    this.store.dispatch(coreActions.login(this.registerForm.value))
  }
 
  showPasswordTip() {
    this.snacksService.openSnack((this.passwordCreate?.errors as {hint_strong:string, strong:boolean}).hint_strong,'Okay','success-snackBar','top',20000)
  }
  
  get userId() {return this.registerForm.get('userId') } 
  get passwordCreate() {return this.registerForm.get('password')} 
  get email() {return this.registerForm.get('email')} 
}