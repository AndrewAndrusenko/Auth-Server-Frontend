import {
  Component,
  DestroyRef,
  effect,
  inject,
  input,
  output,
  Signal,
  SimpleChange,
  viewChild,
} from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { CdkMenu, CdkMenuItem, CdkMenuTrigger } from '@angular/cdk/menu';
import { filter, take } from 'rxjs';
import {
  ITableHeaders,
  TTableActions,
} from '../../shared-models';
import { FormControl, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatInputModule } from '@angular/material/input';
import { MatBottomSheet } from '@angular/material/bottom-sheet';
import { ConfirmBsComponent } from '../confirm-bs/confirm-bs.component';
import {
  TTablesNames,
} from '../../../features/admin-dashboard/data-access/admin-data-api.service';
import * as XLSX from 'xlsx';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Action, ActionCreator, Store } from '@ngrx/store';
type TReloadAction = ActionCreator<string, (props: {snack: boolean}) => {snack: boolean} & Action<string>>
@Component({
  selector: 'app-a-ngrx-table',
  imports: [
    MatTableModule,
    MatSortModule,
    MatIconModule,
    MatButtonModule,
    MatMenuModule,
    MatFormFieldModule,
    CdkMenu,
    CdkMenuItem,
    CdkMenuTrigger,
    MatPaginatorModule,
    ReactiveFormsModule,
    FormsModule,
    MatInputModule,
  ],
  templateUrl: './a-ngrx-table.component.html',
  styleUrl: './a-ngrx-table.component.scss',
})
export class ANgRxTableComponent {
  private store = inject(Store)
  ngReloadAction = input.required<TReloadAction>();
  ngDataSignal = input.required<Signal<any[]>>();
  ngLoadingSignal = input.required<Signal<boolean>>();
  trackByID =input.required <(_index:number, row: any) => string>()
  readOnly = input<boolean>(false);
  tableName = input.required<TTablesNames>();
  columnsWithHeaders = input<ITableHeaders[]>([]);
  actionsForTable = input<TTableActions[]>([]);
  deleteConfirmMsg = input<string>('');
  actionInitiated = output<{ action: TTableActions; data: any }>();

  public dataSource = new MatTableDataSource<any>();
  paginator = viewChild(MatPaginator);
  sort = viewChild(MatSort);
  public filterControl = new FormControl('');
  public disabledControlElements: boolean = false;
  public columnsToDisplay: string[] = [];
  public columnsHeaderToDisplay: string[] = [];
  private confirm_BS = inject(MatBottomSheet);
  private destroyRef = inject(DestroyRef);
  
  constructor () {
    effect(() => {
      this.ngDataSignal()()? this.updateDataTable(this.ngDataSignal()()) : null;
    })
  }
  ngOnInit(): void {
    this.setHeaders();
    this.store.dispatch(this.ngReloadAction()({snack:false}))

    this.filterControl.valueChanges
      .pipe(
        filter((data) => data !== null),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((newFilter) => {
        this.dataSource.filter = newFilter.trim().toLowerCase();
        this.dataSource.paginator? this.dataSource.paginator.firstPage() : null;
      });
  }
  ngOnChanges(changes: SimpleChange): void {
    //changes?.currentValue?.data ? this.updateDataTable(this.data()) : null;
    changes?.currentValue?.columnsWithHeaders ? this.setHeaders() : null;
  }
  initAction(action: TTableActions, data: any) {
    if (action === 'Delete') {
      this.confirm_BS
          .open(ConfirmBsComponent, {data: {actionToConfirm: `Please confirm:\n${this.deleteConfirmMsg()} ${data.userId}`}})
          .afterDismissed()
          .pipe(
            filter((confimed) => confimed.confirm === true),
            take(1),
          )
          .subscribe(() => this.actionInitiated.emit({ action: action, data: data }))
    } else {
       this.actionInitiated.emit({ action: action, data: data });
    }
  }
  reloadTable(emit = true) {
    this.store.dispatch(this.ngReloadAction()({snack:true}))
  }
  updateDataTable(data: any[]) {
    this.dataSource.data = data;
    this.dataSource.filterPredicate = this.customFilter;
    this.dataSource.paginator = this.paginator();
    this.dataSource.sort = this.sort();
  }
  setHeaders() {
    this.columnsToDisplay = this.columnsWithHeaders().map((el) => el.fieldName);
    this.columnsHeaderToDisplay = this.columnsWithHeaders().map((el) => el.displayName);
  }
  updateFilter(el: string) {
    this.filterControl.patchValue(
      this.filterControl.value + (this.filterControl.value ? ',' : '') + el,
    );
  }

  customFilter = (data: any, filter: string) => {
    let filter_array = filter
      .trim()
      .split(',')
      .map((el) => [el, 1]);
    this.columnsToDisplay.forEach((col) =>
      filter_array.forEach((fil) => {
        data[col] &&
        data[col]
          .toString()
          .toUpperCase()
          .includes(fil[0].toString().toUpperCase())
          ? (fil[1] = 0)
          : null;
      }),
    );
    return (
      !filter ||
      filter_array.reduce((acc, val) => acc + Number(val[1]), 0) === 0
    );
  };
  exportToExcel() {
    const numberFields: string[] = [];
    const dateFields: string[] = [];
    let dataToExport = [];
    if (numberFields !== undefined) {
      dataToExport = this.dataSource.data.map((el) => {
        Object.keys(el).forEach((key) => {
          switch (true == true) {
            case numberFields.includes(key):
              return (el[key] = Number(el[key]));
            case dateFields.includes(key):
              return (el[key] = new Date(el[key]));
            default:
              return (el[key] = el[key]);
          }
        });
        return el;
      });
    }
    const fileName = this.tableName() + '.xlsx';
    const ws: XLSX.WorkSheet = XLSX.utils.json_to_sheet(dataToExport);
    const wb: XLSX.WorkBook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, this.tableName());
    XLSX.writeFile(wb, fileName);
  }
}