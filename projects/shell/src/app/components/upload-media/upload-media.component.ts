import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-upload-media',
  templateUrl: './upload-media.component.html',
  styleUrls: ['./upload-media.component.css']
})
export class UploadMediaComponent implements OnInit {
  uploadForm: FormGroup;
  selectedFiles: File[] = [];
  isUploading = false;
  uploadSuccess = false;
  uploadError = false;
  errorMessage = '';

  constructor(
    private formBuilder: FormBuilder,
    private http: HttpClient
  ) { }

  ngOnInit(): void {
    this.uploadForm = this.formBuilder.group({
      files: ['']
    });
  }

  onFileSelect(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files) {
      this.selectedFiles = Array.from(input.files);
      this.uploadSuccess = false;
      this.uploadError = false;
    }
  }

  onSubmit(): void {
    if (this.selectedFiles.length === 0) {
      this.errorMessage = 'Por favor, selecione pelo menos um arquivo';
      this.uploadError = true;
      return;
    }

    this.isUploading = true;
    this.uploadError = false;
    
    const formData = new FormData();
    this.selectedFiles.forEach((file) => {
      formData.append('files', file, file.name);
    });

    this.http.post('/upload-media', formData)
      .subscribe({
        next: () => {
          this.isUploading = false;
          this.uploadSuccess = true;
          this.selectedFiles = [];
          this.uploadForm.reset();
        },
        error: (error) => {
          this.isUploading = false;
          this.uploadError = true;
          this.errorMessage = error.message || 'Erro ao fazer upload dos arquivos';
        }
      });
  }
}