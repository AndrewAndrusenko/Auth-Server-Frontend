import { Component, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { SnacksService } from '@shared/snacks.service';
import { Store } from '@ngrx/store';
import { authActions } from '../../ngrx/auth.actions';
import { emailConfirmFeature } from '../../ngrx/auth.reducer';
@Component({
  selector: 'app-email-confirm',
  imports: [MatButtonModule, CommonModule, MatProgressBarModule, RouterLink],
  templateUrl: './email-confirm.component.html',
  styleUrl: './email-confirm.component.scss',
})
export class EmailConfirmComponent {
  private store = inject(Store);
  private route = inject(ActivatedRoute);
  private snacksService = inject(SnacksService);
  public isLoading = this.store.selectSignal(emailConfirmFeature.selectIsLoading);
  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id') || this.route.snapshot.queryParamMap.get('id') || '';
    const token = this.route.snapshot.paramMap.get('token') || this.route.snapshot.queryParamMap.get('token') || '';
    if (!id || !token ) {
      this.snacksService.openSnack(
        'Incorrect data provided. Email cannot be confirmed',
        'Okay',
        'error-snackBar',
      );
      return;
    }
    this.store.dispatch(authActions.emailConfim({id:id, token: token}))
  }
}
