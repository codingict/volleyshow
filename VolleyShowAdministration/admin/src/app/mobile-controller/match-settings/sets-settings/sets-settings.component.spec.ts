import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SetsSettingsComponent } from './sets-settings.component';

describe('SetsSettingsComponent', () => {
  let component: SetsSettingsComponent;
  let fixture: ComponentFixture<SetsSettingsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SetsSettingsComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(SetsSettingsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
