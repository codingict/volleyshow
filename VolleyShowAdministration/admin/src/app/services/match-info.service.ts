import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { isDevMode} from '@angular/core';

import { CountdownService } from './countdown.service';

import { AppComponent } from '../app.component';
import { Observable } from 'rxjs';


@Injectable({
  providedIn: 'root'
})


/**
 * @description
 * Service that interacts with the match information data in CRUD fashion
 */
export class MatchInfoService {

  //TODO: [DP] to put in config file
  private base_url="/volleyshow";

  //TODO: [DP] to re-check
  private httpClient:HttpClient;
  private time:Date=new Date();
  private isConnected=false;
  
  private matchInfo: any = {};

  constructor(private http:HttpClient, private countdownService: CountdownService) {
    this.httpClient = this.http;
    if(isDevMode()){
      this.base_url="http://localhost:8888/volleyshow";
      //this.base_url="http://192.168.1.51:8888/volleyshow";
    }

    //Setting dummy values
    /*
    this.setDummyMatchInfo();
    console.log("MatchInfoService: Dummy values setup");
    */

    console.log("🌟 MatchInfoService instanciated"); //TODO: Remove this debug comment
  }

  /**
   * Calls VolleyShow /getinfo endpoint and sets matchInfo attribute
   * @returns matchInfo
   */
  getMatchInfo() {
    this.httpClient.get(this.base_url+"/getinfo").subscribe((result:any)=>{
      console.log("/getinfo result", result);
      this.time=new Date(result.time);
      this.isConnected=result.connected;
      this.matchInfo=result;
    })

    return this.matchInfo;
  }

  getMatchInfoObservable(): Observable<any[]> {
    const url = `${this.base_url}/getinfo`;
    return this.http.get<any[]>(url);
  }

  /**
   * Used from service consumers to update the whole matchInfo
   * @param toBeSync 
   */
  syncUpMatchInfo(matchInfoToSync : any){
    this.matchInfo = matchInfoToSync;
    this.setMatchInfo(false);
  }

  /**
   * Calls VolleyShow /setvalue endpoint
   * @param deprecatedMode if set to true relies on AppComponent match information
   */
  //TODO: make the observable version, to improve async calls
  setMatchInfo(deprecatedMode : boolean = true){
    console.log("Setting MatchInfo");
    //TODO: Get use MatchInfoService's matchInfo instead of AppComponent info
    let value:any={};

    if(!deprecatedMode){
      console.log("Setting values in NON deprecated way, this is the current MatchInfoService matchinfo:", this.matchInfo); //TODO: Remove this debug
      value.is_receiving = false; //TODO: Remove
      value.teamname1=this.matchInfo.teamname1
      value.teamname2=this.matchInfo.teamname2;
      value.event=parseInt(this.matchInfo.event);
      value.countdowntime=parseInt(this.matchInfo.countdowntime);
      value.score1=this.matchInfo.score1;
      value.score2=this.matchInfo.score2;
      value.set1=this.matchInfo.set1;
      value.set2=this.matchInfo.set2;
      value.sub1=this.matchInfo.sub1;
      value.sub2=this.matchInfo.sub2;
      value.vc1=this.matchInfo.vc1;
      value.vc2=this.matchInfo.vc2;
      value.timeout1=this.matchInfo.timeout1;
      value.timeout2=this.matchInfo.timeout2;
      value.players1=this.matchInfo.players1;
      value.players2=this.matchInfo.players2;
      value.teamcolor1 = this.matchInfo.teamcolor1;
      value.teamcolor2 = this.matchInfo.teamcolor2;
      value.subList1 = this.matchInfo.subList1;
      value.subList2 = this.matchInfo.subList2;
      value.vcdescription = this.matchInfo.vcdescription;
      value.vcresult = this.matchInfo.vcresult;
      value.sets = this.matchInfo.sets;
      value.set = this.matchInfo.set;
      value.serveHome = this.matchInfo.serveHome;
      value.eventsParameters = this.matchInfo.eventsParameters;
      value.teamLegaId1 = this.matchInfo.teamLegaId1;
      value.teamLegaId2 = this.matchInfo.teamLegaId2;
      value.teamid1 = this.matchInfo.teamid1;
      value.teamid2 = this.matchInfo.teamid2;
      value.override = this.matchInfo.override;

    }else{
      value.teamname1=AppComponent.info.teamname1;
      value.teamname2=AppComponent.info.teamname2;
      value.event=parseInt(AppComponent.info.event);
      value.countdowntime=parseInt(AppComponent.info.countdowntime);
      value.score1=AppComponent.info.score1;
      value.score2=AppComponent.info.score2;
      value.set1=AppComponent.info.set1;
      value.set2=AppComponent.info.set2;
      value.sub1=AppComponent.info.sub1;
      value.sub2=AppComponent.info.sub2;
      value.vc1=AppComponent.info.vc1;
      value.vc2=AppComponent.info.vc2;
      value.timeout1=AppComponent.info.timeout1;
      value.timeout2=AppComponent.info.timeout2;
      value.players1=AppComponent.info.players1;
      value.players2=AppComponent.info.players2;
    }

    let b64=btoa(JSON.stringify(value));
    console.log("Setting values to pass", value);
    
    this.httpClient
      .get(this.base_url+"/setvalue",{params:{value:b64}})
      .subscribe((result:any)=>{
        console.log("/setvalue result", result);
        this.getMatchInfo();
      });

  }

  /**
   * Set matchInfo to sample values for deleop purposes
   */
  setDummyMatchInfo(){
    //TODO: Get use MatchInfoService's matchInfo instead of AppComponent info
    let dummyValues:any={};
    dummyValues.teamname1="Susa Perugia";
    dummyValues.teamname2="Vero Volley";
    dummyValues.event=0;
    dummyValues.countdowntime=30;
    dummyValues.score1=2;
    dummyValues.score2=1;
    dummyValues.set1=0;
    dummyValues.set2=0;
    dummyValues.sub1=0;
    dummyValues.sub2=0;
    dummyValues.subList1=[];
    dummyValues.subList2=[];
    dummyValues.vc1=0;
    dummyValues.vc2=0;
    dummyValues.timeout1=0;
    dummyValues.timeout2=0;
    dummyValues.players1=[
        {Name:"Zanetti" ,shirtNumber:4, points:0, captain:true, Position: 1},
        {Name:"Lucio", shirtNumber:21, points:0, Libero:1, Position: 2},
        {Name:"Samuel", shirtNumber:55, points:0, Libero:2, Position: 3},
        {Name:"Maicon", shirtNumber:2, points:0, Position: 4},
        {Name:"Cambiasso", shirtNumber:3, points:0, Position: 5},
        {Name:"Stanko", shirtNumber:5, points:0, Position: 6},
        {Name:"Chivu", shirtNumber:6, points:0},
        {Name:"Milito", shirtNumber:7, points:0}
    ];
    dummyValues.players2=[
        {Name:"Maldini" ,shirtNumber:3, points:0, captain:true, Position: 1},
        {Name:"Nesta", shirtNumber:12, points:0, Libero:1, Position: 2},
        {Name:"Vieri", shirtNumber:22, points:0, Libero:2, Position: 3},
        {Name:"Stam", shirtNumber:21, points:0, Position: 4},
        {Name:"Dida", shirtNumber:31, points:0, Position: 5},
        {Name:"Rossi", shirtNumber:32, points:0, Position: 6},
        {Name:"Abbiati", shirtNumber:33, points:0},
        {Name:"Baresi", shirtNumber:34, points:0}
    ];
    dummyValues.sets=[
      {scoreA:25, scoreB:8}
    ];
    dummyValues.teamcolor1 = "#FDD835";
    dummyValues.teamcolor2 = "#64B5F6";
    dummyValues.sets = [
      {set:1, scoreA:25, scoreB:10, isFinish: true}
    ];
    dummyValues.set = 2;
    dummyValues.set1 = 1;
    dummyValues.set2 = 0;

    dummyValues.eventsParameters = {
      maxTimeoutsPerSet : 2,
      maxSubsPerSet :  12,
      maxChallengesPerSet : 2,
      basePointsToWinSet : 25,
      baseSetsToWinMatch : 3,
      secondsStartEndSetAfterSetWon : 2,
      secondsDurationEndSet : 20,
      secondsPlayerPresentationStartingSix : 3,
      secondsPlayerAnimationStartingSix : 1
    };

    let b64=btoa(JSON.stringify(dummyValues));
    console.log("MatchInfoService Setting dummyValues to pass", dummyValues);

    this.httpClient
      .get(this.base_url+"/setvalue",{params:{value:b64}})
      .subscribe((result:any)=>{
        console.log("/setvalue result", result);
        this.getMatchInfo();
      });
  }

    /**
   * Set matchInfo to blank values. Currently exposed as development functionality
   */
    
    setNewBlankMatchInfo(){
      //TODO: Get use MatchInfoService's matchInfo instead of AppComponent info
      let blankValues:any={};
      blankValues.teamname1="";
      blankValues.teamname2="";
      blankValues.event=0;
      blankValues.countdowntime=30;
      blankValues.score1=0;
      blankValues.score2=0;
      blankValues.set1=0;
      blankValues.set2=0;
      blankValues.sub1=0;
      blankValues.sub2=0;
      blankValues.subLst1=[];
      blankValues.subList2=[];
      blankValues.vc1=0;
      blankValues.vc2=0;
      blankValues.timeout1=0;
      blankValues.timeout2=0;
      blankValues.players1=[];
      blankValues.players2=[];
      blankValues.sets=[];
      blankValues.teamcolor1 = "#dc0d2d";
      blankValues.teamcolor2 = "#043a5c";
      blankValues.sets = [];
      blankValues.set = 0;
      blankValues.set1 = 0;
      blankValues.set2 = 0;
  
      blankValues.eventsParameters = {
        maxTimeoutsPerSet : 2,
        maxSubsPerSet :  12,
        maxChallengesPerSet : 2,
        basePointsToWinSet : 15,
        baseSetsToWinMatch : 3,
        secondsStartEndSetAfterSetWon : 2,
        secondsDurationEndSet : 20,
        secondsPlayerPresentationStartingSix : 3,
        secondsPlayerAnimationStartingSix : 1
      };
  
      let b64=btoa(JSON.stringify(blankValues));
      console.log("MatchInfoService Setting blank values to pass", blankValues);
  
      this.httpClient
        .get(this.base_url+"/setvalue",{params:{value:b64}})
        .subscribe((result:any)=>{
          console.log("/setvalue result", result);
          this.getMatchInfo();
        });
    }

  /**
   * Timeout management
   */
  startCountdownAndPerformActions(seconds : number) {
    this.countdownService.startCountdown(seconds);
    this.countdownService.getCountdownEventObservable().subscribe(() => {
      this.performActionsAtCountdownCompletion();
    });
  }

  // Imposto l'evento match e invio al server
  performActionsAtCountdownCompletion() {
    this.countdownService.stopCountdown();
    this.matchInfo.event = 0;
    this.setMatchInfo(false);
  }

  // Ottengo l'observable dell'evento countdown per metterlo a disposizione dei componenti
  getCountdownEventObservable(){
    return this.countdownService.getCountdownEventObservable();
  }

  // Ottengo l'observable dei secondi per metterli a disposizione dei componenti che vogliono mostrarli
  getCountdownSecondsObservable() {
    return this.countdownService.getCountdownSecondsObservable();
  }

  getDataVolleyStatisticsObservable(): Observable<any[]> {
    const url = `${this.base_url}/getDataVolleyData`;
    return this.http.get<any[]>(url);
  }


}