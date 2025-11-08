import { Component, OnInit, Inject} from '@angular/core';
import {MatDialog, MatDialogRef, MAT_DIALOG_DATA} from '@angular/material/dialog';
import { MatchInfoService } from 'src/app/services/match-info.service';
import { ScoreboardConfigService } from 'src/app/services/scoreboard-config.service';
import { HttpClient } from '@angular/common/http';


@Component({
  selector: 'app-starting-six-settings',
  templateUrl: './starting-six-settings.component.html',
  styleUrls: ['./starting-six-settings.component.css']
})
export class StartingSixSettingsComponent implements OnInit {
  registryLoaded = false;
  showStepsTable = false;
  guestFirst = true;

  stepPlaying : number = -1;
  readyToPlayStep : boolean = true;

  scoreboardConfig : any = {settings : {registry : ""}};
  templateUrl_scoreboard : string = "/volleyshow/getImage?type={type}&id={id}&registry={registry}";

  matchInfo : any = {};
  templateConfig : any = {};
  templateConfigString : string = ''
  displayedColumns = ['stepNumber', 'type', 'name', 'play'];
  
  constructor(private matchInfoService: MatchInfoService, private scoreboardConfigService: ScoreboardConfigService, private http: HttpClient, public dialog: MatDialog) {

  }

  ngOnInit(): void {
    console.log("🧩 StartingSixSettingsComponent");
    this.matchInfoService.getMatchInfoObservable().subscribe((matchInfo: any) => {
      this.matchInfo = matchInfo
    });

    //TODO: Analizzare perche a volte non si carica il registry
    // Provo a tirarmi giu il registry dalla config
    // Dopo un attimo controllo, se il registry non c'è, ci riprovo. 
    // Ad ogni modo alla fine mostro il pulsante, perchè tanto alla sua pressione, ci riproverò
    this.refreshScoreboardConfig();

    setTimeout(() => {
      if (!this.scoreboardConfig.settings.registry){
        this.refreshScoreboardConfig();
      }
      this.registryLoaded = true;
    }, 1.5 * 1000);

  }

  // Scarico la config e in caso il registry sia popolato, eseguo la callback
  refreshScoreboardConfig(callback?: () => void) {
    // Get the scoreboard config
    console.log("SS About to download config");
    this.scoreboardConfigService.getScoreboardConfig().subscribe((scoreboardConfig: any) => {
      this.scoreboardConfig = scoreboardConfig;
      console.log("SS Config updated", this.scoreboardConfig.settings.registry);
      if (this.scoreboardConfig.settings.registry) {
        // Execute callback if it's provided
        if (callback) {
          console.log("SS Execute callback")
          callback();
        }
      }
    });
  }


  tryToPrepareTemplateConfig(){

    const prepareCallback = ()=>{
      try {
        this.prepareStartingSix();
        this.showStepsTable = true;

      } catch (error : any) {
        this.openDialog(error.message);
      }
    };

    this.refreshScoreboardConfig(prepareCallback);

  }

  // Helper to handle dialog opening
  openDialog(message : string = "Soemthing went wrong"): void {
    const dialogRef = this.dialog.open(StartingSixSettingsDialog, {
      width: '85%',
      data: {messageToShow : message},
    });

    dialogRef.afterClosed().subscribe(result => {
      console.log('The dialog was closed');
    });
  }

  /**
   * Prepare the template configuration in json
   * 
   * templateConfig = {
   * colorHome: "#51b57d",
   * colorGuest: "blue",
   * currentStep: 0,
   * resetStep: false,
   * steps: {
   *     0: {
   *         type: 'team',
   *         teamName: 'Sample team name',
   *         teamLogo: sampleLogoURL
   *     },
   *     1: {
   *         type: 'player',
   *         playerName: 'Pimpinella',
   *         playerPosition: '1',
   *         playerShirtNumber: '1',
   *         playerPhoto: samplePlayerPhotoURL_SVG
   *     },
   *
   *     
   */
  prepareStartingSix(){
    // Get the scoreboard config
    this.scoreboardConfigService.getScoreboardConfig().subscribe((scoreboardConfig: any) => {
      this.scoreboardConfig = scoreboardConfig;
      //console.log("Retrieved Scoreboard config", this.scoreboardConfig);
    });
        
    //const baseUrl_logo = "https://www.legavolley.it/GetLogo.aspx?Field=LogoWeb&maxWidth=400&Proc=LogoSquadra&Web=1&Char=False&Key={team_id}";
    //var baseUrl_player = "https://www.legavolley.it/Foto.aspx?heightImg=400&Key={player_id}";
    //var baseUrl_player_newService = "https://codingstorage.blob.core.windows.net/legam/squadre/{team_id}/giocatori/{player_id}.png"; //test nuovo endpoint foto
    //TODO: Capire se alla fine usiamo il nuovo servizio o no. Per il momento lo sovrascrivo con il vecchio
    //baseUrl_player_newService = baseUrl_player;

    var configTeams : any [] = [];
    var teamLegaId1 = this.matchInfo.teamid1; 
    var teamLegaId2 = this.matchInfo.teamid2;
    
    configTeams[0] = {type:'team', name:this.matchInfo.teamname1, teamLogo: this.templateUrl_scoreboard.replace(/\{type\}/g, 'teamLogo').replace(/\{id\}/g, teamLegaId1).replace(/\{registry\}/g, this.scoreboardConfig.settings.registry)};
    configTeams[1] = {type:'team', name:this.matchInfo.teamname2, teamLogo: this.templateUrl_scoreboard.replace(/\{type\}/g, 'teamLogo').replace(/\{id\}/g, teamLegaId2).replace(/\{registry\}/g, this.scoreboardConfig.settings.registry)};

    var configPlayersLibero : any [] = [];
    // configPlayersLibero[0] = {type:'player', name: "Esempio", playerPosition: "L" , playerPhoto: "http://localhost:8888/volleyshow/scoreboard/current/assets/img/player-svg.svg"};
    // configPlayersLibero[1] = {type:'player', name: "Esempio", playerPosition: "L" , playerPhoto: "http://localhost:8888/volleyshow/scoreboard/current/assets/img/player-svg.svg"};

    var configPlayersHome : any [] = [];

    const emptyStep : any = {type:'emptyStep', name:' - '};

    var players1 = this.matchInfo.players1;
    var players2 = this.matchInfo.players2;

    players1.sort((a: { Position: number; },b: { Position: number; })=>{return a.Position-b.Position});
		players2.sort((a: { Position: number; },b: { Position: number; })=>{return a.Position-b.Position});

    players1.forEach((player : any) => {
      console.log(player)
      if(player.Position && player.Position > 0 && player.Position <= 6){
        configPlayersHome.push({
          type : 'player',
          name : player.Name,
          playerPosition : player.Position.toString(),
          playerShirtNumber : player.shirtNumber.toString(),
          playerPhoto :  this.templateUrl_scoreboard.replace(/\{type\}/g, 'player').replace(/\{id\}/g, player.PlayerID).replace(/\{registry\}/g, this.scoreboardConfig.settings.registry)
          
        });
      }

      if(player.Libero != undefined && player.Libero == 1){
        configPlayersLibero[0] = {
          type:'player', 
          name: player.Name, 
          playerPosition: "L" , 
          playerShirtNumber : player.shirtNumber.toString(),
          playerPhoto: this.templateUrl_scoreboard.replace(/\{type\}/g, 'player').replace(/\{id\}/g, player.PlayerID).replace(/\{registry\}/g, this.scoreboardConfig.settings.registry)
        };
      }else if(!configPlayersLibero[0]){
        configPlayersLibero[0] = emptyStep;
      }
    });

    var configPlayersGuest : any [] = [];
    
    players2.forEach((player : any) => {
      if(player.Position && player.Position > 0 && player.Position <= 6){
        configPlayersGuest.push({
          type : 'player',
          name : player.Name,
          playerPosition : player.Position.toString(),
          playerShirtNumber : player.shirtNumber.toString(),
          playerPhoto : this.templateUrl_scoreboard.replace(/\{type\}/g, 'player').replace(/\{id\}/g, player.PlayerID).replace(/\{registry\}/g, this.scoreboardConfig.settings.registry)
        });
      }

      if(player.Libero != undefined && player.Libero == 1){
        configPlayersLibero[1] = {
          type:'player', 
          name: player.Name, 
          playerPosition: "L" , 
          playerShirtNumber : player.shirtNumber.toString(),
          playerPhoto: this.templateUrl_scoreboard.replace(/\{type\}/g, 'player').replace(/\{id\}/g, player.PlayerID).replace(/\{registry\}/g, this.scoreboardConfig.settings.registry)
        };
      }else if(!configPlayersLibero[1]){
        configPlayersLibero[1] = emptyStep;
      }
    });

    // Questo è un minimo di validazione della configurazione per lo starting 6
    if(configTeams.length < 2 ||
      configPlayersHome.length < 6 ||
      configPlayersLibero.length < 2 ||
      configPlayersGuest.length < 6)
    throw new Error ('Qualcosa è andato storto nel preparare i vari passi dello Starting Six. Controlla di nuovo le formazioni.');
 
    var configSteps : any [] = [];
    if(this.guestFirst){
      configSteps [0] = configTeams[1];
      configSteps [1] = configPlayersGuest[0];
      configSteps [2] = configPlayersGuest[1];
      configSteps [3] = configPlayersGuest[2];
      configSteps [4] = configPlayersGuest[3];
      configSteps [5] = configPlayersGuest[4];
      configSteps [6] = configPlayersGuest[5];
      configSteps [7] =  configPlayersLibero[1];
      configSteps [8] = configTeams[0];
      configSteps [9] = configPlayersHome[0];
      configSteps [10] = configPlayersHome[1];
      configSteps [11] = configPlayersHome[2];
      configSteps [12] = configPlayersHome[3];
      configSteps [13] = configPlayersHome[4];
      configSteps [14] = configPlayersHome[5];
      configSteps [15] = configPlayersLibero[0];
    }else{
      configSteps [0] = configTeams[0];
      configSteps [1] = configPlayersHome[0];
      configSteps [2] = configPlayersHome[1];
      configSteps [3] = configPlayersHome[2];
      configSteps [4] = configPlayersHome[3];
      configSteps [5] = configPlayersHome[4];
      configSteps [6] = configPlayersHome[5];
      configSteps [7] =  configPlayersLibero[0];
      configSteps [8] = configTeams[1];
      configSteps [9] = configPlayersGuest[0];
      configSteps [10] = configPlayersGuest[1];
      configSteps [11] = configPlayersGuest[2];
      configSteps [12] = configPlayersGuest[3];
      configSteps [13] = configPlayersGuest[4];
      configSteps [14] = configPlayersGuest[5];
      configSteps [15] = configPlayersLibero[1];
    }


    

    this.templateConfig = {
      colorHome : this.matchInfo.teamcolor1,
      colorGuest : this.matchInfo.teamcolor2,
      currentStep : -1,
      resetStep : false,
      steps : configSteps
    }

  this.checkPlayerPhotos();
  
  this.templateConfigString = JSON.stringify(this.templateConfig, null, 2);
  this.saveTemplateConfigToServer()
  }


  saveTemplateConfigToServer(){
    this.scoreboardConfigService.setTemplateConfig('starting-six', this.templateConfig).subscribe(
      (result : any)=>{
        console.log("SetTemplateConfig result", result)
      }
    )
  }

  playStep(){
    this.readyToPlayStep = false;
    this.templateConfig.currentStep = ++ this.stepPlaying;
    this.scoreboardConfigService.setTemplateConfig('starting-six', this.templateConfig).subscribe(
      (result : any)=>{
        console.log("SetTemplateConfig result", result);
        setTimeout(() => {
          this.readyToPlayStep = true;
        }, 3*1000); // Aspetta un po prima di dare ok a partire con prossimo step
      }
    )
  }


  checkPlayerPhotos(){
    console.log("Qui potrei controllare se ho gli ID, altrimenti imposto l'svg di defailt");
  }

}


export interface StartingSixDialogData {
  messageToShow: string;
}

@Component({
  selector: 'starting-six-settings-dialog',
  templateUrl: 'starting-six-settings.dialog.html',
})

export class StartingSixSettingsDialog {
  constructor(
    public dialogRef: MatDialogRef<StartingSixSettingsDialog>,
    @Inject(MAT_DIALOG_DATA) public data: StartingSixDialogData,
  ) {}

  onOkClick(): void {
    this.dialogRef.close();
  }
}