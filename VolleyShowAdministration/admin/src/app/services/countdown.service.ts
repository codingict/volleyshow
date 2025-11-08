import { Injectable } from '@angular/core';
import { Subject, interval } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

@Injectable({
  providedIn: 'root',
})
export class CountdownService {
  private countdown$ = new Subject<void>();
  private countdownSeconds !: number;
  private countdownSeconds$ = new Subject<number>();
  private countdownInterval$ = interval(1000);
  private countdownSub$ : any;

  startCountdown(seconds : number = 30) {
    console.log("COUNTDOWN Countring down from ", seconds);
    this.countdownSeconds = seconds;
    this.countdownSub$ = this.countdownInterval$
      .pipe(takeUntil(this.countdown$))
      .subscribe(() => {
        this.countdownSeconds--;
        this.countdownSeconds$.next(this.countdownSeconds);
        console.log("COUNTDOWN ", this.countdownSeconds);

        if (this.countdownSeconds === 0) {
          this.stopCountdown();
          this.countdown$.next();
          this.countdownSeconds$.next(seconds);
        }
      });
  }

  stopCountdown() {
    if (this.countdownSub$) {
      this.countdownSub$.unsubscribe();
    }
    //this.countdown$.complete();
    console.log("COUNTDOWN Complete");
  }

  getCountdownEventObservable() {
    return this.countdown$.asObservable();
  }

  getCountdownSecondsObservable() {
    return this.countdownSeconds$.asObservable();
  }
  
}