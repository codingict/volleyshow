import { Component, OnInit } from '@angular/core';
import { MatchInfoService } from '../../services/match-info.service';
import { ScoreboardConfigService } from 'src/app/services/scoreboard-config.service';
import { RegistryDataService } from 'src/app/services/registry-data.service';
import { BehaviorSubject } from 'rxjs';

import { ActivatedRoute } from '@angular/router';

export interface Player {
  shirtNumber: number;
  Name: string;
  Position: number;
  points: number;
  captain: boolean;
  Libero: number;
  teamKey: string;
  onTheFlyId : number;
}

@Component({
  selector: 'app-teams',
  templateUrl: './teams.component.html',
  styleUrls: ['./teams.component.css']
})
export class TeamsComponent implements OnInit {
  // Interface properties
  addingNewPlayer : boolean = false;
  newPlayer : any = {Name:"", shirtNumber:0, points:0, captain:false, Libero:0};
  icon_pics = "refresh";

  // Dummy players just to build the interface
  playersHome : any = [];
  playersGuest : any = [];
  matchInfo : any = {};
  scoreboardConfig : any = {};

  colorHome : string = "";

  constructor(private matchInfoService: MatchInfoService, private scoreboardConfigService : ScoreboardConfigService, private registryDataService : RegistryDataService, private route: ActivatedRoute) { 
    console.log("🧩 TeamsComponent");
  }

  /**
   * Assegnamo alle variabili di componente le info recuperate dal servizio
   */
  ngOnInit(): void {
    this.playersHome = this.matchInfoService.getMatchInfo()["players1"];
    this.playersGuest = this.matchInfoService.getMatchInfo()["players2"];
    this.matchInfo = this.matchInfoService.getMatchInfo();
    this.colorHome = this.matchInfoService.getMatchInfo()["teamcolor1"];

    this.route.paramMap.subscribe(params => {
      const action = params.get('action');
      if(action && action.includes('new-match')) this.dev_avviaSplashScreen();
    });

    this.initScoreboardConfig();
  }

  /**
   * Rimuovi un giocatore dalla squadra
   * @param playerTeam 
   * @param playerShirtNumber 
   */
  removePlayer(playerTeam : string, playerShirtNumber : number): void{
    // alert("You want to remove #" + playerShirtNumber + " from team " + playerTeam);

    const playersKey = "players" + playerTeam;
    var indexToRemove = this.matchInfo[playersKey].findIndex((player: { shirtNumber: number;}) => {
      return player.shirtNumber == playerShirtNumber ;
    });

    if (indexToRemove != -1) {
      this.matchInfo[playersKey].splice(indexToRemove, 1);
      console.log(`Player with shirt number ${playerShirtNumber} removed.`);
    } else {
      console.log(`Player with shirt number ${playerShirtNumber} not found.`);
    }

    this.syncUpMatchInfo();
  }

  /**
   * Aggiungi alla squadra data in input il giocatore recuperandolo dai valori dell'atributo newPlayer, che viene poi ripulito
   * @param playerTeam 
   */
  addPlayer(playerTeam : string){
    const playersKey = "players" + playerTeam;
    this.matchInfo[playersKey].push(this.newPlayer);
    this. newPlayer = {Name:"", shirtNumber:0, points:0, captain:true, Libero:0, Position:0};
    this.syncUpMatchInfo();
    this.addingNewPlayer = false;
    console.log(this.matchInfo[playersKey]);
  }


  /* INIZIO GESTIONE AZIONE FORM PLAYER */
  isEditFormPopupOpened = false;
  private currentPlayerSubject = new BehaviorSubject<Player | null>(null);
  currentPlayer$ = this.currentPlayerSubject.asObservable();

  setCurrentPlayer(player: Player | null) {
    this.currentPlayerSubject.next(player);
  }

  /**
   * Set the current player, so that the edit form will show
   * @param player 
   * @param keyHomeGuest 1 Home - 2 Guest
   */
  editPlayer(player:  Player, keyHomeGuest : string){
    this.isEditFormPopupOpened = true;
    player.teamKey = keyHomeGuest;
    player.shirtNumber = (player.shirtNumber)? player.shirtNumber : Math.floor(Math.random() * (10 + Math.random())) + 100;
    player.onTheFlyId =  player.shirtNumber;
    this.setCurrentPlayer(player);
  }

  /**
   * Getting a player interface and the team, find inside the team the player to be updated and perform the update
   * @param player 
   * @param keyHomeGuest 1 Home - 2 Guest
   */
  updatePlayer(playerToBeUpdated: Player, keyHomeGuest : string){
    console.log("UPDATING PLAYER: ", playerToBeUpdated);
    console.log("UPDATING PLAYER: ", keyHomeGuest);
    var identifiedPlayer = this.matchInfo["players" + keyHomeGuest].find((player : Player) => (player.shirtNumber == playerToBeUpdated.onTheFlyId));
    if(identifiedPlayer){
      console.log("UPDATING PLAYER *** identified: ", identifiedPlayer);
      identifiedPlayer.Position = playerToBeUpdated.Position;
      identifiedPlayer.shirtNumber = playerToBeUpdated.shirtNumber;
      Object.assign(identifiedPlayer, playerToBeUpdated);
    }
    console.log("UPDATING PLAYER: updated ");

    this.matchInfoService.syncUpMatchInfo(this.matchInfo);
    this.isEditFormPopupOpened = false;
  }
  /* FINE GESTIONE AZIONE FORM PLAYER */


  /**
   * Sicronizza verso il servizio matchInfoService le informazioni aggionrate nel componente
   */
  syncUpMatchInfo(){
    console.log("DEBUG - Syncup - teams");
    
    const override : any = {
      teamcolor1: this.matchInfo.teamcolor1,
      teamcolor2: this.matchInfo.teamcolor2,
      teamname1 : this.matchInfo.teamname1,
      teamname2 : this.matchInfo.teamname2
    }

    this.matchInfo.override = override;

    this.matchInfoService.syncUpMatchInfo(this.matchInfo);
  }
  
  /**
   * Intercept the teamSelected event and updates the interfaces information
   */
  onTeamSelected() {
    console.log("DEBUG - TeamSelected intercepted");
    this.matchInfoService.getMatchInfoObservable().subscribe((matchInfo: any) => {
      // console.log("DEBUG Update matchinfo ", matchInfo)
      this.matchInfo = matchInfo
      this.playersHome = this.matchInfo["players1"];
      this.playersGuest = this.matchInfo["players2"];
      // console.log("DEBUG - TeamSelected handled");
      this.onRefreshImagesPressed()
    });
  }

  /**
   * TODO: DELETE - PROBABLY NOT NEEDED
   */
  /*
  updateTemplateConfig() {
    const colors: any = {
      "colorHome": this.matchInfo.colorHome,
      "colorGuest": this.matchInfo.colorGuest
    }

    // Call service to save the updated configuration
    this.scoreboardConfigService.setTemplateConfig('in-set', colors).subscribe((config: any) => {
      console.log('Configuration saved successfully. (in-set)');
    });

    // Call service to save the updated configuration
    this.scoreboardConfigService.setTemplateConfig('end-set', colors).subscribe((config: any) => {
      console.log('Configuration saved successfully. (end-set)');
    });
  }
  */

  initScoreboardConfig(){
    this.scoreboardConfigService.getScoreboardConfig().subscribe(
      (config : any) => {
        this.scoreboardConfig = config; 

        if(!config.settings.registry || !config.settings.source || !config.settings.league){
          console.log("Setting some default for scoreboardConfig")
          this.scoreboardConfig.settings.source = 'manual';
          this.scoreboardConfig.settings.registry = 'lega';
          this.scoreboardConfig.settings.league = 'superlega';

          this.scoreboardConfigService.setScoreboardConfig(this.scoreboardConfig).subscribe(
            ()=>{console.log("Config saved")}
          );
        }
      }
    )
  }

  onRefreshImagesPressed() {
    this.icon_pics = "more_horiz";

    var configArrayForImages : any[] = [];
    
    this.scoreboardConfigService.getScoreboardConfig().subscribe(
      (config : any) => {
        this.scoreboardConfig = config; 

        if(!config.settings.registry || !config.settings.source || !config.settings.league){
          console.log("Setting some default for scoreboardConfig")
          this.scoreboardConfig.settings.source = 'manual';
          this.scoreboardConfig.settings.registry = 'lega';
          this.scoreboardConfig.settings.league = 'superlega';

          this.scoreboardConfigService.setScoreboardConfig(this.scoreboardConfig).subscribe(
            ()=>{console.log("Config saved")}
          );
        }


        var registry = this.scoreboardConfig.settings.registry;


        this.matchInfoService.getMatchInfoObservable().subscribe((matchInfo) => {
          this.matchInfo = matchInfo;
    
          configArrayForImages.push({type:'teamLogo', id: this.matchInfo.teamid1, registry: registry});
          configArrayForImages.push({type:'teamLogo', id: this.matchInfo.teamid2, registry: registry});
          
          this.matchInfo.players1.forEach((player : any)=>{
            configArrayForImages.push({type:'player', id: player.PlayerID, registry: registry});
          });
          this.matchInfo.players2.forEach((player : any)=>{
            configArrayForImages.push({type:'player', id: player.PlayerID, registry: registry});
          });
    
          console.log("About to refresh images:", configArrayForImages);
    
          // Call the function and subscribe to the result
          this.registryDataService.refreshTeamsAndPlayersImages(configArrayForImages).subscribe((message) => {
            console.log(message);
            this.icon_pics = "refresh";
    
          });
          
        });









      }
    )

    

    

  }




    //TODO: Move to the service
    dev_avviaSplashScreen() {
      console.log('AVVIO Splash screen');

      this.scoreboardConfigService.getScoreboardConfig().subscribe(
        (config : any) => {
          var scoreboardConfig = config;
          scoreboardConfig.settings.defaultTemplate = "splash-screen";

          this.scoreboardConfigService.setScoreboardConfig(scoreboardConfig).subscribe((result: any) => {
            console.log("AVVIO result", result)
          });

        }
      );
      
    }
}
