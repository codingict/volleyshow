import { Component, OnInit } from '@angular/core';

import { MatchInfoService } from '../../services/match-info.service';

import { Subscription } from 'rxjs';

import { Router, NavigationExtras  } from '@angular/router';

// import { AppComponent } from 'src/app/app.component';


@Component({
  selector: 'app-remote-controller',
  templateUrl: './remote-controller.component.html',
  styleUrls: ['./remote-controller.component.css']
})

export class RemoteControllerComponent implements OnInit {
  // Interface properties
  openPanel : string = 'none';
  countdown : number = 30;
  countdownSub: Subscription = new Subscription;
  countdownSecondsSub: Subscription = new Subscription;
  outPlayer : number = 0;
  inPlayer : number = 0;
  vcMotivation : string = '';
  vcDecision : string = '';
  showSubConfirmButton : boolean = true;
  
  completeSubstitutionTimeout : any;

  showTimeoutConfirmButton: boolean = true;
  showEndSetButton : boolean = false;

  navigationExtras : NavigationExtras = {};

  matchInfo: any = {};

  constructor(private matchInfoService: MatchInfoService, private router: Router) {
    this.matchInfo = this.matchInfoService.getMatchInfo();
    console.log("🧩 RemoteControllerComponent");
  }

  
  ngOnInit(): void {
    console.log("RemoteController ON INIT");

    // this.matchInfo = this.matchInfoService.getMatchInfo(); //TODO: Capire perche non viene inizializzato il matchInfo in maniera corretta
    setTimeout(()=>{this.matchInfo = this.matchInfoService.getMatchInfo(); this.countdown = this.matchInfo.countdowntime},1000); //TODO: Una volta capito, questo si puo rimuovere

    this.matchInfoService.getMatchInfoObservable().subscribe((matchInfo: any) => {
      this.matchInfo = matchInfo
      this.countdown = this.matchInfo.countdowntime;
    });
    
   
    // osservo le variabili per gestire il countdown del timeout
    this.countdownSecondsSub = this.matchInfoService.getCountdownSecondsObservable().subscribe(seconds => {
      this.countdown = seconds;
      if(seconds == 0) this.showTimeoutConfirmButton = true;
    });
    this.countdownSub = this.matchInfoService.getCountdownEventObservable().subscribe(()=>{
      this.matchInfo.event = 0;
      this.openPanel = 'none';
    });
  }

  /**
   * Increase team's current set points
   * @param key string, matchInfo key related to the team
   */
  increaseTeamPoints(key : string){
    //TODO: Va aggiunta la logica collegata ai set
    console.log('PRE this.matchInfo.' + key, this.matchInfo[key]);
    //this.matchInfo[key] = ++this.matchInfoService.getMatchInfo()[key]; 
    this.matchInfo[key]++;
    this.matchInfo.serveHome = (key == 'score1')? true : false;
    console.log('POST this.matchInfo.' + key, this.matchInfo);
    this.matchInfoService.syncUpMatchInfo(this.matchInfo);
    //this.matchInfoService.setMatchInfo(false);

    // Mostra il bottone fine set se almeno una squadra ha raggiunto la baseline dei punti vittoria set
    this.showEndSetButton = (this.matchInfo.score1 >= this.matchInfo.eventsParameters.basePointsToWinSet || this.matchInfo.score2 >= this.matchInfo.eventsParameters.basePointsToWinSet);
  }

  /**
   * Decrease team's current set points
   * @param key string, matchInfo key related to the team
   */
  decreaseTeamPoints(key : string){
    //TODO: Va aggiunta la logica collegata ai set
    this.matchInfo[key] = --this.matchInfoService.getMatchInfo()[key]; //TODO: Probabilmente qui è meglio usare il syncUp
    this.matchInfoService.setMatchInfo(false);
  }



  /**
   * Increase players points and then also team points
   * @param team string, can be 1 or 2 (home or away)
   * @param shirtNumber number
   */
  increasePlayerPoints(team:string , shirtNumber:number){
    const playersKey = "players" + team;
    this.matchInfo[playersKey].findIndex((player: { shirtNumber: number; points:number;}) => {
      if (player.shirtNumber === shirtNumber) player.points++ ;
    });
    this.increaseTeamPoints("score"+team);
    this.matchInfoService.syncUpMatchInfo(this.matchInfo);
    console.log(this.matchInfo[playersKey]);
  }

  /**
   * Decrease players points and then also team points. This will have no impact on teams points
   * @param team string, can be 1 or 2 (home or away)
   * @param shirtNumber 
   */
  decreasePlayerPoints(team:string , shirtNumber:number){
    const playersKey = "players" + team;
    this.matchInfo[playersKey].findIndex((player: { shirtNumber: number; points:number;}) => {
      if (player.shirtNumber === shirtNumber) player.points-- ;
    });
    this.matchInfoService.syncUpMatchInfo(this.matchInfo);
    console.log(this.matchInfo[playersKey]);
  }

  /**
   * Fa piccoli automatismi per tenere aggiornato e consistente il valore dei set
   */
  performEndSet(){
    if(this.matchInfo.score1 > this.matchInfo.score2){
      this.matchInfo.set1++;
    }else{
      this.matchInfo.set2++;
    }
    var newSet : any = {set: this.matchInfo.set, scoreA: this.matchInfo.score1, scoreB: this.matchInfo.score2, isFinish: true};
    this.matchInfo.sets.push(newSet);
    this.matchInfo.set ++;
    this.dev_clearTeamsPoints();

    this.router.navigate(['mobile/match-settings/end-set']);
  }


  goToConfig(){
    this.router.navigate(['mobile/match-settings/configurations'], this.navigationExtras);
  }
  goToTeams(){
     this.router.navigate(['mobile/teams/new-match'], this.navigationExtras); //TODO: Qui sto aggiungendo di default parametro new-match, magari a volte non serve
  }


  /**
   * Triggers events....
   * @param team string, can be 1 or 2 (home or away)
   * @param eventCode Enum......codici evento....
   *  [value]="0">Match
   *  [value]="2">Timeout
   *  [value]="4">Challenge Team A
   *  [value]="5">Challenge Team B
   *  [value]="6">Sub Team A
   *  [value]="7">Sub Team B
   *  [value]="9">Fine Set
   */
  triggerEvent(team:string, eventCode : number, incrementKey : boolean = true){
    var key : string = "";
    switch (eventCode) {
      case 2: //Timeout
        key = "timeout"+team;
        this.showTimeoutConfirmButton = false;
        this.matchInfoService.startCountdownAndPerformActions(this.matchInfo.countdowntime);
        break;
      case 4: //VC 1
        key = "vc"+team;
        break;
      case 5: //VC 2
        key = "vc"+team;
        break;
      case 6: //Sub 1
        key = "sub"+team;
        this.performSubsitution('1');
        break;
      case 7: //Sub 2
        key = "sub"+team;
        this.performSubsitution('2');
        break;
    
      default:
        break;
    }
    
    if (incrementKey) this.matchInfo[key]++;
    
    this.matchInfo.event = eventCode;
    this.matchInfoService.syncUpMatchInfo(this.matchInfo);
    console.log("Triggering event: " + eventCode);
  }


  /**
   * Decrease event count .... this will not impact ....
   * @param team string, can be 1 or 2 (home or away)
   * @param eventCode 
   */
  decreaseEventCount(team:string, eventCode : number){
    var key : string = "";
    switch (eventCode) {
      case 2: //Timeout
        key = "timeout"+team;
        break;
      case 4: //VC 1
        key = "vc"+team;
        break;
      case 5: //VC 2
        key = "vc"+team;
        break;
      case 6: //Sub 1
        key = "sub"+team;
        break;
      case 7: //Sub 2
        key = "sub"+team;
        break;
    
      default:
        break;
    }
    this.matchInfo[key]--;
    // this.matchInfo.event = eventCode;
    this.matchInfoService.syncUpMatchInfo(this.matchInfo);
  }

  /**
   * Funziona collegata all'annulla timeout
   */
  stopTimeout(){
    this.openPanel='none'; 
    this.showTimeoutConfirmButton = true;
    this.triggerEvent('',0); 
    this.countdown = this.matchInfo.countdowntime;
    this.matchInfoService.performActionsAtCountdownCompletion();
  }


  /**
   * Funzione di appoggio per sostituzione: giocatori in campo
   * @param team 
   * @returns 
   */
  onPitchPlayers(team : string){
    return (this.matchInfo["players" + team])? this.matchInfo["players" + team].filter((player : any) => (player.Position !== undefined && player.Position <= 6)) : false;
  }

  /**
   * Funzione di appoggio per sostituzione: giocatori in panchina
   * @param team 
   * @returns 
   */
  offPitchPlayers(team : string){
    return (this.matchInfo["players" + team])? this.matchInfo["players" + team].filter((player : any) => (player.Position === undefined || player.Position > 6)) : false;
  }

  /**
   * Performa la sostituzione
   * @param team 
   * @param playerOut 
   * @param playerIn 
   */
  performSubsitution(team : string, playerOut : number = this.outPlayer, playerIn : number = this.inPlayer){
    var position = 0;

    console.log("SOSTITUZIONE: ", team, playerOut, playerIn);

    // Giocatore OUT
    this.matchInfo["players" + team].forEach((player: any) => {
      if (player.shirtNumber == playerOut) {
        position = player.Position;
        player.Position = undefined;
      }
    });

    // Giocatore IN
    //TODO: Probabilmente ottimizzabile in un unico ciclo
    this.matchInfo["players" + team].forEach((player: any) => {
      if (player.shirtNumber == playerIn) {
        player.Position = position;
      }
    });

    if(this.matchInfo["subList" + team]) 
      this.matchInfo["subList" + team].length = 0; 
    else 
      this.matchInfo["subList" + team]=[];
    this.matchInfo["subList" + team].push(playerIn + "-" + playerOut);
    //this.matchInfo["subList" + team].push(playerOut);

    // Allineo server
    console.log("SOSTITUZIONE sincronizzo");
    this.matchInfoService.syncUpMatchInfo(this.matchInfo);
    this.showSubConfirmButton = false;

    this.completeSubstitutionTimeout = setTimeout(()=>{
      this.completeSubstitution();
      console.log("Substitution completed")
    },10000);;
  }

/**
 * Reset values and event to match and close the panels
 */
  completeSubstitution(){
    this.showSubConfirmButton = true;
    this.outPlayer = 0;
    this.inPlayer = 0;
    this.triggerEvent('',0);
    this.openPanel = 'none';

    if(this.completeSubstitutionTimeout){
      clearTimeout(this.completeSubstitutionTimeout);
    }
  }







  /**
   * Funzione per gestire le fasi della challenge
   */
  updateChallenge(){
    this.matchInfo.vcdescription = this.vcMotivation;
    this.matchInfo.vcresult = this.vcDecision;
    this.matchInfoService.syncUpMatchInfo(this.matchInfo);
  }


  /**
   * Funzione per resettare le fasi della challenge
   */
  //TODO: Da rivedere, rifinire, rifare?
  resetChallenge(){
    this.openPanel='none'; 
    this.vcMotivation=''; 
    this.vcDecision='';
    this.triggerEvent('',0)
    this.matchInfo.vcdescription = this.vcMotivation;
    this.matchInfo.vcresult = this.vcDecision;
    this.matchInfoService.syncUpMatchInfo(this.matchInfo);
  }





  showDevButtons : boolean = false;

    /**
   * Refresh the local matchInfo and the console.log
   */
    dev_printDebug(){
      this.matchInfo = this.matchInfoService.getMatchInfo();
      console.log("**** LOCAL matchInfo", this.matchInfo);
      console.log("**** MATCH INFO SERVICE matchInfo", this.matchInfoService.getMatchInfo());
    }
  
    /**
     * Imposta valori dummy nella partita
     */
    dev_setDummyValues(){
      this.matchInfoService.setDummyMatchInfo();
      setTimeout(()=>{this.matchInfo = this.matchInfoService.getMatchInfo()},1000);
    }
    /**
     * Imposta nuova partita
     */
    dev_setNewMatch(){
      this.matchInfoService.setNewBlankMatchInfo();


      this.navigationExtras = {
        state : {
          sourceRoute: this.router.url
        }
      }

      setTimeout(()=>{this.matchInfo = this.matchInfoService.getMatchInfo(); this.goToTeams()},1000);
    }

    /**
     * Azzera i punti dei team nel set corrente
     */
    dev_clearTeamsPoints(){
      this.matchInfo.score1 = 0;
      this.matchInfo.score2 = 0;
      this.matchInfo.sub1=0;
      this.matchInfo.sub2=0;
      this.matchInfo.vc1=0;
      this.matchInfo.vc2=0;
      this.matchInfo.timeout1=0;
      this.matchInfo.timeout2=0;
      this.matchInfoService.syncUpMatchInfo(this.matchInfo);
    }





    


}
