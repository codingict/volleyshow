import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EndSetSettingsComponent } from './end-set-settings.component';

describe('EndSetSettingsComponent', () => {
  let component: EndSetSettingsComponent;
  let fixture: ComponentFixture<EndSetSettingsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ EndSetSettingsComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(EndSetSettingsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
