import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TextPromptDialog } from './text-prompt-dialog';

describe('TextPromptDialog', () => {
  let component: TextPromptDialog;
  let fixture: ComponentFixture<TextPromptDialog>;
  let dialog: HTMLDialogElement;
  let emitted: string[];

  beforeAll(() => {
    HTMLDialogElement.prototype.showModal = function (this: HTMLDialogElement) {
      this.open = true;
    };
    HTMLDialogElement.prototype.close = function (this: HTMLDialogElement) {
      this.open = false;
    };
  });

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TextPromptDialog],
    }).compileComponents();

    fixture = TestBed.createComponent(TextPromptDialog);
    fixture.componentRef.setInput('heading', 'New list');
    component = fixture.componentInstance;
    await fixture.whenStable();

    dialog = fixture.nativeElement.querySelector('dialog');
    emitted = [];
    component.submitted.subscribe(text => emitted.push(text));
  });

  function type(text: string): void {
    const input: HTMLInputElement = fixture.nativeElement.querySelector('input');
    input.value = text;
    input.dispatchEvent(new Event('input'));
  }

  function submit(): void {
    fixture.nativeElement.querySelector('form').dispatchEvent(new Event('submit', { cancelable: true }));
    fixture.detectChanges();
  }

  it('opens empty, even after something was typed before', () => {
    component.open();
    type('Old text');
    component.close();

    component.open();

    expect(dialog.open).toBe(true);
    expect(component.text.value).toBe('');
  });

  it('emits the trimmed text and closes', () => {
    component.open();
    type('  Groceries  ');
    submit();

    expect(emitted).toEqual(['Groceries']);
    expect(dialog.open).toBe(false);
  });

  it('stays open and shows an error for blank text', () => {
    component.open();
    type('   ');
    submit();

    expect(emitted).toEqual([]);
    expect(dialog.open).toBe(true);
    expect(fixture.nativeElement.querySelector('.error')?.textContent).toContain('Please write something first.');
  });

  it('closes without emitting when Cancel is clicked', () => {
    component.open();
    type('Groceries');
    fixture.nativeElement.querySelector('.cancel').click();

    expect(emitted).toEqual([]);
    expect(dialog.open).toBe(false);
  });
});
