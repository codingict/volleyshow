import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, FormControl, FormArray } from '@angular/forms';
import { MatchInfoService } from 'src/app/services/match-info.service';
import { ScoreboardConfigService } from 'src/app/services/scoreboard-config.service';



@Component({
  selector: 'app-end-set-settings',
  templateUrl: './end-set-settings.component.html',
  styleUrls: ['./end-set-settings.component.css']
})
export class EndSetSettingsComponent implements OnInit {
  
  matchInfo : any = {};
  initialConfig : any = {};

  scoreboardConfig : any = {settings : {registry : ""}};
  templateUrl_scoreboard : string = "/volleyshow/getImage?type={type}&id={id}&registry={registry}";

  templateConfigForm: FormGroup;

  constructor(private matchInfoService : MatchInfoService, private scoreboardConfigService : ScoreboardConfigService, private fb: FormBuilder) {
    this.templateConfigForm = this.fb.group({
      teamNameHome: [''],
      teamLogoURLHome: [''],
      teamNameGuest: [''],
      teamLogoURLGuest: [''],
      playerNameHome: [''],
      playerPicURLHome: [''],
      playerNameGuest: [''],
      playerPicURLGuest: [''],
      playerStatName: [''],
      colorHome: [''],
      colorGuest: [''],
      showBanners: [false],
      showPlayerComparison: [false],
      statistics: this.fb.array([]) // FormArray for the statistics
    });

    // Get the scoreboard config
    this.scoreboardConfigService.getScoreboardConfig().subscribe((scoreboardConfig: any) => {
      this.scoreboardConfig = scoreboardConfig;
      //console.log("Retrieved Scoreboard config", this.scoreboardConfig);
    });

  }

  ngOnInit(): void {

      this.matchInfoService.getMatchInfoObservable().subscribe((matchInfo: any) => {
        this.matchInfo = matchInfo
        // console.log(this.matchInfo)
        //const templateUrl_logo = "https://www.legavolley.it/GetLogo.aspx?Field=LogoWeb&maxWidth=220&Proc=LogoSquadra&Web=0&Char=False&Key={team_id}";
 
        this.templateConfigForm.patchValue({
          teamNameHome: this.matchInfo.teamname1,
          teamLogoURLHome: this.templateUrl_scoreboard.replace(/\{type\}/g, 'teamLogo').replace(/\{id\}/g, this.matchInfo.teamid1),
          teamNameGuest: this.matchInfo.teamname2,
          teamLogoURLGuest: this.templateUrl_scoreboard.replace(/\{type\}/g, 'teamLogo').replace(/\{id\}/g, this.matchInfo.teamid2),
          colorHome: this.matchInfo.teamcolor1,
          colorGuest: this.matchInfo.teamcolor2
        });

      });

    this.scoreboardConfigService.getTemplateConfig('end-set').subscribe((config: any) => {
      console.log("Getting initial templateconfig: ", config);
      this.initialConfig = config;
      this.templateConfigForm.patchValue({
        playerNameHome: this.initialConfig.playerNameHome,
        playerPicURLHome: this.initialConfig.playerPicURLHome,
        playerNameGuest: this.initialConfig.playerNameGuest,
        playerPicURLGuest: this.initialConfig.playerPicURLGuest,
        playerStatName:this.initialConfig.playerStatName,
        showBanners: this.initialConfig.showBanners,
        showPlayerComparison: this.initialConfig.showPlayerComparison
      });

      for (const stat of this.initialConfig.statistics) {
        this.addStatistic(stat);
      }

      console.log("Form end-set", this.templateConfigForm )
    });

    // Initialize the form with data from templateConfig
    this.templateConfigForm.patchValue(this.initialConfig);
  }

    // Helper function to add a new statistic form group
    addStatistic(stat: any) {
      const statisticsArray = this.templateConfigForm.get('statistics') as FormArray;
      statisticsArray.push(
        this.fb.group({
          statName: [stat.statName],
          statHome: [stat.statHome],
          statGuest: [stat.statGuest],
          statMax: [stat.statMax]
        })
      );
    }
    
    get statistics() {
      return this.templateConfigForm.controls["statistics"] as FormArray;
    }

    getStatisticsControls() {
      return (this.templateConfigForm.get('statistics') as FormArray).controls;
    }

    /**
     * Update statistics taking them from Data Volley Connector
     */
    updateStatisticsFromDataVolley(){
      this.matchInfoService.getDataVolleyStatisticsObservable().subscribe((statisticsDV : any)=>{
        console.log("DVConnector data", statisticsDV);
        if(statisticsDV.home){
          this.templateConfigForm.setControl('statistics', this.fb.array([]));

          let statistics = [
              {
                  "statName": "Attacchi punto",
                  "statHome": statisticsDV.home.attack_pts,
                  "statGuest": statisticsDV.guest.attack_pts,
                  "statMax":  Math.max(statisticsDV.home.attack_pts, statisticsDV.guest.attack_pts)
              },
              {
                  "statName": "Ace",
                  "statHome": statisticsDV.home.serve_pts,
                  "statGuest":  statisticsDV.guest.serve_pts,
                  "statMax": Math.max(statisticsDV.home.serve_pts, statisticsDV.guest.serve_pts)
              },
              {
                  "statName": "Muri vincenti",
                  "statHome": statisticsDV.home.block_pts,
                  "statGuest": statisticsDV.guest.block_pts,
                  "statMax": Math.max(statisticsDV.home.block_pts, statisticsDV.guest.block_pts)
              },
              {
                  "statName": "",
                  "statHome": null,
                  "statGuest": null,
                  "statMax": null
              }
          ]
  
          for (const stat of statistics) {
            this.addStatistic(stat);
          }
        }

      });
    }


  onSubmit(): void {
    this.scoreboardConfigService.getScoreboardConfig().subscribe((scoreboardConfig: any) => {
      this.scoreboardConfig = scoreboardConfig;
      //console.log("Retrieved Scoreboard config", this.scoreboardConfig);
    });

    //console.log("Setting URLs, registry:", this.scoreboardConfig.settings.registry);

    this.templateConfigForm.patchValue({
      teamLogoURLHome: this.templateConfigForm.value.teamLogoURLHome.replace(/\{registry\}/g, this.scoreboardConfig.settings.registry),
      teamLogoURLGuest: this.templateConfigForm.value.teamLogoURLGuest.replace(/\{registry\}/g, this.scoreboardConfig.settings.registry),
      playerPicURLHome: this.templateConfigForm.value.playerPicURLHome.replace(/\{registry\}/g, this.scoreboardConfig.settings.registry),
      playerPicURLGuest: this.templateConfigForm.value.playerPicURLGuest.replace(/\{registry\}/g, this.scoreboardConfig.settings.registry)
    });

    // Update the configuration with the new value
    const updatedConfig = this.templateConfigForm.value;

    // Call service to save the updated configuration
    this.scoreboardConfigService.setTemplateConfig('end-set', updatedConfig).subscribe((config: any) => {
      this.initialConfig = config;
      console.log('Configuration saved successfully.');
    });
    
  }

  /**
   * Updates template configuration form after the selection of the player from the dropdown
   * @param key '1' home, '2' guest
   */
  updateConfigFormAfterPlayerSelection(key : string, PlayerID : string, playerName : string){
    const templateUrl_player = "https://www.legavolley.it/Foto.aspx?heightImg=400&Key={player_id}";
    //const templateUrl_player_newService = "https://codingstorage.blob.core.windows.net/legam/squadre/{team_id}/giocatori/{player_id}.png";

    console.log("SELECTED:", key, PlayerID)

    switch (key) {
      case '1':
        this.templateConfigForm.patchValue({
          playerNameHome: playerName,
          playerPicURLHome: this.templateUrl_scoreboard.replace(/\{type\}/g, 'player').replace(/\{id\}/g, PlayerID)
        });
        
        break;

      case '2':
        this.templateConfigForm.patchValue({
          playerNameGuest : playerName,
          playerPicURLGuest: this.templateUrl_scoreboard.replace(/\{type\}/g, 'player').replace(/\{id\}/g, PlayerID)
        });
        
        break;
    
      default:
        break;
    }

    console.log("*** FORM", this.templateConfigForm )

    
  }


}