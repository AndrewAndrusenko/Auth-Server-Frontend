export type TPanelClass = 'success-snackBar'|'error-snackBar'
export type TButtonName = 'Okay'|'Ok'|'Back'|'Go to login'|'Delete'
export type TTableActions = 'Create'|'Create_Example'|'Edit'|'Delete'|'View'
export interface ITableHeaders {
  fieldName:string,
  displayName:string
}

export type TFormAction = 'Canceled'|'Created'|'Deleted'|'Edited'|'Error'