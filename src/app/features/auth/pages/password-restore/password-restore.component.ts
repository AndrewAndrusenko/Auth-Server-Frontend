import { CommonModule } from '@angular/common';
import {
  Component,
  DestroyRef,
  ElementRef,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import {
  AbstractControl,
  FormBuilder,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  ValidationErrors,
  ValidatorFn,
  Validators,
} from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { ActivatedRoute,  RouterLink } from '@angular/router';
import { filter, startWith, take, tap } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { AuthValidatorService } from '../../data-access/auth-validator.service';
import { AuthService } from '../../data-access/auth.service';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { SnacksService } from '../../../../shared/snacks.service';
import { MatTooltipModule } from '@angular/material/tooltip';
import { PASSWORD_REQUIREMENTS } from '../../models/password-requirements';
import { Store } from '@ngrx/store';
import { passwordResetFeature } from '../../ngrx/auth.reducer';
import { authActions } from '../../ngrx/auth.actions';
@Component({
  selector: 'app-password-restore',
  imports: [
    RouterLink,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatIconModule,
    CommonModule,
    ReactiveFormsModule,
    MatProgressBarModule,
    MatTooltipModule,
  ],
  templateUrl: './password-restore.component.html',
  styleUrl: './password-restore.component.scss',
})
export class PasswordRestoreComponent {
  private store = inject(Store);
  private fb = inject(FormBuilder);
  private route = inject(ActivatedRoute);
  private authValidatorService = inject(AuthValidatorService);
  public authService = inject(AuthService);
  private snacksService = inject(SnacksService);
  private destroyRef = inject(DestroyRef);
 ;
 
  public formProcess = signal<'SendEmail' | 'ResetPassword'>('SendEmail');
  public isLoading = this.store.selectSignal(passwordResetFeature.selectIsLoading);
  private submitButtonHTML = viewChild<ElementRef>('submitButtonHTML');
  private submitNewPasswordHTML = viewChild<ElementRef>('submitButtonSaveNewPasswordHTML');
  public emailForRestore: FormGroup;

  public hide: boolean = false;
  private userDataPasswordReset: { id: string; token: string } = {
    id: '',
    token: '',
  };
  private passwordCreateValidators: ValidatorFn[];
  private passwordConfirmValidators: ValidatorFn[];
  constructor() {
    this.emailForRestore = this.fb.nonNullable.group({
      email: [
        '',
        {
          validators: [Validators.required, Validators.email],
          asyncValidators: [this.authValidatorService.validateEmailExist()],
          updateOn: 'blur',
        },
      ],
      passwordCreateFC: ['', { validators: [] }],
      passwordConfirm: ['', { validators: []}],
    });

    this.passwordCreateValidators = [
      Validators.required,
      this.authValidatorService.strongPasswordValidation(
        PASSWORD_REQUIREMENTS.PASSWORD_SETTINGS.MINLENGTH,
        PASSWORD_REQUIREMENTS.PASSWORD_SETTINGS.REQUIREMENTS,
      ),
    ];
    this.passwordConfirmValidators = [
      Validators.required,
      this.comparePasswordValidator(),
    ];
  }
  ngOnInit(): void {
    this.passwordCreate?.valueChanges
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        tap(() => this.passwordConfirm?.updateValueAndValidity()),
      )
      .subscribe();
    this.emailForRestore.statusChanges
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        filter((status) => status === 'VALID'),
      )
      .subscribe(() =>
        setTimeout(() => {
          this.formProcess() === 'SendEmail'
            ? this.submitButtonHTML()?.nativeElement?.focus()
            : this.submitNewPasswordHTML()?.nativeElement?.focus();
        }, 100),
      );
    this.formInit(); // Form initialization
  }
  // Form initialization based on route and parameters triggered this form
  // Form can be prepared for changing a password or is used for sending a reset email with a link
  formInit() {
    const id = this.route.snapshot.paramMap.get('id') || this.route.snapshot.queryParamMap.get('id') || '';
    const token = this.route.snapshot.paramMap.get('token') || this.route.snapshot.queryParamMap.get('token') || '';
    if (id && token) {
      this.formProcess.set('ResetPassword');
      this.userDataPasswordReset = { id: id, token: token };
      this.email?.clearAsyncValidators();
      this.email?.clearValidators();
      this.passwordCreate?.addValidators(this.passwordCreateValidators);
      this.passwordConfirm?.addValidators(this.passwordConfirmValidators);
    } else {
      this.authService.checkTimer();
    }
  }
  
  resetPasswordExecute() {
    this.emailForRestore.statusChanges.pipe(
      startWith(this.emailForRestore.status),
      filter(status => status !== 'PENDING'),
      take(1),
      tap(status => 
        status === 'VALID'? 
        this.store.dispatch(authActions.passwordResetExec({...this.userDataPasswordReset ,password:this.passwordCreate.value})) 
        : null
      )
    ).subscribe();

  }
  resetPasswordPrepare() {
    if (this.email?.invalid) return;
    this.emailForRestore.statusChanges.pipe(
      startWith(this.emailForRestore.status),
      filter(status => status !== 'PENDING'),
      take(1),
      tap(status => status === 'VALID'? this.store.dispatch(authActions.passwordResetSend({email:this.email?.getRawValue()})) : null)
    ).subscribe();
  }
  comparePasswordValidator(): ValidatorFn {
    // Validator to compare main password and confirmation of it
    return (control: AbstractControl): ValidationErrors | null => {
      return this.passwordConfirm?.value === this.passwordCreate?.value
        ? null
        : { passowrdDifference: true };
    };
  }
  showPasswordTip() {
    this.snacksService.openSnack(
      (this.passwordCreate?.errors as { hint_strong: string; strong: boolean })
        .hint_strong,
      'Okay',
      'success-snackBar',
      'top',
      20000,
    );
  }
  get email(): FormControl<string> {
    return this.emailForRestore.get('email') as FormControl;
  }
  get passwordCreate(): FormControl<string> {
    return this.emailForRestore?.get('passwordCreateFC') as FormControl;
  }
  get passwordConfirm(): FormControl<string> {
    return this.emailForRestore?.get('passwordConfirm') as FormControl;
  }
}