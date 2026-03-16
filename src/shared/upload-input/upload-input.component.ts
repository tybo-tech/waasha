import { Component, forwardRef, Input, ChangeDetectorRef } from '@angular/core';
import { UploadService } from './UploadService';
import { CommonModule } from '@angular/common';
import {
  ControlValueAccessor,
  FormsModule,
  NG_VALUE_ACCESSOR,
} from '@angular/forms';

@Component({
  selector: 'app-upload-input',
  template:`
  <div class="upload-input">
  <input
    type="file"
    #file
    (change)="onFileChange(file.files)"
    accept="image/*"
    style="display: none"
  />

  <input
    type="text"
    *ngIf="!value"
    (click)="file.click()"
    class="pointer"
    placeholder="Click here to upload"
    readonly
  />
  <img
    *ngIf="value"
    [src]="value"
    [style.width.rem]="size"
    alt="Uploaded Image"
    class="uploaded-image pointer"
    title="Click to upload"
    (click)="file.click()"
  />
  <div class="image-actions" style="width: 100%; display: flex">
    <a (click)="view = !view"><i class="bi bi-eye"></i> View</a>
  </div>
  <div (click)="closeModal($event)" *ngIf="view && value" class="image-view">
    <img
    [src]="value"
    [style.width.%]="40"
    id="image-view"
    alt="Uploaded Image"
    class="uploaded-image pointer"
    title="Click to upload"
    (click)="file.click()"
  />
  <input type="text" class="form-control" [(ngModel)]="value">
  </div>
</div>

  `,
  styles: [
`
img {
  margin-top: 1rem;
  border-radius: 6px;
}

.image-actions {
  margin-bottom: 0.5rem;
  a {
    font-size: 0.7rem;
    padding: 3px 4px;
    color: rgb(60, 99, 255);
  }
}

.image-view {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-color: rgba(0, 0, 0, 0.8);
  z-index: 1000;
  display: flex;
  justify-content: center;
  flex-direction: column;
  align-items: center;
  gap: 2rem;
  input {
    max-width: 800px;
    font-size: 0.7rem;
    font-weight: 500;
    padding: 1rem;
    background: #383838;
    color: white;
  }
}

.upload-input{
  background: rgba(0, 0, 0, 0.119);
  width: fit-content;
  padding: 10px;
  margin: 10px 0;
  border-radius: 10px;
  border: 1px solid #4c4c4c;
}
`

  ],
  imports: [CommonModule, FormsModule],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => UploadInputComponent),
      multi: true,
    },
  ],
})
export class UploadInputComponent implements ControlValueAccessor {
  @Input() size = '10';
  value = '';
  view = false;
  disabled = false;

  constructor(
    private uploadService: UploadService,
    private cdr: ChangeDetectorRef
  ) {}

  onFileChange(files: FileList | null) {
    if (!files || files.length === 0) return;

    this.uploadService.onUpload(files, (url: string) => {
      this.value = url;
      this.onChange(url);
      this.onTouched();
      this.cdr.detectChanges();
    });
  }
  closeModal($event: MouseEvent) {
    if ($event.target === document.querySelector('.image-view'))
      this.view = false;
  }

  // ControlValueAccessor implementation
  onChange = (_: string) => {};
  onTouched = () => {};

  writeValue(value: string): void {
    this.value = value || '';
    this.cdr.detectChanges();
  }

  registerOnChange(fn: (value: string) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.disabled = isDisabled;
  }
}
