import { ComponentFixture, TestBed } from '@angular/core/testing';

import { InSetSettingsComponent } from './in-set-settings.component';

describe('InSetSettingsComponent', () => {
  let component: InSetSettingsComponent;
  let fixture: ComponentFixture<InSetSettingsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ InSetSettingsComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(InSetSettingsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
