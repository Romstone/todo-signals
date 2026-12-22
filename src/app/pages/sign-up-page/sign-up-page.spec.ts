import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { SignUpPage } from './sign-up-page';

describe('SignUpPage', () => {
  let component: SignUpPage;
  let fixture: ComponentFixture<SignUpPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SignUpPage],
      providers: [provideRouter([])]
    }).compileComponents();

    fixture = TestBed.createComponent(SignUpPage);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('rejects passwords without a digit, too short, or with spaces', () => {
    for (const bad of ['abcdefgh', 'abc1', 'abcd 1234']) {
      component.password.setValue(bad);
      expect(component.password.hasError('passwordInvalid')).toBe(true);
    }
    component.password.setValue('abcd1234');
    expect(component.password.valid).toBe(true);
  });

  it('flags mismatching passwords', () => {
    component.password.setValue('abcd1234');
    component.confirmPassword.setValue('abcd12345');
    expect(component.signUpForm.hasError('passwordMismatch')).toBe(true);
  });
});
