import { Component, ElementRef, input, output, signal, viewChild } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';

@Component({
  imports: [ReactiveFormsModule],
  selector: 'app-text-prompt-dialog',
  styleUrl: './text-prompt-dialog.scss',
  templateUrl: './text-prompt-dialog.html',
})
export class TextPromptDialog {
  heading = input.required<string>();
  placeholder = input('');
  confirmLabel = input('Add');
  maxLength = input(100);

  submitted = output<string>();

  private dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');
  private pressStartedOnBackdrop = false;

  text = new FormControl('', { nonNullable: true });
  showEmptyError = signal(false);

  open(): void {
    this.text.reset();
    this.showEmptyError.set(false);
    this.dialog().nativeElement.showModal();
  }

  close(): void {
    this.dialog().nativeElement.close();
  }

  onSubmit(event: SubmitEvent): void {
    event.preventDefault();

    const value = this.text.value.trim();
    if (!value) {
      this.showEmptyError.set(true);
      return;
    }

    this.submitted.emit(value);
    this.close();
  }

  onMouseDown(event: MouseEvent): void {
    this.pressStartedOnBackdrop = event.target === this.dialog().nativeElement;
  }

  onClick(event: MouseEvent): void {
    if (this.pressStartedOnBackdrop && event.target === this.dialog().nativeElement) {
      this.close();
    }
  }
}
