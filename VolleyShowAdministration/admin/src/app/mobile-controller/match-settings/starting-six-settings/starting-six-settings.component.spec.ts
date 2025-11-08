import { ComponentFixture, TestBed } from '@angular/core/testing';

import { StartingSixSettingsComponent } from './starting-six-settings.component';

describe('StartingSixSettingsComponent', () => {
  let component: StartingSixSettingsComponent;
  let fixture: ComponentFixture<StartingSixSettingsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ StartingSixSettingsComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(StartingSixSettingsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
