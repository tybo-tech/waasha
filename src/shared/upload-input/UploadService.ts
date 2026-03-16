import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Constants } from '../../Constants';

// Interface matching the PHP upload.php response format
interface UploadResponse {
  success: boolean;
  url: string; // Relative path like "images/2025/09/filename.webp"
  stored_name: string; // The actual filename stored on server
  original_name: string; // The original filename uploaded by user
  mime: string; // MIME type (e.g., "image/webp")
  size: number; // File size in bytes
}

@Injectable({
  providedIn: 'root',
})
export class UploadService {
  private readonly apiBase = Constants.ApiBase;
  private readonly uploadBase = `${Constants.ApiBase}/upload`;

  constructor(private http: HttpClient) {}

  uploadFile(formData: FormData): Observable<UploadResponse> {
    return this.http.post<UploadResponse>(
      `${this.apiBase}/upload/upload.php`,
      formData,
    );
  }

  deleteFile(fileName: string): Observable<any> {
    return this.http.get<any>(`${this.apiBase}/upload/delete.php?file=${fileName}`);
  }

  public onUpload = (
    files: FileList | null,
    cb: (url: string) => void,
  ) => {
    if (!files || files.length === 0) return;

    Array.from(files).forEach((file: File) => {
      if (file.size < 2000000) {
        this.uploadOriginal(file, cb);
      } else {
        this.resizeImage(file, cb);
      }
    });
  };

  private uploadOriginal(file: File, cb: (url: string) => void): void {
    const formData = new FormData();
    formData.append('file', file);
    const extension = file.name.split('.').pop() || 'jpg';
    formData.append('name', `tybo.${extension}`);

    console.log('Uploading file:', file.name, 'Size:', file.size);

    this.uploadFile(formData).subscribe({
      next: (response) => {
        console.log('Upload response:', response);

        if (response?.success) {
          const uri = `${this.uploadBase}/${response.url}`;
          console.log('Final image URI:', uri);
          cb(uri);
        } else {
          console.error('Upload failed:', response);
        }
      },
      error: (error) => {
        console.error('Upload error:', error);
      },
    });
  }

  private resizeImage(file: File, cb: (url: string) => void): void {
    console.log('Resizing image:', file.name, 'Size:', file.size, 'Type:', file.type);

    if (!file.type.match(/image.*/) || file.type === 'image/gif') {
      this.uploadOriginal(file, cb);
      return;
    }

    const reader = new FileReader();
    reader.onload = (readerEvent: ProgressEvent<FileReader>) => {
      if (!readerEvent.target?.result) return;

      const image = new Image();
      image.onload = () => {
        const canvas = document.createElement('canvas');
        const maxSize = 800;
        let width = image.width;
        let height = image.height;

        if (width > height) {
          if (width > maxSize) {
            height *= maxSize / width;
            width = maxSize;
          }
        } else {
          if (height > maxSize) {
            width *= maxSize / height;
            height = maxSize;
          }
        }

        canvas.width = width;
        canvas.height = height;
        canvas.getContext('2d')?.drawImage(image, 0, 0, width, height);

        const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
        const resizedBlob = this.dataURLToBlob(dataUrl);
        const resizedFile = new File([resizedBlob], 'iio.jpg', { type: 'image/jpeg' });

        const formData = new FormData();
        formData.append('file', resizedFile);
        formData.append('name', 'iio');

        this.uploadFile(formData).subscribe({
          next: (response) => {
            console.log('Resize upload response:', response);
            if (response?.success) {
              const uri = `${this.uploadBase}/${response.url}`;
              console.log('Final resized image URI:', uri);
              cb(uri);
            } else {
              console.error('Resize upload failed:', response);
            }
          },
          error: (error) => {
            console.error('Resize upload error:', error);
          },
        });
      };
      image.src = readerEvent.target.result.toString();
    };
    reader.readAsDataURL(file);
  }
  private dataURLToBlob(dataURL: string): Blob {
    const BASE64_MARKER = ';base64,';
    if (dataURL.indexOf(BASE64_MARKER) === -1) {
      // tslint:disable-next-line: no-shadowed-variable
      const parts = dataURL.split(',');
      // tslint:disable-next-line: no-shadowed-variable
      const contentType = parts[0].split(':')[1];
      // tslint:disable-next-line: no-shadowed-variable
      const raw = parts[1];

      return new Blob([raw], { type: contentType });
    }

    const parts = dataURL.split(BASE64_MARKER);
    const contentType = parts[0].split(':')[1];
    const raw = window.atob(parts[1]);
    const rawLength = raw.length;

    const uInt8Array = new Uint8Array(rawLength);

    for (let i = 0; i < rawLength; ++i) {
      uInt8Array[i] = raw.charCodeAt(i);
    }

    return new Blob([uInt8Array], { type: contentType });
  }
}
