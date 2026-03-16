That’s a good call. For an **MVP e-commerce project like Hot Gas**, the goal should be:

* **Stability**
* **Cleaner structure**
* **Minimal refactor risk**
* **No over-engineering**

So instead of redesigning the whole upload system, we’ll instruct Copilot to **optimize what you already have** while keeping behavior intact.

The objective of the prompt is:

```
Keep functionality
Improve typing
Remove Angular anti-patterns
Separate responsibilities slightly
Avoid breaking existing usage
```

Below is a **professional Copilot refactor prompt** you can paste directly into the repo.

---

# Copilot Refactor Prompt — Upload Service & Component

Create a small refactor of the existing Angular image upload system used in the Hot Gas MVP e-commerce project.

The current system consists of:

```
UploadService
UploadInputComponent
```

The code works and **must not change behavior**, but it needs cleanup and minor architectural improvements.

The goal is **stability and maintainability**, not a complete rewrite.

---

# 1. Constraints

Follow these strict rules:

1. Do not redesign the architecture.
2. Do not introduce new libraries.
3. Do not change API endpoints.
4. Do not change existing public method names unless necessary.
5. The upload must still call:

```
/upload/upload.php
/upload/delete.php
```

6. Keep client-side image resizing.
7. Maintain compatibility with the existing forms.

This is an **MVP system**, not a final enterprise upload framework.

---

# 2. UploadService Improvements

Refactor the UploadService with the following improvements:

### Remove UI responsibilities

The service must **not show alerts or modify component state**.

Remove:

```
alert(...)
console UI messaging
item[key] mutations
```

The service should only:

```
• upload files
• resize images
• return results
```

---

### Strong typing

Replace all `any` with proper types:

Examples:

```
File
Blob
string
ProgressEvent<FileReader>
```

Example fixes:

```
file: File
dataURL: string
readerEvent: ProgressEvent<FileReader>
```

---

### Improve resize implementation

Prefer `canvas.toBlob()` over `toDataURL()` to reduce memory usage.

Example:

```
canvas.toBlob(blob => {
   if(blob){
      const resizedFile = new File([blob], 'image.jpg', {type:'image/jpeg'})
   }
}, 'image/jpeg', 0.85)
```

---

### Simplify service fields

Replace:

```
this.url
this.uploadBaseUrl
```

with clearly named constants:

```
private apiBase
private uploadBase
```

---

### Maintain current upload behavior

The service should still return:

```
UploadResponse
```

which contains:

```
success
url
stored_name
original_name
mime
size
```

---

# 3. UploadInputComponent Improvements

Refactor the component to clean up Angular anti-patterns while preserving functionality.

---

### Remove redundant form logic

Because the component already implements `ControlValueAccessor`, remove:

```
formGroup Input
formControlName Input
manual valueChanges subscription
```

Angular will handle form control binding automatically.

Usage should remain:

```
<app-upload-input formControlName="image"></app-upload-input>
```

---

### Remove service provider override

Remove this from the component:

```
providers: [UploadService]
```

The service is already provided in root.

---

### Remove direct DOM queries

Replace:

```
document.querySelector(...)
```

with proper Angular event handling.

Example:

```
(click)="view = false"
```

or use template references.

---

### Improve file input handling

Replace:

```
(change)="onFileChange(file.files)"
```

with:

```
(change)="onFileChange($event)"
```

and extract the file safely.

Example:

```
const input = event.target as HTMLInputElement
const file = input.files?.[0]
```

---

### Improve component state

Add a simple upload state:

```
uploading = false
```

This allows UI feedback later if needed.

---

### Remove legacy fields

Remove unused legacy inputs:

```
parentItem
imageKey
```

The form control value should be the single source of truth.

---

# 4. Template Cleanup

Keep the same UI but improve readability.

Changes:

Replace inline style hiding:

```
style="display:none"
```

with:

```
hidden
```

Example:

```
<input type="file" hidden>
```

---

Ensure the upload trigger is clearer.

Prefer a clickable button or image preview rather than a text input pretending to be a button.

---

# 5. Error Handling

The component should handle errors instead of the service.

Example:

```
uploadService.upload(file).subscribe({
  next: result => {...},
  error: () => { console.error('Upload failed') }
})
```

Do not show alerts inside the service.

---

# 6. Final Objective

After refactoring:

The system should still allow:

```
Click to upload image
Resize large images
Upload to PHP backend
Preview uploaded image
Edit URL manually
Open image preview modal
```

But the code should be:

```
cleaner
more typed
more Angular-compliant
easier to maintain
```

without breaking the current MVP functionality.

---

# 7. Expected Result

Produce two optimized files:

```
upload.service.ts
upload-input.component.ts
```

The functionality must remain identical but the code should be **cleaner and more professional**.

---
