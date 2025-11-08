import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SplashScreenSettingsComponent } from './splash-screen-settings.component';

describe('SplashScreenSettingsComponent', () => {
  let component: SplashScreenSettingsComponent;
  let fixture: ComponentFixture<SplashScreenSettingsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SplashScreenSettingsComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(SplashScreenSettingsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
