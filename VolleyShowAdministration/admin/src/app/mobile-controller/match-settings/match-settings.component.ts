import { Component, OnInit } from '@angular/core';
import { MatchInfoService } from '../../services/match-info.service';
import { ScoreboardConfigService } from 'src/app/services/scoreboard-config.service';

import { ActivatedRoute } from '@angular/router';


@Component({
  selector: 'app-match-settings',
  templateUrl: './match-settings.component.html',
  styleUrls: ['./match-settings.component.css']
})
export class MatchSettingsComponent implements OnInit {
  matchInfo : any = {};
  scoreboardConfig : any = {settings : {registry : ""}};

  expandedPanel : string | null = '';

  constructor(private matchInfoService : MatchInfoService, private scoreboardConfigService : ScoreboardConfigService, private route: ActivatedRoute) { 
    //this.matchInfo = matchInfoService.getMatchInfo();
    this.matchInfoService.getMatchInfoObservable().subscribe((matchInfo: any) => {
      this.matchInfo = matchInfo
    });

    // Get the scoreboard config, and if it's not set the registry, set 'lega' as gefault
    this.scoreboardConfigService.getScoreboardConfig().subscribe((scoreboardConfig: any) => {
      this.scoreboardConfig = scoreboardConfig;
      if(!this.scoreboardConfig.settings.registry){
        this.scoreboardConfig.settings.registry = "lega";
        this.scoreboardConfigService.setScoreboardConfig(this.scoreboardConfig).subscribe();
      }
    });

    console.log("🧩 MatchSettingsComponent")
  }

  ngOnInit() : void {
    this.route.paramMap.subscribe(params => {
      this.expandedPanel = params.get('expandedPanel'); 
      console.log("Expanded panel: ", this.expandedPanel);
      // if(this.expandedPanel && this.expandedPanel.includes('configurations')) this.dev_avviaSplashScreen(); // Al momento questo avviene solo quando viene chiamata "nuova partita" dal telecomando
    });
  }

  onCompetitionSelected(){
    console.log(this.scoreboardConfig);
    this.scoreboardConfigService.setScoreboardConfig(this.scoreboardConfig).subscribe();
  }
  

  /**
   * Sicronizza verso il servizio matchInfoService le informazioni aggionrate nel componente
   */
  syncUpMatchInfo() {
    //console.log("DEBUG - Syncup - teams");
    this.matchInfoService.syncUpMatchInfo(this.matchInfo);
  }

  /**
   * Play the defined template on the scoreboard. If no template name is provided, play the splash-screen
   * @param templateName 
   */
  playScoreboardTemplate(templateName : string = "splash-screen"){
    console.log('Play: about to play', templateName);

    this.scoreboardConfigService.getScoreboardConfig().subscribe((scoreboardConfig: any) => {
      this.scoreboardConfig = scoreboardConfig;
      this.scoreboardConfig.settings.defaultTemplate = templateName;
      this.scoreboardConfigService.setScoreboardConfig(this.scoreboardConfig).subscribe((result: any) => {
        console.log("Play: result", result)
      });
    });
  }

  //TODO: Rimuovere tutte le funzioni inutilizzate
  /*

  dev_avviaInSet() {
    console.log('AVVIO IN SET');

    this.scoreboardConfigService.getScoreboardConfig().subscribe((scoreboardConfig: any) => {
      this.scoreboardConfig = scoreboardConfig;
      this.scoreboardConfig.settings.defaultTemplate = 'in-set';
      this.scoreboardConfigService.setScoreboardConfig(this.scoreboardConfig).subscribe((result: any) => {
        console.log("AVVIO result", result)
      });
    });

  }

  dev_avviaStarting6() {
    console.log('AVVIO STARTING 6');

    this.scoreboardConfigService.getScoreboardConfig().subscribe((scoreboardConfig: any) => {
      this.scoreboardConfig = scoreboardConfig;
      this.scoreboardConfig.settings.defaultTemplate = 'starting-six';
      this.scoreboardConfigService.setScoreboardConfig(this.scoreboardConfig).subscribe((result: any) => {
        console.log("AVVIO result", result)
      });
    });

  }

  dev_avviaEndSet() {
    console.log('AVVIO END SET');

    this.scoreboardConfigService.getScoreboardConfig().subscribe((scoreboardConfig: any) => {
      this.scoreboardConfig = scoreboardConfig;
      this.scoreboardConfig.settings.defaultTemplate = 'end-set';
      this.scoreboardConfigService.setScoreboardConfig(this.scoreboardConfig).subscribe((result: any) => {
        console.log("AVVIO result", result)
      });
    });
  }


  dev_avviaSplashScreen() {
    console.log('AVVIO Splash screen');

    this.scoreboardConfigService.getScoreboardConfig().subscribe((scoreboardConfig: any) => {
      this.scoreboardConfig = scoreboardConfig;
      this.scoreboardConfig.settings.defaultTemplate = 'splash-screen';
      this.scoreboardConfigService.setScoreboardConfig(this.scoreboardConfig).subscribe((result: any) => {
        console.log("AVVIO result", result)
      });
    });
  }

  */




  


  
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
      this.playScoreboardTemplate();
      this.matchInfoService.setNewBlankMatchInfo();
      setTimeout(()=>{this.matchInfo = this.matchInfoService.getMatchInfo()},1000);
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
