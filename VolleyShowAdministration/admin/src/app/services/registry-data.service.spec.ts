import { TestBed } from '@angular/core/testing';

import { RegistryDataService } from './registry-data.service';

describe('RegistryDataService', () => {
  let service: RegistryDataService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(RegistryDataService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
