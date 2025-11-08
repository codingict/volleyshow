import { TestBed } from '@angular/core/testing';

import { ScoreboardConfigService } from './scoreboard-config.service';

describe('ScoreboardConfigService', () => {
  let service: ScoreboardConfigService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ScoreboardConfigService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
