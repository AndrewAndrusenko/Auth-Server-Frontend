import { ChangeDetectorRef, Component, effect, ElementRef, inject, signal, viewChild } from "@angular/core";
import { AsyncValidatorFn, FormBuilder, FormGroup, FormGroupDirective, ValidatorFn, Validators } from "@angular/forms";
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import { MatFormFieldModule} from '@angular/material/form-field'
import { MatIconModule} from '@angular/material/icon';
import { MatInputModule } from "@angular/material/input";
import { MatButtonModule } from "@angular/material/button";
import { MatSelectModule} from '@angular/material/select'
import { RouterLink } from "@angular/router";
import { ISignUpResult } from "../../models/auth.model";
import { Subscription } from "rxjs";
import { AuthValidatorService } from "../../data-access/auth-validator.service";
import { MatProgressBarModule} from '@angular/material/progress-bar';
import { SnacksService } from "../../../../shared/snacks.service";
import { ConfigService } from "../../../../core/services/config.service";
import { PASSWORD_REQUIREMENTS } from "../../models/password-requirements";
import { AuthService } from "../../data-access/auth.service";
import { Store } from "@ngrx/store";
import { coreActions } from "@core/ngrx/core.actions";
import { coreFeature } from "@core/ngrx/core.reducer";
import { AppEmailResendComponent } from "../email-resend/email-resend.component";
type processType ='Logging'|'Signing up'|'Resending email'|null
@Component ( {
    selector: 'rt-register',
    templateUrl: './register.component.html',
    styleUrl: './register-styless.scss',
    imports: [MatInputModule, ReactiveFormsModule, FormsModule, MatFormFieldModule, MatIconModule, MatButtonModule, MatSelectModule, MatProgressBarModule, RouterLink, AppEmailResendComponent],
    providers: [FormGroupDirective]
})
export class RegisterComponent {
  private store = inject(Store)
  private fb = inject(FormBuilder) 
  private authService = inject(AuthService)
  private authValidatorService = inject(AuthValidatorService)
  private snacksService = inject(SnacksService)
  private changeDetector = inject(ChangeDetectorRef)
  public isLoading = this.store.selectSignal(coreFeature.selectIsLoading)
  public loginError = this.store.selectSignal(coreFeature.selectError)
  passwordHTML = viewChild<ElementRef>('passwordHTML')
  emailHTML= viewChild<ElementRef>('emailHTML')
  emailHTMLResend= viewChild<ElementRef>('emailHTMLResend')
  buttomSubmitHTML= viewChild<ElementRef>('buttomSubmitHTML')
  buttomResendHTML= viewChild<ElementRef>('buttomResendHTML')
  private subscriptions = new Subscription;
  public registerForm:FormGroup;
  public formInvalid = signal<boolean>(false)
  public formProcess:'logIn'|'signUp' = 'logIn'
  public processState:processType = null;
  public signUpResult:ISignUpResult = {type:'null',msg:'',userSigned:false};
  public hide:boolean = true;
  private userIdValidator:AsyncValidatorFn;
  private emailValidator:AsyncValidatorFn;
  private passwordStrongValidator: ValidatorFn
  private msgSentEmail ='Email has been sent to confirm your email address.\n Please active your account by using a link in the message sent to you'
  SUCCESS_TIME_OUT = inject(ConfigService).config?.SUCCESS_TIME_OUT || 3000
  constructor() {   
    this.registerForm = this.fb.group ({
      userId: ['', {validators: [Validators.required]}],
      password: ['', {validators: [Validators.required]}],
      email:['',{updateOn:'blur'}],
      role:'user'
    });
    this.userIdValidator = this.authValidatorService.validateUserId();
    this.emailValidator = this.authValidatorService.validateEmail();
    this.passwordStrongValidator =  this.authValidatorService.strongPasswordValidation(
      PASSWORD_REQUIREMENTS.PASSWORD_SETTINGS.MINLENGTH,
      PASSWORD_REQUIREMENTS.PASSWORD_SETTINGS.REQUIREMENTS
    )
    effect(() => {
      this.isLoading()? this.registerForm.disable() : this.registerForm.enable()
    });
  }
  ngOnDestroy(): void {
    this.subscriptions.unsubscribe();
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
    this.signUpResult = {type:'null',msg:''};
    this.changeDetector.detectChanges();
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
    this.changeDetector.detectChanges();
  }
  signUpNewUser(formGroupDirective:FormGroupDirective){
    this.startProcess('Signing up');
    this.subscriptions.add(
      this.authService.singUpUser(this.registerForm.value)
      .subscribe(res=>{
        this.stopProcess();
        this.signUpResult = res;
        formGroupDirective.resetForm()
        this.registerForm.reset()
        if (res.type !=='error') {
        this.snacksService.openSnack(this.msgSentEmail,'Okay','success-snackBar');
        setTimeout(() => this.signUpResult.type='null', this.SUCCESS_TIME_OUT);
        }
      })
    )
  }
  logInUser() {
    if (this.registerForm.invalid) {
      this.formInvalid.set(true)
      return
    }
    this.processState = 'Logging';
    this.store.dispatch(coreActions.login(this.registerForm.value))
  }
 
  startProcess (process:processType) {
    this.registerForm.disable();
    this.processState=process;
    this.signUpResult.type ='null';
    this.signUpResult.msg = '';
  }
  stopProcess () {
    this.registerForm.enable();
    this.processState=null;
  }
  showPasswordTip() {
    this.snacksService.openSnack((this.passwordCreate?.errors as {hint_strong:string, strong:boolean}).hint_strong,'Okay','success-snackBar','top',20000)
  }
  goToSubmitButton () {
    if (!this.emailHTML) {
        return
    }
    this.formProcess==='signUp' && this.email?.invalid ? this.emailHTML()?.nativeElement.blur():null
    setTimeout(() => {this.registerForm.valid && this.buttomSubmitHTML? this.buttomSubmitHTML()?.nativeElement.focus():null;}, 100);
  }
  goToResendButton () {
    if (!this.emailHTMLResend) {
        return
    }
    this.email?.invalid? this.emailHTMLResend()?.nativeElement.blur():null
    setTimeout(() => {this.registerForm.valid && this.buttomResendHTML? this.buttomResendHTML()?.nativeElement.focus():null;}, 100);
  }
  
  get userId() {return this.registerForm.get('userId') } 
  get passwordCreate() {return this.registerForm.get('password')} 
  get email() {return this.registerForm.get('email')} 
}